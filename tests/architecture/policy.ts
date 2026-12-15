import { resolve } from 'node:path';
import ts from 'typescript';

/**
 * Build one Program for each corpus. The production scan resolves imports against the
 * real source tree. Red-team samples are virtual ES modules with isolated lexical scopes.
 * Only text is analyzed. No sample code runs in the test process or the browser.
 */
export function auditProgram(
  inputs: readonly { path: string; source: string }[],
  synthetic = false,
  requireCompilable = false,
) {
  const options: ts.CompilerOptions = {
    strict: true,
    types: [],
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    noEmit: true,
    moduleDetection: ts.ModuleDetectionKind.Force,
    jsx: ts.JsxEmit.ReactJSX,
    jsxImportSource: 'preact',
    skipLibCheck: true,
  };
  const host = ts.createCompilerHost(options, true);
  const read = host.readFile;
  const paths = inputs.map(({ path }, i) =>
    resolve(synthetic ? 'virtual/case-' + i + '/tests' : 'tests', path),
  );
  const text = new Map(paths.map((path, i) => [path, inputs[i]!.source]));
  host.readFile = (path) => text.get(resolve(path)) ?? read(path);
  const program = ts.createProgram(paths, options, host);
  if (requireCompilable) {
    const diagnostics = ts.getPreEmitDiagnostics(program);
    if (diagnostics.length) throw Error(ts.formatDiagnostics(diagnostics, host));
  }
  const checker = program.getTypeChecker();
  return paths.map((path, i) => {
    const file = program.getSourceFile(path);
    if (!file || file.text !== inputs[i]!.source) throw Error('Missing AST input: ' + path);
    return audit(file, inputs[i]!.path.replace(/^\.\.\/src\//, ''), checker);
  });
}

function unwrap(expr: ts.Expression): ts.Expression {
  while (
    ts.isAsExpression(expr) ||
    ts.isParenthesizedExpression(expr) ||
    ts.isNonNullExpression(expr) ||
    ts.isSatisfiesExpression(expr) ||
    ts.isTypeAssertionExpression(expr)
  ) {
    expr = expr.expression;
  }
  return expr;
}

function ancestor<T extends ts.Node>(node: ts.Node, predicate: (n: ts.Node) => n is T): T | undefined {
  for (let p: ts.Node | undefined = node.parent; p; p = p.parent) if (predicate(p)) return p;
}

function normalized(node?: ts.Node) {
  return node
    ?.getText()
    .replace(/\s+/g, '')
    .replaceAll('"', "'")
    .replace(/,([}\])])/g, '$1');
}

function callable(node: ts.Node) {
  return ancestor(node, ts.isFunctionLike);
}

function nameOf(fn: ReturnType<typeof callable>) {
  if (!fn) return '';
  if (fn.name) return fn.name.getText();
  return ts.isVariableDeclaration(fn.parent) ? fn.parent.name.getText() : '';
}

/** Dominating fail-fast guards only. Ignore comments, strings, sibling callbacks and stale guards before await. */
function guardsBefore(node: ts.Node) {
  const guards: string[] = [];
  function record(e: ts.Expression) {
    e = unwrap(e);
    if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.BarBarToken) {
      record(e.left);
      record(e.right);
    } else guards.push(e.getText().replace(/\s+/g, '').replaceAll('"', "'"));
  }
  for (let at = node; at.parent && !ts.isFunctionLike(at.parent); at = at.parent) {
    if (!ts.isBlock(at.parent)) continue;
    for (const stmt of [...at.parent.statements].reverse()) {
      if (stmt.end > at.pos) continue;
      if (/\bawait\b/.test(stmt.getText())) return guards;
      if (!ts.isIfStatement(stmt)) continue;
      const then = stmt.thenStatement;
      const last = ts.isBlock(then) ? then.statements.at(-1) : then;
      if (last && (ts.isReturnStatement(last) || ts.isThrowStatement(last))) record(stmt.expression);
    }
  }
  return guards;
}

const stream = 'adapters/st/streamingBridge.ts';
const history = 'adapters/st/historyBridge.ts';
const limit = 'adapters/st/truncationBridge.ts';
const hub = 'kernel/domObserverHub.ts';
const roots = 'adapters/st/roots.ts';
const avatar = 'adapters/st/avatarTemplate.ts';
const peers = 'adapters/st/peerObservers.ts';
const coexist = 'adapters/st/coexistence.ts';
const v3 = 'st_lightboat_profile_v3';
const peerSignals = new Set([
  '__baiBaiToolkitExtensionInstalled',
  '__baiBaiToolkitSaveRequestGzipFetchPatched',
  'jQuery',
  '__cocktailPanelLoaded',
  '__stRegexRefreshOptimizerLoaded',
  '__stChatRenderOptimizerLoaded',
  '__stWorldInfoDragOptimizerLoaded',
  '__stRegexDragOptimizerLoaded',
  'HideHelper_interceptGeneration',
  '__cocktailPlusLoaded',
  '__cocktailPlusFetchObserverInstalled',
  '__cocktailPlusEarlyBridge',
]);
const preflight = 'adapters/st/preflight.ts';
const native = 'adapters/stHost.ts';
const bootstrap = 'adapters/bootstrap1191.ts';
const viewport = 'ui/viewport.ts';
const inspector = 'engines/cleaner/lsInspector.ts';
const storage = new Set(['indexedDB', 'caches', 'CacheStorage', 'sessionStorage', 'localStorage']);
const restricted = new Set([
  'SillyTavern',
  'getContext',
  'jQuery',
  '$',
  '_data',
  'power_user',
  'extension_settings',
]);
const pipeline = 'engines/telemetry/fetchPipeline.ts';
const layers = 'engines/typography/safeLayers.ts';
const denied =
  /(?:^|\/)(?:presetBridge|regexBridge|worldInfoBridge|cssBridge|panelSurgery|fetchPipeline)(?:$|[./?])/i;
const shell = new Set([
  'kernel/nextPreferences.ts',
  'ui/safeEntry.ts',
  'ui/drawerEntry.ts',
  'types/contract.ts',
  roots,
  preflight,
]);
const names = new Set(['is_system', 'mes', 'swipes']);
const isMember = (e: ts.Node): e is ts.PropertyAccessExpression | ts.ElementAccessExpression =>
  ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e);

