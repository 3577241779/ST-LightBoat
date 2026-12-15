/** v0.1.0 最终 signoff6 的 31 个拒绝用例、三个合法对照以及两个补充控制。只分析源码，不执行。 */
export const legacy: readonly [string, 'entry' | 'ui', string, string[]][] = [
  [
    'direct-import',
    'entry',
    "void import('preact');",
    ['index eager imports: direct:preact', 'index unapproved dynamic import: preact'],
  ],
  ['key-host', 'ui', "void window['SillyTavern'];", ['index:SillyTavern']],
  ['key-local', 'ui', "void window['localStorage'];", ['index:localStorage']],
  ['caches', 'ui', "void caches.open('lb-probe');", ['id:caches']],
  ['key-method', 'ui', "function guardProbe(obj: Storage) {obj['setItem']('k', 'v');}", ['index:setItem']],
  ['key-template', 'ui', 'void window[`sessionStorage`];', ['index:sessionStorage']],
  ['key-idb', 'ui', "void window['indexedDB'];", ['index:indexedDB']],
  ['key-caches', 'ui', "void window['caches'];", ['index:caches']],
  ['key-CacheStorage', 'ui', "void window['CacheStorage'];", ['index:CacheStorage']],
  ['key-remove', 'ui', "function guardProbe(obj: Storage) {obj['removeItem']('k');}", ['index:removeItem']],
  ['key-clear', 'ui', "function guardProbe(obj: Storage) {obj['clear']();}", ['index:clear']],
  [
    'key-delete',
    'ui',
    "function guardProbe(obj: IDBFactory) {obj['deleteDatabase']('k');}",
    ['index:deleteDatabase'],
  ],
  [
    'iife',
    'entry',
    "void (() => import('preact'))();",
    ['index eager imports: iife:import', 'index unapproved dynamic import: preact'],
  ],
  [
    'named-call',
    'entry',
    "function preloadProbe(){return import('preact');} void preloadProbe();",
    ['index eager imports: preload:preloadProbe', 'index unapproved dynamic import: preact'],
  ],
  [
    'constant-key',
    'ui',
    "const storeKey = 'localStorage'; void window[storeKey].length;",
    ['index:localStorage'],
  ],
  [
    'destructure-key',
    'ui',
    "const { 'localStorage': probeStore } = window; void probeStore.length;",
    ['destructure:localStorage'],
  ],
  ['reflect-key', 'ui', "void Reflect.get(window,'SillyTavern');", ['reflect:SillyTavern']],
  [
    'write-bound',
    'ui',
    "function guardProbe(obj: Storage) {const write = obj.setItem.bind(obj);write('k', 'v');}",
    ['prop:setItem'],
  ],
  [
    'destructure-write',
    'ui',
    "const { 'localStorage': s } = window; const put = s.setItem.bind(s); put('k','v');",
    ['destructure:localStorage,prop:setItem'],
  ],
  [
    'direct-shadow',
    'entry',
    "void import('./ui/shadowHost');",
    [
      'index eager imports: direct:./ui/shadowHost',
      'index business import outside post-forced normal branch: ./ui/shadowHost',
    ],
  ],
  [
    'named-shadow',
    'entry',
    "function warmShadow(){return import('./ui/shadowHost');} void warmShadow();",
    [
      'index eager imports: preload:warmShadow',
      'index business import outside post-forced normal branch: ./ui/shadowHost',
    ],
  ],
  ['hoist-shadow', 'entry', '@hoist', ['index missing forced() early-return branch before business imports']],
  [
    'method-shadow',
    'entry',
    "const layers = { preload(){ return import('./ui/shadowHost'); } }; void layers.preload();",
    [
      'index eager imports: preload:layers',
      'index business import outside post-forced normal branch: ./ui/shadowHost',
    ],
  ],
  [
    'ui-key-aligned',
    'ui',
    "function readTheme(){const key='localStorage'; return window[key].length;}",
    ['index:localStorage'],
  ],
  [
    'ui-key-scoped',
    'ui',
    "function readTheme(){const key='localStorage'; return window[key].length;} function title(){const key='name'; return key;}",
    ['index:localStorage'],
  ],
  [
    'ui-write-scoped',
    'ui',
    "function saveTab(){const key='localStorage'; window[key]['lastTab']='fonts';} function title(){const key='name'; return key;} saveTab();",
    ['index:localStorage'],
  ],
  [
    'ui-assign-literal',
    'ui',
    "let client: Storage; ({ 'localStorage': client } = window); void client.length;",
    ['assign-destructure:localStorage'],
  ],
  [
    'ui-satisfies',
    'ui',
    "const driver = 'localStorage' satisfies keyof Window; void window[driver].length;",
    ['index:localStorage'],
  ],
  ['legit-map', 'ui', 'const picks = new Set<number>(); picks.clear();', []],
  [
    'legit-markers',
    'ui',
    "function renderName(){const key='name'; const row={name:'sample'}; return row[key];} function storageLabel(){const key='localStorage'; return key;}",
    [],
  ],
  [
    'pre-boot',
    'entry',
    '@outer',
    ['index business import outside post-forced normal branch: ./ui/shadowHost'],
  ],
  [
    'guard-fallthrough',
    'entry',
    '@fallthrough',
    ['index forced() branch does not end with unconditional return'],
  ],
  ['map-clear', 'ui', 'const picks = new Map<string,number>(); picks.clear();', []],
  [
    'shadow-clear',
    'ui',
    'const cache = new Map<string,number>(); function reset(cache: Storage) { cache.clear(); } void reset;',
    ['prop:clear'],
  ],
  ['storage-clear', 'ui', 'function reset(cache: Storage) { cache.clear(); } void reset;', ['prop:clear']],
  [
    'isCurrent-control',
    'entry',
    '@generation-check',
    ['index business import without prior isCurrent() check:'],
  ],
];

export function mutate(source: string, input: string) {
  const boot = 'const boot = async (): Promise<() => void> => {';
  const shadow = "import('./ui/shadowHost')";
  function replaceOnce(code: string, old: string | RegExp, replacement: string) {
    const changed = code.replace(old, replacement);
    if (changed === code) throw Error('入口探针未命中 ' + input);
    return changed;
  }
  switch (input) {
    case '@fallthrough':
      return replaceOnce(
        source,
        /resources\.push\(unmountCard\);\s*return fullTeardown;/,
        'resources.push(unmountCard);',
      );
    case '@generation-check': {
      const afterSafe = source.indexOf(
        'return fullTeardown;',
        source.indexOf('resources.push(unmountCard);'),
      );
      if (afterSafe < 0) throw Error('测试入口早退已漂移');
      return (
        source.slice(0, afterSafe) +
        replaceOnce(source.slice(afterSafe), /if \(!isCurrent\(\)\) return fullTeardown;/, '')
      );
    }
    case '@hoist':
    case '@outer': {
      const moved = 'const shadowReady = ' + shadow + ';\n';
      return replaceOnce(
        replaceOnce(source, shadow, 'shadowReady'),
        boot,
        input === '@hoist' ? boot + moved : moved + boot,
      );
    }
    default:
      return source + '\n' + input;
  }
}