function audit(sf: ts.SourceFile, file: string, checker: ts.TypeChecker) {
  const issues = new Set<string>();
  const ui = file.startsWith('ui/');
  const diagnostic = [coexist, 'adapters/st/overviewProbe.ts', 'engines/diagnostics/overview.ts'].includes(
    file,
  );
  const cleaned = file === inspector || file.endsWith('/CleanerTab.tsx');
  const fail = (rule: string, n: ts.Node) => {
    const p = sf.getLineAndCharacterOfPosition(n.getStart());
    issues.add(rule + ' @' + (p.line + 1) + ':' + (p.character + 1));
  };
  function declared(e: ts.Node) {
    const symbol = checker.getSymbolAtLocation(e);
    if (!symbol) return;
    return (symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol).valueDeclaration;
  }
  function constant(e: ts.Expression, depth = 0): ts.Expression {
    e = unwrap(e);
    if (depth > 10 || !ts.isIdentifier(e)) return e;
    const d = declared(e);
    if (d && ts.isVariableDeclaration(d) && d.initializer && d.parent.flags & ts.NodeFlags.Const)
      return constant(d.initializer, depth + 1);
    return e;
  }
  function key(e: ts.Expression | undefined): string | undefined {
    if (!e) return;
    e = constant(e);
    if (ts.isStringLiteralLike(e)) return e.text;
    const t = checker.getTypeAtLocation(e);
    if (t.isStringLiteral()) return t.value;
    if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      const a = key(e.left),
        b = key(e.right);
      if (a !== undefined && b !== undefined) return a + b;
    }
    if (ts.isTemplateExpression(e)) {
      let result = e.head.text;
      for (const span of e.templateSpans) {
        const value = key(span.expression);
        if (value === undefined) return;
        result += value + span.literal.text;
      }
      return result;
    }
  }
  function prop(p: ts.PropertyName) {
    return ts.isComputedPropertyName(p) ? key(p.expression) : p.getText().replace(/^['"]|['"]$/g, '');
  }
  function access(node: ts.PropertyAccessExpression | ts.ElementAccessExpression) {
    return ts.isPropertyAccessExpression(node) ? node.name.text : key(node.argumentExpression);
  }
  function type(e: ts.Node) {
    const t = checker.getNonNullableType(checker.getTypeAtLocation(e));
    return t.aliasSymbol?.getName() ?? t.getSymbol()?.getName() ?? checker.typeToString(t);
  }
  function method(expr: ts.Expression): string | undefined {
    const e = constant(expr);
    if (isMember(e)) return access(e);
    if (ts.isIdentifier(e)) {
      const d = declared(e);
      if (d && ts.isBindingElement(d)) return prop(d.propertyName ?? e);
      return e.text;
    }
  }
  // New authority is confined to direct, typed global calls. No aliases, .bind or arbitrary database names.
  const cleaner = 'engines/cleaner/storageCleaner.ts';
  const vault = 'engines/cleaner/safeVault.ts';
  const fontDb = 'engines/typography/fontStore.ts';
  const inside = (n: ts.Node, name: string) =>
    !!ancestor(
      n,
      (p): p is ts.FunctionDeclaration | ts.MethodDeclaration =>
        (ts.isFunctionDeclaration(p) || ts.isMethodDeclaration(p)) && p.name?.getText() === name,
    );
  function globalName(n: ts.Node, id: string, expected: string) {
    return (
      ts.isIdentifier(n) &&
      n.text === id &&
      type(n) === expected &&
      !!declared(n)?.getSourceFile().isDeclarationFile
    );
  }
  function allowStorage(n: ts.Node, name: string) {
    if (file !== cleaner && file !== vault) return false;
    const member = n.parent;
    if (
      file === cleaner &&
      name === 'localStorage' &&
      globalName(n, name, 'Storage') &&
      ts.isBinaryExpression(member) &&
      normalized(member) === 'this.access.storage()!==localStorage'
    )
      return true;
    if (
      !ts.isPropertyAccessExpression(member) ||
      member.expression !== n ||
      !ts.isCallExpression(member.parent) ||
      member.parent.expression !== member
    )
      return false;
    const call = member.parent,
      shape = normalized(call);
    if (name === 'indexedDB' && globalName(n, name, 'IDBFactory')) {
      if (file === vault) return inside(n, 'run') && shape === "indexedDB.open('st_lightboat_safevault',1)";
      return (
        (inside(n, 'databaseList') && shape === 'indexedDB.databases()') ||
        (inside(n, 'sampleDatabase') &&
          shape === 'indexedDB.open(name)' &&
          normalized(ancestor(n, ts.isFunctionDeclaration))?.includes('if(databasesProtected(name))') ===
            true)
      );
    }
    if (file !== cleaner) return false;
    if (name === 'caches' && globalName(n, name, 'CacheStorage'))
      return (
        (inside(n, 'inspectDomain') && shape === 'caches.keys()') ||
        (inside(n, 'measure') && (shape === 'caches.has(name)' || shape === 'caches.open(name)')) ||
        (inside(n, 'deleteMeasuredBucket') && shape === 'caches.delete(name)')
      );
    return (
      name === 'localStorage' &&
      globalName(n, name, 'Storage') &&
      ['getItem', 'removeItem', 'setItem'].includes(member.name.text)
    );
  }
  function allowLocalWrite(n: ts.Node, name: string, receiver?: ts.Expression) {
    if (
      file !== cleaner ||
      !receiver ||
      !globalName(receiver, 'localStorage', 'Storage') ||
      !ts.isCallExpression(n.parent) ||
      n.parent.expression !== n
    )
      return false;
    const g = guardsBefore(n);
    if (!g.includes('!current()') || !g.includes('protectedKey(key)')) return false;
    return name === 'removeItem'
      ? nameOf(callable(n)) === 'removeVerified' &&
          normalized(n.parent) === 'localStorage.removeItem(key)' &&
          g.includes('!verifiedBackups.delete(entry)') &&
          g.includes('localStorage.getItem(key)!==entry.rawValue')
      : name === 'setItem' &&
          nameOf(callable(n)) === 'restoreVerified' &&
          normalized(n.parent) === 'localStorage.setItem(key,entry.rawValue)' &&
          g.includes('!verifiedRestores.delete(entry)') &&
          g.includes('localStorage.getItem(key)!==prior');
  }
  function checkStores(n: ts.Node, name: string, receiver: ts.Expression) {
    if (
      ![
        'clear',
        'add',
        'addAll',
        'delete',
        'put',
        'update',
        'transaction',
        'createObjectStore',
        'deleteObjectStore',
        'open',
      ].includes(name)
    )
      return;
    const r = type(receiver);
    const call = ts.isCallExpression(n.parent) && n.parent.expression === n ? normalized(n.parent) : '';
    if (r === 'CacheStorage' && name === 'delete') {
      const g = guardsBefore(n);
      if (
        file !== cleaner ||
        !globalName(receiver, 'caches', r) ||
        call !== 'caches.delete(name)' ||
        nameOf(callable(n)) !== 'deleteMeasuredBucket' ||
        !g.includes('!current()') ||
        !g.includes('checked.mark!==mark') ||
        !g.includes('checked.summary.unknownCount')
      )
        fail('DATA/WRITES:bucket', n);
    }
    if (r === 'Cache' && ['put', 'add', 'addAll', 'delete'].includes(name)) fail('DATA/WRITES:bucket', n);
    if (file === fontDb) return;
    if (r === 'IDBFactory' && name === 'open' && !allowStorage(receiver, 'indexedDB'))
      fail('DATA/WRITES:db', n);
    if (
      r === 'IDBDatabase' &&
      !(file === cleaner && inside(n, 'sampleDatabase') && call === "db.transaction(names,'readonly')") &&
      !(
        file === vault &&
        inside(n, 'run') &&
        (call === 'db.transaction(storeName,mode)' ||
          call === "req.result.createObjectStore(storeName,{keyPath:'id'})")
      )
    )
      fail('DATA/WRITES:db', n);
    if (
      (r === 'IDBObjectStore' || r === 'IDBCursor' || r === 'IDBCursorWithValue') &&
      ['add', 'delete', 'put', 'clear', 'update'].includes(name) &&
      !(
        file === vault &&
        ((inside(n, 'append') && call === 'store.add(e)' && guardsBefore(n).includes('!valid(e,scope)')) ||
          (inside(n, 'purge') &&
            call === 'store.delete(e.id)' &&
            ts.isIfStatement(n.parent.parent.parent) &&
            normalized(n.parent.parent.parent.expression) ===
              '!current()||!valid(req.result,scope)||!sameEntry(e,req.result)' &&
            n.parent.parent.parent.elseStatement === n.parent.parent))
      )
    )
      fail('DATA/WRITES:db', n);
  }
  function checkExecutor(n: ts.Node) {
    if (file !== native) {
      fail('DATA/WRITES:host', n);
      return;
    }
    // Module evidence and identity comparisons are read-only. Only dispatch can capture exec.
    const container = n.parent;
    const evidence =
      (inside(n, 'verifyCommand') || inside(n, 'inspect')) &&
      (ts.isBinaryExpression(container) ||
        ts.isTypeOfExpression(container) ||
        (ts.isVariableDeclaration(container) && container.name.getText() === 'execute'));
    const dispatch =
      inside(n, 'dispatch') &&
      ts.isVariableDeclaration(container) &&
      container.name.getText() === 'exec' &&
      normalized(n) === 'ctx.executeSlashCommandsWithOptions';
    if (!evidence && !dispatch) fail('DATA/WRITES:dispatch', n);
  }
  function realWindow(receiver?: ts.Expression) {
    return (
      !!receiver &&
      ts.isIdentifier(receiver) &&
      receiver.text === 'window' &&
      declared(receiver)?.getSourceFile().isDeclarationFile === true
    );
  }
  function networkAccess(n: ts.Node, receiver?: ts.Expression) {
    if (
      file !== pipeline ||
      !realWindow(receiver) ||
      !ts.isPropertyAccessExpression(n) ||
      normalized(n) !== 'window.fetch'
    )
      return false;
    const fn = callable(n);
    if (!fn || !ts.isFunctionDeclaration(fn) || !ts.isSourceFile(fn.parent)) return false;
    const install = nameOf(fn) === 'installTraffic',
      release = nameOf(fn) === 'release';
    if (!install && !release) return false;
    const p = n.parent;
    if (
      install &&
      ts.isVariableDeclaration(p) &&
      normalized(p) === 'current=window.fetch' &&
      guardsBefore(n).includes('window.top!==window')
    )
      return true;
    if (
      !ts.isBinaryExpression(p) ||
      p.left !== n ||
      !ts.isPropertyAccessExpression(p.right) ||
      type(p.right.expression) !== 'Pipeline'
    )
      return false;
    if (p.operatorToken.kind === ts.SyntaxKind.ExclamationEqualsEqualsToken)
      return normalized(p.right) === 'pipe.wrapper' || (install && normalized(p.right) === 'pipe.base');
    if (p.operatorToken.kind !== ts.SyntaxKind.EqualsToken) return false;
    const guards = guardsBefore(n);
    return install
      ? normalized(p.right) === 'pipe.wrapper' &&
          guards.includes('window.fetch!==pipe.base') &&
          guards.includes('window.top!==window')
      : normalized(p.right) === 'pipe.base' &&
          guards.includes('window.fetch!==pipe.wrapper') &&
          guards.includes('pipe.clients.size');
  }
  function realmSlot(n: ts.CallExpression, a: ts.Expression, b: ts.Expression) {
    if (
      file !== pipeline ||
      !realWindow(a) ||
      !ts.isIdentifier(b) ||
      b.text !== 'slot' ||
      normalized(constant(b)) !== "Symbol.for('st-lightboat.fetchPipeline.v1')"
    )
      return false;
    const owner = nameOf(callable(n)),
      call = normalized(n);
    if (owner === 'registry') return call === 'Object.getOwnPropertyDescriptor(window,slot)';
    if (!['installTraffic', 'release'].includes(owner)) return false;
    if (call === 'Reflect.deleteProperty(window,slot)') {
      const parent = ancestor(n, ts.isIfStatement);
      return (
        !!parent &&
        normalized(parent.expression) ===
          (owner === 'release' ? 'registry()===pipe' : '!prior&&registry()===pipe')
      );
    }
    return (
      owner === 'installTraffic' &&
      call === 'Object.defineProperty(window,slot,{value:pipe.tag,configurable:true})' &&
      normalized(ancestor(n, ts.isIfStatement)?.expression) === '!prior' &&
      guardsBefore(n).includes('window.top!==window')
    );
  }
  function telemetryRead(n: ts.Node, name: string, receiver?: ts.Expression) {
    if (
      [
        'Generate',
        'generateQuietPrompt',
        'generateRaw',
        'substituteParams',
        'substituteParamsExtended',
        'executeMacro',
        'evalMacro',
        'EJS',
        'ejs',
      ].includes(name)
    )
      fail('TELEMETRY:execute', n);
    if (file !== pipeline) return;
    if (name === 'headers') {
      const call = ancestor(n, ts.isCallExpression);
      if (
        !receiver ||
        type(receiver) !== 'Response' ||
        !call ||
        !inside(n, 'publish') ||
        !["response?.headers.get('content-type')", "response?.headers.get('content-length')"].includes(
          normalized(call) ?? '',
        )
      )
        fail('TELEMETRY:metadata', n);
    }
    if (
      (receiver || ts.isBindingElement(n)) &&
      [
        'clone',
        'text',
        'json',
        'arrayBuffer',
        'formData',
        'getReader',
        'body',
        'bodyUsed',
        'blob',
        'bytes',
      ].includes(name)
    )
      fail('TELEMETRY:metadata', n);
  }
  function checkRead(n: ts.Node, name?: string, receiver?: ts.Expression, index?: ts.Expression) {
    if (name === undefined) {
      // Open-ended keys can select a forbidden field on an otherwise ordinary object.
      // Inspect each finite alternative using the same policy as a direct read.
      if (ui && index) {
        const t = checker.getTypeAtLocation(constant(index));
        for (const part of t.isUnion() ? t.types : [t]) {
          if (part.isStringLiteral()) checkRead(n, part.value, receiver);
          else if (!(part.flags & (ts.TypeFlags.NumberLike | ts.TypeFlags.ESSymbolLike)))
            fail('BOUNDARY:dynamic-key', n);
        }
      }
      if (receiver) {
        if (file === pipeline && ['Response', 'Request', 'Headers', 'RequestInit'].includes(type(receiver)))
          fail('TELEMETRY:metadata', n);
        const obj = constant(receiver);
        if (
          ['window', 'globalThis', 'self', 'document'].includes(obj.getText()) ||
          /\b(Window|Storage|Document|IDBFactory|CacheStorage|HostContext|typeof globalThis)\b/.test(
            type(obj),
          )
        )
          fail('BOUNDARY:dynamic-key', n);
      }
      return;
    }
    if (receiver) checkStores(n, name, receiver);
    if (
      ui &&
      /^(?:__st|__cocktail|__baiBai|__traffic|HideHelper_|nytw|Ny-font-manager$|cocktail-plus$|st-.*-optimizer$|extensionSettings$|getExtensionManifest$|findExtension$|st_lightboat_|st_traffic_inspector$|baiBaiToolkit$)/i.test(
        name,
      )
    )
      fail('V3:ui', n);
    if (
      diagnostic &&
      (storage.has(name) ||
        [
          'Generate',
          'getSortedEntries',
          'contentWindow',
          'contentDocument',
          'openCursor',
          'estimate',
          'databases',
          'cookie',
          'readText',
          'getItem',
        ].includes(name) ||
        (['frames', 'parent', 'top'].includes(name) &&
          (receiver
            ? ['Window', 'WindowProxy', 'typeof globalThis'].includes(type(receiver))
            : declared(n)?.getSourceFile().isDeclarationFile)))
    )
      fail('V3:readonly', n);
    telemetryRead(n, name, receiver);
    if (
      ['fetch', 'XMLHttpRequest', 'FetchPipeline'].includes(name) &&
      !(name === 'fetch' && networkAccess(n, receiver))
    )
      fail('MUTATION:network', n);
    if (
      ['constructor', 'prototype', '__proto__', 'fn'].includes(name) &&
      receiver &&
      (name !== 'fn' || ['$', 'jQuery'].includes(constant(receiver).getText()))
    )
      fail('MUTATION:shared', n);
    if (
      restricted.has(name) &&
      !(
        name === 'getContext' &&
        file === layers &&
        receiver &&
        type(receiver) === 'HTMLCanvasElement' &&
        nameOf(callable(n)) === 'glyphEvidence' &&
        normalized(n.parent) === "doc.createElement('canvas').getContext('2d')"
      ) &&
      (name === '_data' || ![native, bootstrap, preflight, stream].includes(file))
    )
      fail('BOUNDARY:host', n);
    if (name === 'executeSlashCommandsWithOptions') checkExecutor(n);
    if (name === 'saveSettingsDebounced' && ![preflight, native].includes(file))
      fail('DATA/WRITES:settings', n);
    if (name === 'saveChat' || name === 'saveChatConditional') fail('DATA/WRITES:save', n);
    if (name === 'updateMessageBlock') fail('DATA/WRITES:events', n);
    if (['eval', 'Function', 'alert', 'confirm', 'prompt'].includes(name)) fail('MUTATION:global', n);
    if (
      storage.has(name) &&
      !allowStorage(n, name) &&
      !(file === inspector && name === 'localStorage') &&
      !(file === 'engines/typography/fontStore.ts' && name === 'indexedDB')
    )
      fail('DATA/WRITES:storage', n);
    if (
      (['setItem', 'removeItem', 'deleteDatabase'].includes(name) && !allowLocalWrite(n, name, receiver)) ||
      (name === 'clear' &&
        (cleaned || file === cleaner || file === vault || ui || (receiver && type(receiver) === 'Storage')) &&
        !(receiver && ['Set', 'Map'].includes(type(receiver))))
    )
      fail('DATA/WRITES:storage', n);
    if (
      ui &&
      name === 'actions' &&
      receiver &&
      ((ts.isBinaryExpression(n.parent) && n.parent.right === n) ||
        (ts.isCallExpression(n.parent) &&
          ['useMemo', 'useState', 'useRef'].includes(method(n.parent.expression) ?? '')) ||
        (ts.isVariableDeclaration(n.parent) && !callable(n)))
    )
      fail('LIFETIME:actions', n);
    if (
      ui &&
      ['chat', 'mes', 'swipes', 'is_system', 'messages'].includes(name) &&
      (receiver || (ts.isBindingElement(n) && ts.isObjectBindingPattern(n.parent)))
    )
      fail('BOUNDARY:chat', n);
  }

  function isMessageTree(expr: ts.Expression, depth = 0): boolean {
    if (depth > 12) return false;
    const e = constant(expr);
    if (ts.isIdentifier(e)) return e.text === 'chat';
    return (
      isMember(e) && (['chat', 'swipes'].includes(access(e) ?? '') || isMessageTree(e.expression, depth + 1))
    );
  }

  // Assignment patterns use object/array literals, not BindingElement nodes.
  // Traverse the targets only. Values in defaults are ordinary expressions.
  function checkUiPattern(pattern: ts.Expression, source: ts.Expression) {
    const node = unwrap(pattern);
    if (ts.isArrayLiteralExpression(node)) {
      for (const item of node.elements) checkUiPattern(item, source);
    } else if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
      checkUiPattern(node.left, source);
    } else if (ts.isObjectLiteralExpression(node)) {
      for (const field of node.properties) {
        if (ts.isSpreadAssignment(field)) continue;
        const index = ts.isComputedPropertyName(field.name) ? field.name.expression : undefined;
        checkRead(field, prop(field.name), source, index);
        if (ts.isPropertyAssignment(field)) checkUiPattern(field.initializer, source);
      }
    }
  }

  function assignment(n: ts.Node, receiver: ts.Expression, name: string | undefined, how: string) {
    checkRead(n, name, receiver);
    if (name === 'fetch' && how === '=' && networkAccess(n, receiver)) return;
    const r = unwrap(receiver);
    const canonical = constant(r);
    const target = canonical.getText();
    if (name === 'loading') fail('V3:avatar-owner', n);
    const profileMethod = file === native && inside(n, 'saveProfile');
    if (profileMethod && (r.getText() === 'bag' || target === 'ctx.extensionSettings') && name !== v3)
      fail('V3:profile-key', n);
    if (
      diagnostic &&
      (target.includes('extensionSettings') ||
        ['HostContext', 'Window', 'Document'].includes(type(r)) ||
        (ts.isCallExpression(canonical) && ['data', 'value'].includes(method(canonical.expression) ?? '')))
    )
      fail('V3:readonly', n);
    if (name === v3) {
      const fn = nameOf(callable(n)),
        d = declared(r);
      const rollback = fn === 'rollback' && ancestor(n, ts.isIfStatement);
      const keyNode = ts.isElementAccessExpression(n) ? n.argumentExpression : undefined;
      if (
        !profileMethod ||
        type(r) !== 'Record' ||
        r.getText() !== 'bag' ||
        !d ||
        !ts.isVariableDeclaration(d) ||
        normalized(d.initializer) !== 'ctx.extensionSettings' ||
        !keyNode ||
        keyNode.getText() !== 'profileKey' ||
        !declared(keyNode)
          ?.getSourceFile()
          .fileName.replaceAll('\\', '/')
          .endsWith('/src/kernel/profileV3.ts') ||
        !(
          (fn === 'saveProfile' && normalized(n.parent) === 'bag[profileKey]=mine') ||
          (rollback &&
            (normalized(n.parent) === 'deletebag[profileKey]' ||
              normalized(n.parent) === 'bag[profileKey]=previous.ref'))
        )
      )
        fail('V3:profile-owner', n);
      const g = guardsBefore(n);
      if (
        rollback
          ? !ancestor(
              n,
              (p): p is ts.IfStatement => ts.isIfStatement(p) && normalized(p.expression) === 'owned()',
            ) || !g.includes('writingProfile.get(bag)!==rollback')
          : !g.includes('!allowed()') || !g.includes('!matchesProfile(previous,bag)') || !g.includes('!mine')
      )
        fail('V3:profile-live', n);
    }
    if (type(receiver) === 'Storage') fail('DATA/WRITES:storage', n);
    if (isMessageTree(receiver) || (name && names.has(name))) fail('DATA/WRITES:message', n);
    if (['srcdoc', 'innerHTML', 'outerHTML'].includes(name ?? '')) fail('MUTATION:media-owner', n);
    if (name === 'src') {
      if (file !== 'adapters/st/cardBridge.ts') fail('MUTATION:media-file', n);
      const fresh = ts.isNewExpression(canonical) && canonical.expression.getText() === 'Image';
      if (
        !fresh ||
        r.getText() !== 'check' ||
        type(r) !== 'HTMLImageElement' ||
        nameOf(callable(n)) !== 'prepare'
      )
        fail('MUTATION:media-owner', n);
      if (!guardsBefore(n).includes('!valid()')) fail('LIFETIME:media-live', n);
    }
    if (
      name === 'rel' &&
      ts.isBinaryExpression(n.parent) &&
      ['modulepreload', 'prefetch', 'preload'].includes(key(n.parent.right) ?? '')
    )
      fail('BOOT:preload', n);
    if (name === 'chat_truncation') fail('MUTATION:direct-limit', n);
    if (
      /^(hljs|window|globalThis|self|jQuery|\$)$/.test(target) ||
      (isMember(canonical) && ['prototype', 'fn', 'hljs'].includes(access(canonical) ?? '')) ||
      (name && ['slideToggle', 'slideDown', 'slideUp', 'focus', 'trigger', 'highlightElement'].includes(name))
    )
      fail('MUTATION:shared', n);
    if (name === 'value' && (type(r) === 'HTMLInputElement' || file === limit) && !ui) {
      checkInput(n, r);
    }
    if (name === 'scrollTop') {
      const guard = guardsBefore(n);
      const fn = callable(n);
      if (how === 'defineProperty' || how === 'deleteProperty') {
        if (file !== stream) fail('MUTATION:lease-file', n);
        const decl = declared(r);
        if (
          !ts.isIdentifier(r) ||
          r.text !== 'receiver' ||
          type(r) !== 'ChatSingleton' ||
          !decl ||
          !ts.isParameter(decl) ||
          nameOf(callable(decl)) !== 'installScrollLease'
        )
          fail('MUTATION:lease-owner', n);
        if (
          how === 'defineProperty' &&
          (nameOf(fn) !== 'installScrollLease' ||
            !guard.includes('!valid()') ||
            fn?.parameters[1]?.name.getText() !== 'valid')
        )
          fail('LIFETIME:lease-live', n);
        if (
          how === 'deleteProperty' &&
          (!n.parent.getText().includes('owned()') ||
            !normalized(sf)?.includes("Object.getOwnPropertyDescriptor(receiver,'scrollTop')"))
        )
          fail('LIFETIME:lease-release', n);
      } else {
        if (file !== history) fail('MUTATION:history-file', n);
        if (
          !ts.isIdentifier(r) ||
          r.text !== 'root' ||
          type(r) !== 'HTMLElement' ||
          how !== '+=' ||
          !ts.isBinaryExpression(n.parent) ||
          normalized(n.parent.right) !== 'residual'
        )
          fail('MUTATION:history-owner', n);
        if (
          !guard.includes('!port.valid()') ||
          !guard.includes('port.root()!==root') ||
          !guard.includes('!current()')
        )
          fail('LIFETIME:history-live', n);
      }
    }
  }
  function checkInput(n: ts.Node, r: ts.Expression) {
    if (file !== limit) fail('MUTATION:limit-file', n);
    if (
      nameOf(callable(n)) !== 'setOnce' ||
      !ts.isIdentifier(r) ||
      r.text !== 'slider' ||
      type(r) !== 'HTMLInputElement'
    )
      fail('MUTATION:limit-owner', n);
    if (!guardsBefore(n).includes('!port.valid()')) fail('LIFETIME:limit-live', n);
  }

  function eachProp(e: ts.Expression, visit: (key?: string) => void, depth = 0) {
    if (depth > 10) return visit();
    const literal = constant(e);
    if (!ts.isObjectLiteralExpression(literal)) return visit();
    for (const property of literal.properties) {
      if (ts.isSpreadAssignment(property)) eachProp(property.expression, visit, depth + 1);
      else visit(prop(property.name));
    }
  }
  function option(expr: ts.Expression | undefined, name: string, depth = 0): 'yes' | 'no' | 'unknown' {
    if (!expr) return 'no';
    if (depth > 10) return 'unknown';
    const e = constant(expr);
    if (ts.isConditionalExpression(e)) {
      const a = option(e.whenTrue, name, depth + 1),
        b = option(e.whenFalse, name, depth + 1);
      return a === b ? a : 'unknown';
    }
    if (!ts.isObjectLiteralExpression(e)) return 'unknown';
    let result: 'yes' | 'no' | 'unknown' = 'no';
    for (const p of e.properties) {
      if (ts.isSpreadAssignment(p)) {
        const part = option(p.expression, name, depth + 1);
        if (part !== 'no') result = part;
      } else if (prop(p.name) === name && ts.isPropertyAssignment(p)) {
        const value = constant(p.initializer);
        if (name === 'signal')
          result =
            value.kind === ts.SyntaxKind.NullKeyword
              ? 'no'
              : type(p.initializer) === 'AbortSignal'
                ? 'yes'
                : 'unknown';
        else
          result =
            value.kind === ts.SyntaxKind.TrueKeyword
              ? 'yes'
              : value.kind === ts.SyntaxKind.FalseKeyword
                ? 'no'
                : 'unknown';
      } else if (!prop(p.name)) result = 'unknown';
    }
    return result;
  }
  function checkObserve(n: ts.CallExpression, target: ts.Expression, options?: ts.Expression) {
    const e = constant(target);
    const global =
      /^(Document|HTMLBodyElement|HTMLHtmlElement)$/.test(type(e)) ||
      ['document', 'body', 'documentElement'].includes(method(e) ?? '');
    const subtree = option(options, 'subtree');
    if (file === peers) {
      const fn = callable(n),
        name = nameOf(fn),
        config = normalized(options);
      const node = normalized(target),
        source = normalized(e);
      const head =
        name === 'watchPeerHead' &&
        node === 'doc.head' &&
        ts.isPropertyAccessExpression(target) &&
        type(target.expression) === 'Document' &&
        config === '{childList:true,subtree:true}';
      const template =
        name === 'watchAvatarNodes' &&
        ts.isCallExpression(e) &&
        declared(e.expression)
          ?.getSourceFile()
          .fileName.replaceAll('\\', '/')
          .endsWith('/src/adapters/st/roots.ts') &&
        ((node === 'template' &&
          source === 'avatarTemplate(doc)' &&
          config ===
            "{childList:true,subtree:true,attributes:true,attributeFilter:['src','srcset','loading','class','chid','id']}") ||
          (config === '{childList:true}' &&
            ((node === 'wrapper' && source === 'avatarWrapper(doc)') ||
              (node === 'list' && source === "scopedElement(doc,'rm_print_characters_block')"))));
      if (
        !(head || template) ||
        normalized(n.expression) !== 'observer.observe' ||
        !ts.isPropertyAccessExpression(n.expression) ||
        type(n.expression.expression) !== 'MutationObserver' ||
        !normalized(fn)?.includes('observer.disconnect()')
      )
        fail('V3:observe', n);
      return;
    }
    if (file === roots && nameOf(callable(n)) === 'watchRoots') {
      if (normalized(target) === 'doc.body') {
        if (subtree !== 'no') fail('OBSERVE:global', n);
        if (
          normalized(options) !== '{childList:true}' ||
          !ts.isPropertyAccessExpression(target) ||
          type(target.expression) !== 'Document' ||
          normalized(n.expression) !== 'observer.observe'
        )
          fail('OBSERVE:root-owner', n);
        if (!normalized(callable(n))?.includes('observer.disconnect()')) fail('LIFETIME:root-watch', n);
        return;
      }
      const loop = ancestor(n, ts.isForOfStatement);
      const source = normalized(loop?.expression);
      const guard = loop?.statement.getText().replace(/\s+/g, '');
      if (
        target.getText() !== 'node' ||
        source !== "[doc.getElementById('bg_tabs'),chatRoot(doc)?.parentElement]" ||
        normalized(options) !== "{childList:true,subtree:node.id==='bg_tabs'}"
      )
        fail('OBSERVE:root-owner', n);
      if (
        !guard?.includes('!node.isConnected') ||
        !guard.includes('node.ownerDocument!==doc') ||
        !guard.includes('node===doc.body') ||
        !guard.includes('node===doc.documentElement') ||
        !callable(n)?.getText().includes('.disconnect()')
      )
        fail('LIFETIME:root-watch', n);
      return;
    }
    if (global && subtree !== 'no') fail('OBSERVE:global', n);
    if (subtree === 'unknown') fail('OBSERVE:unknown', n);
    if (file === viewport) {
      const style =
        ts.isCallExpression(e) &&
        e.expression.getText() === 'scopedElement' &&
        declared(e.expression)
          ?.getSourceFile()
          .fileName.replaceAll('\\', '/')
          .endsWith('/src/adapters/st/roots.ts') &&
        e.arguments[0]?.getText() === 'doc' &&
        type(e.arguments[0]) === 'Document' &&
        key(e.arguments[1]) === 'custom-style';
      const attrs = /^(body|documentElement)$/.test(method(e) ?? '');
      const head = method(e) === 'head';
      if (!(attrs || head || style) || (subtree === 'yes' && !style)) fail('OBSERVE:owner', n);
      const config = normalized(options && constant(options));
      if (
        (head && config !== '{childList:true}') ||
        (attrs && config !== "{attributes:true,attributeFilter:['style','class']}") ||
        (style && config !== '{childList:true,characterData:true,subtree:true,attributes:true}')
      )
        fail('OBSERVE:options', n);
      return;
    }
    if (file !== hub) fail('OBSERVE:file', n);
    const guard = guardsBefore(n);
    if (
      nameOf(callable(n)) !== 'watch' ||
      !ts.isIdentifier(target) ||
      target.text !== 'root' ||
      type(target) !== 'HTMLElement' ||
      !guard.includes("root.id!=='chat'")
    )
      fail('OBSERVE:owner', n);
    if (
      !guard.includes('!root.isConnected') ||
      !guard.some((s) => s.startsWith("root.closest('#bg_tabs,template"))
    )
      fail('LIFETIME:observer-live', n);
  }

  function checkRoot(
    n: ts.CallExpression,
    methodName: string,
    target: ts.Expression,
    selector: string | undefined,
  ) {
    if (file === roots) {
      const watch = ancestor(
        n,
        (v): v is ts.FunctionDeclaration => ts.isFunctionDeclaration(v) && v.name?.text === 'watchRoots',
      );
      if (watch && selector === '#bg_tabs,#sheld,#chat') {
        if (
          target.getText() !== 'node' ||
          type(target) !== 'Element' ||
          !normalized(callable(n))?.includes('nodeinstanceofElement&&')
        )
          fail('BOUNDARY:root-owner', n);
        if (!normalized(watch)?.includes('observer.disconnect()')) fail('LIFETIME:root-watch', n);
        return;
      }
      const fn = nameOf(callable(n));
      const doc = ts.isIdentifier(target) && target.text === 'doc' && type(target) === 'Document';
      const parent =
        ts.isIdentifier(target) &&
        target.text === 'parent' &&
        type(target) === 'ParentNode' &&
        fn === 'candidates';
      if (!doc && !parent) fail('BOUNDARY:root-owner', n);
      if (fn === 'watchRoots' && selector === 'bg_tabs') return;
      const current = sf.statements.some(
        (s) =>
          ts.isFunctionDeclaration(s) &&
          s.name?.text === 'live' &&
          s.body?.getText().includes('node.isConnected') &&
          s.body.getText().includes('node.ownerDocument') &&
          s.body.getText().includes('#bg_tabs'),
      );
      const body = callable(n)?.getText() ?? '';
      if (
        !(current && (/\blive\(doc,/.test(body) || ['chatRoot', 'uniqueChat'].includes(fn))) &&
        !(body.includes('.isConnected') && body.includes('#bg_tabs'))
      )
        fail('LIFETIME:root-live', n);
      return;
    }
    if (!selector) {
      if (['Document', 'HTMLDocument', 'unknown', 'any'].includes(type(target)))
        fail('BOUNDARY:root-dynamic', n);
      return;
    }
    const sel = methodName === 'getElementById' ? '#' + selector : selector;
    if (
      /#(?:chat|extensions_settings2?|rm_extensions_block|extensions-settings-button|extensionsMenu|character_template|rm_print_characters_block)\b|templatesAndPopupsWrapper/.test(
        sel,
      )
    )
      fail('BOUNDARY:root-file', n);
  }
  // Pair actual cleanup call sites. A comment, string, unrelated abort or mismatched capture flag is not an owner.
  const releases: ts.CallExpression[] = [];
  function collect(n: ts.Node) {
    if (
      ts.isCallExpression(n) &&
      ['removeEventListener', 'abort', 'clearInterval', 'clearTimeout', 'cancelAnimationFrame'].includes(
        method(n.expression) ?? '',
      )
    )
      releases.push(n);
    ts.forEachChild(n, collect);
  }
  collect(sf);
  function capture(e: ts.Expression | undefined) {
    if (!e) return false;
    const value = constant(e);
    return value.kind === ts.SyntaxKind.TrueKeyword || option(value, 'capture') === 'yes';
  }
  function abortable(opts: ts.Expression | undefined) {
    if (!opts || option(opts, 'signal') !== 'yes') return false;
    const record = constant(opts);
    if (!ts.isObjectLiteralExpression(record)) return false;
    const field = record.properties.find((p) => ts.isPropertyAssignment(p) && prop(p.name) === 'signal');
    if (!field || !ts.isPropertyAssignment(field)) return false;
    const signal = constant(field.initializer);
    if (!isMember(signal) || access(signal) !== 'signal') return false;
    const decl = declared(signal.expression);
    return (
      !!decl &&
      releases.some(
        (r) =>
          isMember(r.expression) &&
          access(r.expression) === 'abort' &&
          declared(r.expression.expression) === decl,
      )
    );
  }
  function releasedListener(
    receiver: ts.Expression,
    name: ts.Expression,
    fn: ts.Expression,
    flags?: ts.Expression,
  ) {
    return releases.some((r) => {
      if (!isMember(r.expression) || access(r.expression) !== 'removeEventListener') return false;
      const target = normalized(r.expression.expression);
      const source = normalized(receiver);
      const same =
        source === target ||
        (file === 'ui/shadowHost.ts' && source === 'shadow' && target === 'shadowRoot') ||
        (file === avatar &&
          source === 'lease.list' &&
          target === 'this.watch.list' &&
          nameOf(callable(receiver)) === 'listen' &&
          nameOf(callable(r)) === 'disconnect' &&
          key(name) === 'error' &&
          normalized(fn) === 'this.onError' &&
          normalized(flags) === 'true' &&
          normalized(callable(receiver))?.includes('this.watch=lease;'));
      return (
        same &&
        normalized(r.arguments[0]) === normalized(name) &&
        normalized(r.arguments[1]) === normalized(fn) &&
        capture(flags) === capture(r.arguments[2])
      );
    });
  }
  function timerReleased(n: ts.CallExpression, cancel: string) {
    const owner = ts.isVariableDeclaration(n.parent)
      ? n.parent.name
      : ts.isBinaryExpression(n.parent)
        ? n.parent.left
        : undefined;
    if (!owner) return false;
    return releases.some((r) => {
      const handle = r.arguments[0];
      if (!handle || method(r.expression) !== cancel) return false;
      if (
        file === viewport &&
        cancel === 'cancelAnimationFrame' &&
        normalized(owner) === 'id' &&
        normalized(handle) === 'rafId'
      )
        return true;
      return (
        normalized(owner) === normalized(handle) &&
        checker.getSymbolAtLocation(owner) === checker.getSymbolAtLocation(handle)
      );
    });
  }
  function checkCall(n: ts.CallExpression) {
    let expr = constant(n.expression);
    let methodName = method(expr);
    let args: readonly ts.Expression[] = n.arguments;
    // Reflect.apply(Reflect.get, receiver, tuple) is a reflective read too.
    if (ui && isMember(expr) && methodName === 'apply' && method(expr.expression) === 'Reflect') {
      const fn = args[0] && constant(args[0]);
      const tuple = args[2] && constant(args[2]);
      if (!fn || !tuple || !ts.isArrayLiteralExpression(tuple)) {
        fail('BOUNDARY:dynamic-key', n);
        return;
      }
      expr = fn;
      methodName = method(expr);
      args = tuple.elements;
    }
    // Also follow aliased native reflective methods used via call/apply/bind.
    if (isMember(expr) && ['call', 'apply', 'bind'].includes(methodName ?? '')) {
      const inner = constant(expr.expression),
        op = method(inner);
      if (
        op &&
        [
          'get', 'set', 'getOwnPropertyDescriptor', 'defineProperty', 'defineProperties',
          'assign', 'deleteProperty',
        ].includes(op)
      ) {
        const arg = args[1] && constant(args[1]);
        if (methodName === 'apply' && !(arg && ts.isArrayLiteralExpression(arg)))
          fail('BOUNDARY:dynamic-key', n);
        args =
          methodName === 'apply' && arg && ts.isArrayLiteralExpression(arg) ? arg.elements : args.slice(1);
        if (methodName === 'bind' && args.length < 2) fail('BOUNDARY:dynamic-key', n);
        expr = inner;
        methodName = op;
      }
    }
    const receiver = isMember(expr) ? expr.expression : undefined;
    const [a, b, c] = args;
    if (
      ui && a && ts.isSpreadElement(a) &&
      (methodName === 'get' || methodName === 'getOwnPropertyDescriptor')
    )
      fail('BOUNDARY:dynamic-key', n);
    if (diagnostic && receiver && ['call', 'bind', 'apply'].includes(methodName ?? '')) {
      const source = constant(receiver);
      if (ts.isCallExpression(source) && ['data', 'value'].includes(method(source.expression) ?? ''))
        fail('V3:readonly', n);
    }
    if (diagnostic && a && (methodName === 'data' || methodName === 'value')) {
      const property = key(b);
      if (
        ['view', 'doc.defaultView', 'window', 'globalThis', 'self'].includes(normalized(a) ?? '') ||
        ['Window', 'WindowProxy'].includes(type(a))
      ) {
        if (file !== coexist || !property || !peerSignals.has(property)) fail('V3:readonly', n);
      }
    }
    if (
      (['removeAttributeNS', 'setAttributeNS'].includes(methodName ?? '') && key(b) === 'loading') ||
      (receiver &&
        ['bind', 'call', 'apply'].includes(methodName ?? '') &&
        ['removeAttribute', 'setAttribute', 'toggleAttribute'].includes(method(receiver) ?? '') &&
        (key(b) === 'loading' ||
          (methodName === 'apply' &&
            b &&
            ts.isArrayLiteralExpression(b) &&
            key(b.elements[0]) === 'loading')))
    )
      fail('V3:avatar-owner', n);
    if (
      diagnostic &&
      ((methodName === 'data' &&
        ['fetch', 'cookie', 'authorization', 'localStorage', 'indexedDB'].includes(key(b) ?? '')) ||
        (ts.isCallExpression(expr) &&
          method(expr.expression) === 'data' &&
          !(
            file === coexist &&
            nameOf(callable(n)) === 'registry' &&
            (normalized(expr) === "data(extensions,'getExtensionManifest')" ||
              normalized(expr) === "data(extensions,'findExtension')")
          )))
    )
      fail('V3:readonly', n);
    if (
      key(a) === 'loading' &&
      (['setAttribute', 'removeAttribute', 'toggleAttribute'].includes(methodName ?? '') ||
        (ts.isCallExpression(expr) && method(expr.expression) === 'bind'))
    ) {
      if (file !== avatar) fail('V3:avatar-file', n);
      const fn = callable(n),
        remove = methodName === 'removeAttribute',
        guard = guardsBefore(n);
      if (
        !receiver ||
        receiver.getText() !== 'image' ||
        type(receiver) !== 'HTMLImageElement' ||
        nameOf(fn) !== (remove ? 'withdraw' : 'acquire') ||
        normalized(n) !==
          (remove ? "image.removeAttribute('loading')" : "image.setAttribute('loading','lazy')") ||
        ancestor(n, ts.isClassDeclaration)?.name?.text !== 'AvatarTemplate'
      )
        fail('V3:avatar-owner', n);
      if (
        remove
          ? normalized(ancestor(n, ts.isIfStatement)?.expression) !==
              "image&&image.getAttribute('loading')==='lazy'&&!this.lost.has(image)" ||
            !normalized(fn)?.includes('constimage=this.owner;')
          : [
              'this.dead',
              'this.owner',
              'this.lost.has(image)',
              'avatarImage(this.doc)!==image',
              "image.hasAttribute('loading')",
              'occupied(this.doc)',
            ].some((k) => !guard.includes(k))
      )
        fail('V3:avatar-live', n);
    }
    if (
      isMember(expr) &&
      ['bind', 'call', 'apply'].includes(methodName ?? '') &&
      method(expr.expression) === 'executeSlashCommandsWithOptions'
    )
      fail('DATA/WRITES:dispatch', n);
    if (methodName === 'executeSlashCommandsWithOptions') {
      const guards = guardsBefore(n);
      if (
        file !== native ||
        nameOf(callable(n)) !== 'dispatch' ||
        n.expression.getText() !== 'exec' ||
        normalized(a) !== "(command==='hide'?'/hide':'/unhide')+start+'-'+end" ||
        !guards.includes('!consumePermit(permit,this)') ||
        !guards.includes('!permit.validAtDispatch(this.view())') ||
        !guards.includes("this.inspect(ctx,command).status!=='verified_native'")
      )
        fail('DATA/WRITES:dispatch', n);
    }
    if (!methodName) return;
    if (
      receiver &&
      ['sort', 'push', 'pop', 'shift', 'unshift', 'splice', 'reverse', 'copyWithin', 'fill'].includes(
        methodName,
      ) &&
      isMessageTree(receiver)
    )
      fail('DATA/WRITES:message', n);
    if (
      methodName === 'createElement' &&
      key(a) === 'style' &&
      !['ui/mount.ts', 'ui/shadowHost.ts'].includes(file) &&
      !(
        file === layers &&
        nameOf(callable(n)) === 'attach' &&
        receiver &&
        type(receiver) === 'Document' &&
        normalized(n) === "doc.createElement('style')" &&
        normalized(sf)?.includes('this.sheet?.remove()')
      ) &&
      !(file === 'modules/perf/effects.ts' && sf.text.includes('.remove()'))
    )
      fail('LIFETIME:style', n);
    if (methodName === 'saveSettingsDebounced' && file === preflight) {
      if (
        !receiver ||
        type(receiver) !== 'HostContext' ||
        receiver.getText() !== 'ctx' ||
        nameOf(callable(n)) !== 'exitAndReloadRequired'
      )
        fail('DATA/WRITES:settings-owner', n);
      if (!guardsBefore(n).includes('!current()')) fail('LIFETIME:settings-live', n);
    }
    if (receiver && ['setAttribute', 'removeAttribute'].includes(methodName) && key(a) === 'srcdoc')
      fail('MUTATION:media-owner', n);
    if (
      receiver &&
      ['remove', 'replaceWith', 'replaceChildren'].includes(methodName) &&
      type(receiver) === 'HTMLIFrameElement'
    )
      fail('MUTATION:media-owner', n);
    if (receiver && ['setAttribute', 'removeAttribute'].includes(methodName) && key(a) === 'src') {
      if (file !== 'adapters/st/cardBridge.ts') fail('MUTATION:media-file', n);
      const release = methodName === 'removeAttribute';
      const fn = callable(n);
      if (
        receiver.getText() !== 'image' ||
        type(receiver) !== 'HTMLImageElement' ||
        nameOf(fn) !== (release ? 'commitRelease' : 'resume')
      )
        fail('MUTATION:media-owner', n);
      const guards = guardsBefore(n);
      if (
        release
          ? !guards.includes('!valid()') || !guards.includes('!sameTarget(target,stamp)')
          : !guards.includes('!mine') || !guards.includes('image.parentElement!==block')
      )
        fail('LIFETIME:media-live', n);
    }
    if (
      receiver &&
      ['bind', 'call', 'apply'].includes(methodName) &&
      ['getElementById', 'querySelector', 'querySelectorAll'].includes(method(receiver) ?? '')
    )
      fail('BOUNDARY:root-file', n);
    if (a && b) {
      const objectMethod = receiver && ['Object', 'Reflect'].includes(method(receiver) ?? '');
      const binding = ts.isIdentifier(expr) && declared(expr);
      const fromBinding = binding && ts.isBindingElement(binding);
      if (['assign', 'defineProperties'].includes(methodName)) {
        for (const item of args.slice(1))
          eachProp(item, (k) => {
            if (!k && methodName === 'defineProperties') fail('BOUNDARY:dynamic-key', n);
            assignment(n, a, k, methodName);
          });
      }
      if (
        ['deleteProperty', 'defineProperty', 'getOwnPropertyDescriptor'].includes(methodName) ||
        ((objectMethod || fromBinding) && (methodName === 'get' || methodName === 'set'))
      ) {
        if (realmSlot(n, a, b)) return;
        const k = key(b);
        if (methodName === 'get' || methodName === 'getOwnPropertyDescriptor') checkRead(n, k, a, b);
        else {
          if (!k) fail('BOUNDARY:dynamic-key', n);
          assignment(n, a, k, methodName);
        }
      }
    }
    if (methodName === 'observe' && a && receiver) {
      const ctor = type(receiver);
      if (
        ctor === 'MutationObserver' ||
        (b && (['any', 'unknown'].includes(ctor) || option(b, 'subtree') === 'yes'))
      )
        checkObserve(n, a, b);
    }
    if (methodName === 'dispatchEvent' && receiver) {
      if (
        !a ||
        !(
          (ts.isNewExpression(a) && key(a.arguments?.[0]) === 'input') ||
          (a.getText() === 'writing' && callable(n)?.getText().includes("new Event('input'"))
        )
      )
        fail('DATA/WRITES:events', n);
      checkInput(n, receiver);
    }
    if (receiver && ['querySelector', 'querySelectorAll', 'getElementById'].includes(methodName))
      checkRoot(n, methodName, receiver, key(a));
    if (
      methodName === 'emit' &&
      (!receiver ||
        !['TruncationPort', 'HistoryPort', 'StreamPort', 'CardPort', 'EffectsPort'].includes(type(receiver)))
    ) {
      if (receiver || (a && /MESSAGE_|CHAT_|GENERATION_/.test(a.getText()))) fail('DATA/WRITES:events', n);
    }
    if (
      (methodName === 'on' || methodName === 'makeFirst') &&
      receiver &&
      (!sf.text.includes('.removeListener(') || ![stream, native].includes(file))
    )
      fail('LIFETIME:listener', n);
    if ((methodName === 'off' && receiver) || methodName === 'removeAllListeners')
      fail('LIFETIME:foreign', n);
    if (methodName === 'addEventListener' && a && b && receiver) {
      // Existing v0.1 button handlers live on private DOM children which are removed on teardown.
      const privateButton =
        file === 'ui/mount.ts' &&
        ['openBtn', 'safeBtn', 'confirmOkBtn', 'confirmCancelBtn'].includes(receiver.getText());
      if (
        !privateButton &&
        !releasedListener(receiver, a, b, c) &&
        option(c, 'once') !== 'yes' &&
        !abortable(c)
      )
        fail('LIFETIME:listener', n);
    }
    if (['setTimeout', 'setInterval', 'requestAnimationFrame'].includes(methodName)) {
      const cancel =
        methodName === 'requestAnimationFrame' ? 'cancelAnimationFrame' : methodName.replace('set', 'clear');
      const yieldChunk =
        ['engines/context/chatNavigator.ts', inspector].includes(file) &&
        a?.getText() === 'resolve' &&
        b?.getText() === '0';
      if (!yieldChunk && !timerReleased(n, cancel)) fail('LIFETIME:timer', n);
    }
  }

  function edge(n: ts.Node, spec: string) {
    if (file.startsWith('modules/perf/') && /(?:adapters|core)\//.test(spec)) fail('BOUNDARY:host', n);
    if (
      denied.test(spec) &&
      !(
        file === 'engines/telemetry/promptTelemetry.ts' &&
        spec === './fetchPipeline' &&
        ts.isImportDeclaration(n)
      )
    )
      fail('BOUNDARY:m1b', n);
    if (
      (/\bui\//.test(spec) && !ui && file !== 'index.ts') ||
      (ui &&
        /(?:adapters|core|engines|modules|kernel)\//.test(spec) &&
        !(
          ['ui/mount.ts', 'ui/safeEntry.ts', 'ui/shadowHost.ts', 'ui/drawerEntry.ts', viewport].includes(
            file,
          ) && spec.endsWith('/adapters/st/roots')
        ) &&
        !(file === 'ui/mount.ts' && spec === '../core/entryService'))
    )
      fail('BOUNDARY:import', n);
    if (
      shell.has(file) &&
      !/^(?:\.\.\/adapters\/st\/roots|\.\.\/types\/contract|\.\.\/\.\.\/kernel\/nextPreferences|\.\/drawerEntry)$/.test(
        spec,
      )
    )
      fail('BOOT:side-effect', n);
  }
  function visit(n: ts.Node) {
    if (
      file === pipeline &&
      (ts.isStringLiteralLike(n) || ts.isBinaryExpression(n)) &&
      /^(?:authorization|x-api-key|cookie|set-cookie|headers)$/i.test(key(n) ?? '')
    )
      fail('TELEMETRY:metadata', n);
    if (
      file.startsWith('engines/telemetry/') &&
      ts.isCallExpression(n) &&
      ['setInterval', 'setTimeout'].includes(method(n.expression) ?? '')
    )
      fail('TELEMETRY:execute', n);
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) {
      if (
        n.moduleSpecifier &&
        ts.isStringLiteral(n.moduleSpecifier) &&
        !(ts.isImportDeclaration(n) ? n.importClause?.isTypeOnly : n.isTypeOnly)
      )
        edge(n, n.moduleSpecifier.text);
    }
    if (ts.isCallExpression(n)) {
      if (n.expression.kind === ts.SyntaxKind.ImportKeyword) {
        const spec = n.arguments[0];
        if (
          file === 'kernel/safeMode.ts' &&
          (key(spec) !== '../core/createController' ||
            nameOf(callable(n)) !== 'bootLightBoat' ||
            !guardsBefore(n).includes('!current()'))
        )
          fail('BOOT:dynamic', n);
        if (shell.has(file) && file !== preflight) fail('BOOT:dynamic', n);
        if (spec && ts.isStringLiteralLike(unwrap(spec))) edge(n, key(spec)!);
        else if (
          !spec ||
          !(
            (file === bootstrap && spec.getText() === 'url') ||
            (file === preflight && spec.getText() === 'url.href' && nameOf(callable(n)) === 'users')
          )
        )
          fail('BOOT:dynamic', n);
      } else checkCall(n);
    }
    if (isMember(n)) {
      const k = access(n);
      checkRead(n, k, n.expression, ts.isElementAccessExpression(n) ? n.argumentExpression : undefined);
      let target: ts.Node = n;
      while (
        ts.isParenthesizedExpression(target.parent) ||
        ts.isAsExpression(target.parent) ||
        ts.isNonNullExpression(target.parent)
      )
        target = target.parent;
      const p = target.parent;
      if (
        ts.isPropertyAssignment(p) &&
        p.initializer === target &&
        ts.isObjectLiteralExpression(p.parent) &&
        ts.isBinaryExpression(p.parent.parent) &&
        p.parent.parent.left === p.parent
      )
        assignment(n, n.expression, k, 'destructure');
      if (
        ts.isBinaryExpression(p) &&
        p.left === target &&
        p.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
        p.operatorToken.kind <= ts.SyntaxKind.LastAssignment
      )
        assignment(n, n.expression, k, p.operatorToken.getText());
      if (
        ts.isDeleteExpression(p) ||
        ts.isPostfixUnaryExpression(p) ||
        (ts.isPrefixUnaryExpression(p) &&
          (p.operator === ts.SyntaxKind.PlusPlusToken || p.operator === ts.SyntaxKind.MinusMinusToken))
      )
        assignment(n, n.expression, k, 'mutation');
    }
    if (ts.isBindingElement(n) && (!ui || (ts.isObjectBindingPattern(n.parent) && !n.dotDotDotToken))) {
      const parent = n.parent.parent;
      const obj = ts.isVariableDeclaration(parent) ? parent.initializer : undefined;
      checkRead(
        n,
        n.propertyName ? prop(n.propertyName) : ts.isIdentifier(n.name) ? n.name.text : undefined,
        obj,
        n.propertyName && ts.isComputedPropertyName(n.propertyName) ? n.propertyName.expression : undefined,
      );
    }
    if (
      ts.isBinaryExpression(n) &&
      (ts.isObjectLiteralExpression(n.left) || (ui && ts.isArrayLiteralExpression(n.left))) &&
      n.operatorToken.kind === ts.SyntaxKind.EqualsToken
    ) {
      if (ui) checkUiPattern(n.left, n.right);
      else eachProp(n.left, (k) => checkRead(n, k, n.right));
    }
    if (
      ts.isIdentifier(n) &&
      (!ts.isPropertyAccessExpression(n.parent) || n.parent.expression === n) &&
      !ts.isPropertySignature(n.parent) &&
      !ts.isPropertyAssignment(n.parent) &&
      !ts.isMethodSignature(n.parent) &&
      !ts.isTypeReferenceNode(n.parent)
    ) {
      if (['window', 'globalThis', 'self'].includes(n.text)) {
        // Receiver checked at the member or reflective call.
      } else if (
        n.text === 'MutationObserver' &&
        ![hub, viewport, roots, peers].includes(file) &&
        !(file === avatar && ts.isTypeOfExpression(n.parent) && nameOf(callable(n)) === 'refresh')
      )
        fail('OBSERVE:file', n);
      else checkRead(n, n.text);
    }
    if (
      (ts.isStringLiteralLike(n) || ts.isTemplateHead(n)) &&
      /^\s*\/unhide\b/i.test(n.text) &&
      !(
        file === native &&
        nameOf(callable(n)) === 'dispatch' &&
        ts.isConditionalExpression(n.parent) &&
        n.parent.whenFalse === n &&
        n.text === '/unhide '
      )
    )
      fail('DATA/WRITES:unhide', n);
    if (
      ts.isBinaryExpression(n) &&
      n.operatorToken.kind === ts.SyntaxKind.PlusToken &&
      /^\s*\/unhide\b/i.test(key(n) ?? '')
    )
      fail('DATA/WRITES:unhide', n);
    if (ts.isStringLiteralLike(n) && ['modulepreload', 'preload', 'prefetch'].includes(n.text))
      fail('BOOT:preload', n);
    if (
      (ts.isAsExpression(n) && n.type.kind === ts.SyntaxKind.AnyKeyword) ||
      (ts.isTypeAssertionExpression(n) && n.type.kind === ts.SyntaxKind.AnyKeyword)
    )
      fail('BOUNDARY:cast', n);
    ts.forEachChild(n, visit);
  }
  if (file !== pipeline && denied.test(file)) fail('BOUNDARY:m1b', sf);
  visit(sf);
  return [...issues];
}
