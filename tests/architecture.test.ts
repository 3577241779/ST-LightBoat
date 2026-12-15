import { describe, it, expect } from 'vitest';
import ts from 'typescript';

const files = import.meta.glob<string>('../src/**/*.{ts,tsx}', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const distFiles = import.meta.glob<string>('../dist/**/*.js', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const INDEX_ALLOWED_DYNAMIC_IMPORTS = new Set([
  './ui/safeEntry',
  './adapters/bootstrap1191',
  './ui/shadowHost',
  './ui/mount',
]);

const INDEX_BUSINESS_DYNAMIC_IMPORTS = new Set([
  './adapters/bootstrap1191',
  './ui/shadowHost',
  './ui/mount',
]);

const UI_BANNED_HOST_OR_STORAGE = new Set([
  'SillyTavern',
  'localStorage',
  'sessionStorage',
  'indexedDB',
  'caches',
  'CacheStorage',
]);

const UI_BANNED_WRITE_METHODS = new Set(['setItem', 'removeItem', 'clear', 'deleteDatabase']);
const UI_BANNED_ALL_KEYS = new Set([...UI_BANNED_HOST_OR_STORAGE, ...UI_BANNED_WRITE_METHODS]);

const LOCAL_COLLECTION_CTORS = new Set(['Set', 'Map', 'WeakSet', 'WeakMap']);

function unwrapExpr(node: ts.Expression): ts.Expression {
  let cur = node;
  while (
    ts.isParenthesizedExpression(cur) ||
    ts.isAsExpression(cur) ||
    ts.isSatisfiesExpression(cur) ||
    ts.isTypeAssertionExpression(cur) ||
    ts.isNonNullExpression(cur)
  ) {
    cur = cur.expression;
  }
  return cur;
}

function subtreeContainsDynamicImport(root: ts.Node): boolean {
  let found = false;
  const walk = (n: ts.Node) => {
    if (found) return;
    if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword) {
      found = true;
      return;
    }
    ts.forEachChild(n, walk);
  };
  walk(root);
  return found;
}

function collectDynamicImportNodes(root: ts.Node): Array<{ readonly node: ts.CallExpression; readonly spec: string }> {
  const results: Array<{ readonly node: ts.CallExpression; readonly spec: string }> = [];
  const walk = (n: ts.Node) => {
    if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const arg0 = n.arguments[0];
      let spec = '<dynamic>';
      if (arg0) {
        const u = unwrapExpr(arg0);
        if (ts.isStringLiteral(u) || ts.isNoSubstitutionTemplateLiteral(u)) {
          spec = u.text;
        }
      }
      results.push({ node: n, spec });
    }
    ts.forEachChild(n, walk);
  };
  walk(root);
  return results;
}

type BindingInfo =
  | { readonly kind: 'collection' }
  | { readonly kind: 'const_string'; readonly value: string }
  | { readonly kind: 'other' };

interface LexicalScope {
  readonly bindings: Map<string, BindingInfo>;
}

function lookupBinding(name: string, stack: readonly LexicalScope[]): BindingInfo | null {
  for (let i = stack.length - 1; i >= 0; i--) {
    const b = stack[i]!.bindings.get(name);
    if (b) return b;
  }
  return null;
}

function isSafeCollectionExpr(expr: ts.Expression, stack: readonly LexicalScope[]): boolean {
  const u = unwrapExpr(expr);
  if (
    ts.isNewExpression(u) &&
    ts.isIdentifier(u.expression) &&
    LOCAL_COLLECTION_CTORS.has(u.expression.text)
  ) {
    return true;
  }
  if (ts.isIdentifier(u)) {
    return lookupBinding(u.text, stack)?.kind === 'collection';
  }
  return false;
}

function resolveStringExpr(expr: ts.Expression, stack: readonly LexicalScope[]): string | null {
  const u = unwrapExpr(expr);
  if (ts.isStringLiteral(u) || ts.isNoSubstitutionTemplateLiteral(u)) {
    return u.text;
  }
  if (ts.isIdentifier(u)) {
    const b = lookupBinding(u.text, stack);
    return b?.kind === 'const_string' ? b.value : null;
  }
  return null;
}

function isCollectionTypeNode(typeNode: ts.TypeNode | undefined): boolean {
  return Boolean(
    typeNode &&
      ts.isTypeReferenceNode(typeNode) &&
      ts.isIdentifier(typeNode.typeName) &&
      LOCAL_COLLECTION_CTORS.has(typeNode.typeName.text),
  );
}

function isCollectionDeclaration(decl: ts.VariableDeclaration): boolean {
  if (isCollectionTypeNode(decl.type)) return true;
  if (decl.initializer) {
    const init = unwrapExpr(decl.initializer);
    if (
      ts.isNewExpression(init) &&
      ts.isIdentifier(init.expression) &&
      LOCAL_COLLECTION_CTORS.has(init.expression.text)
    ) {
      return true;
    }
  }
  return false;
}

function collectBoundNames(name: ts.BindingName): string[] {
  if (ts.isIdentifier(name)) return [name.text];
  const out: string[] = [];
  for (const el of name.elements) {
    if (ts.isBindingElement(el)) {
      out.push(...collectBoundNames(el.name));
    }
  }
  return out;
}

function rootIdentifierOfCallee(expr: ts.Expression): string | null {
  let cur = unwrapExpr(expr);
  while (ts.isPropertyAccessExpression(cur) || ts.isElementAccessExpression(cur)) {
    cur = unwrapExpr(cur.expression);
  }
  return ts.isIdentifier(cur) ? cur.text : null;
}

function statementEndsUnconditionally(stmt: ts.Statement): boolean {
  if (ts.isReturnStatement(stmt) || ts.isThrowStatement(stmt)) return true;
  if (ts.isBlock(stmt)) {
    const last = stmt.statements[stmt.statements.length - 1];
    if (!last) return false;
    return ts.isReturnStatement(last) || ts.isThrowStatement(last);
  }
  return false;
}

function isDescendantOfAny(node: ts.Node, roots: readonly ts.Node[]): boolean {
  let cur: ts.Node | undefined = node;
  while (cur) {
    if (roots.includes(cur)) return true;
    cur = cur.parent;
  }
  return false;
}

/**
 * 严格校核 src/index.ts 中全部业务动态导入的语法与控制流位置（P1-12）：
 * 1. boot() 内必须存在 forced(...) 条件分支，且其正向分支的最后一条直属语句必须是无条件 ReturnStatement；
 * 2. 整份 src/index.ts 中 EVERY 业务动态导入（bootstrap1191 / shadowHost / mount）都必须位于
 *    boot() 中 forced(...) 早退分支之后的正常装配语句里，且在首个业务导入前须有 isCurrent() 复核；
 *    绝不允许提前到 startLightBoat 外层、boot 首句或任何辅助函数中。
 */
function checkIndexColdStartOrder(sf: ts.SourceFile): string[] {
  const issues: string[] = [];

  let bootBlock: ts.Block | null = null;
  const findBoot = (n: ts.Node) => {
    if (bootBlock) return;
    if (
      ts.isVariableDeclaration(n) &&
      ts.isIdentifier(n.name) &&
      n.name.text === 'boot' &&
      n.initializer &&
      (ts.isArrowFunction(n.initializer) || ts.isFunctionExpression(n.initializer)) &&
      ts.isBlock(n.initializer.body)
    ) {
      bootBlock = n.initializer.body;
      return;
    }
    ts.forEachChild(n, findBoot);
  };
  findBoot(sf);

  if (!bootBlock) {
    issues.push('index missing boot() async block');
    return issues;
  }

  const block: ts.Block = bootBlock;
  const stmts: readonly ts.Statement[] =
    block.statements.length === 1 && ts.isTryStatement(block.statements[0]!)
      ? block.statements[0]!.tryBlock.statements
      : block.statements;

  let forcedStmtIndex = -1;
  for (let i = 0; i < stmts.length; i++) {
    const stmt = stmts[i]!;
    if (ts.isIfStatement(stmt) && /\bforced\s*\(/.test(stmt.expression.getText(sf))) {
      forcedStmtIndex = i;
      if (!statementEndsUnconditionally(stmt.thenStatement)) {
        issues.push('index forced() branch does not end with unconditional return');
      }
      break;
    }
  }

  if (forcedStmtIndex < 0) {
    issues.push('index missing forced() early-return branch before business imports');
    return issues;
  }

  const postForcedStmts = stmts.slice(forcedStmtIndex + 1);

  // 检查整份文件内所有业务动态导入，必须全部落在 boot() 的 postForcedStmts 中，且位于 isCurrent() 检查之后
  const allFileDynamicImports = collectDynamicImportNodes(sf);
  for (const { node, spec } of allFileDynamicImports) {
    if (!INDEX_BUSINESS_DYNAMIC_IMPORTS.has(spec)) continue;
    if (!isDescendantOfAny(node, postForcedStmts)) {
      issues.push(`index business import outside post-forced normal branch: ${spec}`);
    }
  }

  // 验证 postForcedStmts 中在首个业务动态导入之前存在代次检查（!isCurrent()）
  let sawGuardBeforeBiz = false;
  for (const stmt of postForcedStmts) {
    const biz = collectDynamicImportNodes(stmt).filter((d) => INDEX_BUSINESS_DYNAMIC_IMPORTS.has(d.spec));
    if (biz.length > 0) {
      if (!sawGuardBeforeBiz) {
        issues.push(`index business import without prior isCurrent() check: ${biz.map((b) => b.spec).join(',')}`);
      }
      break;
    }
    if (ts.isIfStatement(stmt) && /\bisCurrent\s*\(\)/.test(stmt.expression.getText(sf))) {
      sawGuardBeforeBiz = true;
    }
  }

  return issues;
}

function analyzeAst(code: string, fileName: string): {
  readonly valueImports: string[];
  readonly valueExports: string[];
  readonly dynamicImports: string[];
  readonly topLevelEagerImports: string[];
  readonly indexOrderIssues: string[];
  readonly forbiddenUiAccesses: string[];
} {
  const kind = fileName.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(fileName, code, ts.ScriptTarget.ES2022, true, kind);

  const topLevelImportHolders = new Set<string>();
  for (const stmt of sf.statements) {
    if (ts.isFunctionDeclaration(stmt) && stmt.name && stmt.body && subtreeContainsDynamicImport(stmt.body)) {
      topLevelImportHolders.add(stmt.name.text);
    } else if (ts.isVariableStatement(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (ts.isIdentifier(decl.name) && decl.initializer && subtreeContainsDynamicImport(decl.initializer)) {
          topLevelImportHolders.add(decl.name.text);
        }
      }
    }
  }

  const valueImports: string[] = [];
  const valueExports: string[] = [];
  const dynamicImports: string[] = [];
  const topLevelEagerImports: string[] = [];
  const forbiddenUiAccesses: string[] = [];
  const scopeStack: LexicalScope[] = [];

  const pushScope = () => {
    scopeStack.push({ bindings: new Map() });
  };
  const popScope = () => {
    scopeStack.pop();
  };
  const setBinding = (name: string, info: BindingInfo) => {
    const scope = scopeStack[scopeStack.length - 1];
    if (scope) scope.bindings.set(name, info);
  };

  const recordDeclInCurrentScope = (decl: ts.VariableDeclaration) => {
    if (ts.isIdentifier(decl.name)) {
      if (isCollectionDeclaration(decl)) {
        setBinding(decl.name.text, { kind: 'collection' });
        return;
      }
      if (decl.initializer) {
        const resolved = resolveStringExpr(decl.initializer, scopeStack);
        if (resolved !== null) {
          setBinding(decl.name.text, { kind: 'const_string', value: resolved });
          return;
        }
      }
      setBinding(decl.name.text, { kind: 'other' });
      return;
    }
    // 解构声明的所有绑定变量均作为当前作用域新绑定遮蔽外层同名符号
    for (const bound of collectBoundNames(decl.name)) {
      setBinding(bound, { kind: 'other' });
    }
  };

  const recordParamsInCurrentScope = (params: ts.NodeArray<ts.ParameterDeclaration>) => {
    for (const p of params) {
      if (ts.isIdentifier(p.name)) {
        setBinding(p.name.text, isCollectionTypeNode(p.type) ? { kind: 'collection' } : { kind: 'other' });
      } else {
        for (const bound of collectBoundNames(p.name)) {
          setBinding(bound, { kind: 'other' });
        }
      }
    }
  };

  const inspectDestructuringAssignmentLhs = (lhs: ts.Expression) => {
    const u = unwrapExpr(lhs);
    if (ts.isObjectLiteralExpression(u)) {
      for (const prop of u.properties) {
        if (ts.isShorthandPropertyAssignment(prop)) {
          if (UI_BANNED_ALL_KEYS.has(prop.name.text)) {
            forbiddenUiAccesses.push(`assign-destructure:${prop.name.text}`);
          }
        } else if (ts.isPropertyAssignment(prop)) {
          let key: string | null = null;
          if (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name)) {
            key = prop.name.text;
          } else if (ts.isComputedPropertyName(prop.name)) {
            key = resolveStringExpr(prop.name.expression, scopeStack);
          }
          if (key && UI_BANNED_ALL_KEYS.has(key)) {
            forbiddenUiAccesses.push(`assign-destructure:${key}`);
          }
          inspectDestructuringAssignmentLhs(prop.initializer);
        }
      }
    } else if (ts.isArrayLiteralExpression(u)) {
      for (const elem of u.elements) {
        inspectDestructuringAssignmentLhs(elem);
      }
    }
  };

  const visit = (node: ts.Node, inFunction: boolean) => {
    const isFn =
      ts.isFunctionDeclaration(node) ||
      ts.isFunctionExpression(node) ||
      ts.isArrowFunction(node) ||
      ts.isMethodDeclaration(node);

    const createsScope =
      ts.isSourceFile(node) ||
      ts.isBlock(node) ||
      isFn ||
      ts.isForStatement(node) ||
      ts.isForInStatement(node) ||
      ts.isForOfStatement(node) ||
      ts.isCatchClause(node);

    if (createsScope) {
      pushScope();
      // 立即在函数/catch 新作用域登记形参与异常变量，确保同名形参准确遮蔽外层集合或常量（P1-12）
      if (isFn) {
        recordParamsInCurrentScope(node.parameters);
      } else if (ts.isCatchClause(node) && node.variableDeclaration) {
        for (const bound of collectBoundNames(node.variableDeclaration.name)) {
          setBinding(bound, { kind: 'other' });
        }
      }
    }

    try {
      if (ts.isVariableDeclaration(node)) {
        recordDeclInCurrentScope(node);
      } else if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        if (!node.importClause?.isTypeOnly) {
          valueImports.push(node.moduleSpecifier.text);
        }
      } else if (
        ts.isExportDeclaration(node) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier) &&
        !node.isTypeOnly
      ) {
        valueExports.push(node.moduleSpecifier.text);
      } else if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
        inspectDestructuringAssignmentLhs(node.left);
      } else if (ts.isCallExpression(node)) {
        if (node.expression.kind === ts.SyntaxKind.ImportKeyword) {
          const arg0 = node.arguments[0];
          const spec = arg0 ? (resolveStringExpr(arg0, scopeStack) ?? '<dynamic>') : '<dynamic>';
          dynamicImports.push(spec);
          if (!inFunction) {
            topLevelEagerImports.push(`direct:${spec}`);
          }
        } else if (!inFunction) {
          const callee = unwrapExpr(node.expression);
          if (
            (ts.isArrowFunction(callee) || ts.isFunctionExpression(callee)) &&
            subtreeContainsDynamicImport(callee)
          ) {
            topLevelEagerImports.push('iife:import');
          }
          const rootIdent = rootIdentifierOfCallee(callee);
          if (rootIdent && rootIdent !== 'startLightBoat' && topLevelImportHolders.has(rootIdent)) {
            topLevelEagerImports.push(`preload:${rootIdent}`);
          }
        }

        const callee = unwrapExpr(node.expression);
        if (
          ts.isPropertyAccessExpression(callee) &&
          ts.isIdentifier(callee.expression) &&
          callee.expression.text === 'Reflect' &&
          ['get', 'set', 'apply', 'deleteProperty'].includes(callee.name.text)
        ) {
          for (const arg of node.arguments) {
            const resolved = resolveStringExpr(arg, scopeStack);
            if (resolved && UI_BANNED_ALL_KEYS.has(resolved)) {
              forbiddenUiAccesses.push(`reflect:${resolved}`);
            }
          }
        }
      } else if (ts.isIdentifier(node) && UI_BANNED_HOST_OR_STORAGE.has(node.text)) {
        const parent = node.parent;
        const isPropNameOnly =
          (ts.isPropertyAssignment(parent) && parent.name === node) ||
          (ts.isPropertySignature(parent) && parent.name === node);
        if (!isPropNameOnly) {
          forbiddenUiAccesses.push(`id:${node.text}`);
        }
      } else if (ts.isPropertyAccessExpression(node) && UI_BANNED_ALL_KEYS.has(node.name.text)) {
        const isAllowedCollectionClear =
          node.name.text === 'clear' && isSafeCollectionExpr(node.expression, scopeStack);
        if (!isAllowedCollectionClear) {
          forbiddenUiAccesses.push(`prop:${node.name.text}`);
        }
      } else if (ts.isElementAccessExpression(node)) {
        const key = resolveStringExpr(node.argumentExpression, scopeStack);
        if (key && UI_BANNED_ALL_KEYS.has(key)) {
          const isAllowedCollectionClear =
            key === 'clear' && isSafeCollectionExpr(node.expression, scopeStack);
          if (!isAllowedCollectionClear) {
            forbiddenUiAccesses.push(`index:${key}`);
          }
        }
      } else if (ts.isBindingElement(node)) {
        let propName: string | null = null;
        if (node.propertyName) {
          if (ts.isIdentifier(node.propertyName) || ts.isStringLiteral(node.propertyName)) {
            propName = node.propertyName.text;
          } else if (ts.isComputedPropertyName(node.propertyName)) {
            propName = resolveStringExpr(node.propertyName.expression, scopeStack);
          }
        } else if (ts.isIdentifier(node.name)) {
          propName = node.name.text;
        }
        if (propName && UI_BANNED_ALL_KEYS.has(propName)) {
          forbiddenUiAccesses.push(`destructure:${propName}`);
        }
      }

      ts.forEachChild(node, (child) => visit(child, inFunction || isFn));
    } finally {
      if (createsScope) popScope();
    }
  };

  visit(sf, false);

  const indexOrderIssues = fileName.endsWith('/src/index.ts') ? checkIndexColdStartOrder(sf) : [];

  return {
    valueImports,
    valueExports,
    dynamicImports,
    topLevelEagerImports,
    indexOrderIssues,
    forbiddenUiAccesses,
  };
}

function auditFile(filePath: string, code: string): string[] {
  const failures: string[] = [];
  const isUi = filePath.includes('/src/ui/');
  const isIndex = filePath.endsWith('/src/index.ts');
  const isViewport = filePath.endsWith('/src/ui/viewport.ts');

  const universalForbidden = [
    /\b(?:globalThis|window)\s*\.\s*fetch\s*=/,
    /\bfetch\s*\(/,
    /\bXMLHttpRequest\b/,
    /\.prototype\s*[.[]/,
    /\b(?:alert|confirm|prompt)\s*\(/,
    /hostWin\s*\.\s*Function/,
    /\.body\s*,\s*\{[^}]*characterData/,
    /as\s+any\b/,
    /\bTODO\b/,
    /\.is_system\s*=(?!=)/,
    /\bsaveChat(?:Conditional)?\s*\(/,
  ];
  const viewportForbidden = [
    /addEventListener\s*\(\s*['"](?:resize|orientationchange)/,
    /\bvisualViewport\b(?!\/)/,
  ];

  const ast = analyzeAst(code, filePath);

  if (filePath.endsWith('safeMode.ts')) {
    if (ast.valueImports.length > 0) failures.push(`safeMode valueImports: ${ast.valueImports.join(',')}`);
    if (ast.valueExports.length > 0) failures.push(`safeMode valueExports: ${ast.valueExports.join(',')}`);
    if (ast.topLevelEagerImports.length > 0)
      failures.push(`safeMode eagerImports: ${ast.topLevelEagerImports.join(',')}`);
  }

  if (isIndex) {
    if (ast.valueImports.length !== 1 || ast.valueImports[0] !== './kernel/safeMode') {
      failures.push(`index static imports: ${ast.valueImports.join(',')}`);
    }
    if (ast.valueExports.length > 0) failures.push(`index re-exports: ${ast.valueExports.join(',')}`);
    if (ast.topLevelEagerImports.length > 0) {
      failures.push(`index eager imports: ${ast.topLevelEagerImports.join(',')}`);
    }
    for (const spec of ast.dynamicImports) {
      if (!INDEX_ALLOWED_DYNAMIC_IMPORTS.has(spec)) {
        failures.push(`index unapproved dynamic import: ${spec}`);
      }
    }
    for (const issue of ast.indexOrderIssues) {
      failures.push(issue);
    }
  }

  if (!isUi && !isIndex) {
    for (const spec of [...ast.valueImports, ...ast.valueExports, ...ast.dynamicImports]) {
      if (/(?:^|\/)ui(?:\/|$)/.test(spec)) {
        failures.push(`core->ui import: ${spec}`);
      }
    }
  }

  const source = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

  for (const rule of universalForbidden) {
    const m = source.match(rule);
    if (m) failures.push(`universal ${rule}: ${m[0]}`);
  }

  if (!isViewport) {
    for (const rule of viewportForbidden) {
      const m = source.match(rule);
      if (m) failures.push(`viewport ${rule}: ${m[0]}`);
    }
  }

  if (isUi && ast.forbiddenUiAccesses.length > 0) {
    failures.push(`ui forbidden access: ${ast.forbiddenUiAccesses.join(',')}`);
  }

  if (!filePath.endsWith('/adapters/stHost.ts') && /executeSlashCommandsWithOptions/.test(source)) {
    failures.push('executeSlashCommandsWithOptions outside stHost.ts');
  }

  if (
    (filePath.includes('/cleaner/') || filePath.endsWith('CleanerTab.tsx')) &&
    /\b(setItem|removeItem|deleteDatabase)\s*\(/.test(source)
  ) {
    failures.push('cleaner write API');
  }

  return failures;
}

const hasBuiltDist = Boolean(distFiles['../dist/index.js']);

describe('10 源码 AST 门禁与构建图冷启动门禁', () => {
  it('10.1 全仓源码通过零越权、零提前加载业务块、词法作用域与形参遮蔽校验', () => {
    expect(Object.keys(files)).toContain('../src/core/createController.ts');
    expect(Object.keys(files)).toContain('../src/index.ts');
    expect(Object.keys(files).length).toBeGreaterThanOrEqual(20);

    for (const [filePath, code] of Object.entries(files)) {
      expect(auditFile(filePath, code), filePath).toEqual([]);
    }
  });

  it('10.2 门禁自检：全部入口/作用域/形参负例精确命中对应规则，且无害对照零误报（P1-12）', () => {
    const indexBase = files['../src/index.ts']!;
    const uiBase = files['../src/ui/tabs/CleanerTab.tsx']!;

    // 1. 入口顶层 IIFE 导入
    expect(auditFile('../src/index.ts', indexBase + "\nvoid (() => import('preact'))();")).toEqual(
      expect.arrayContaining([
        expect.stringContaining('iife:import'),
        expect.stringContaining('index unapproved dynamic import: preact'),
      ]),
    );

    // 2. 入口顶层调用命名预载函数与对象方法
    expect(
      auditFile(
        '../src/index.ts',
        indexBase + "\nfunction preload(){ return import('./ui/shadowHost'); } preload();",
      ),
    ).toEqual(expect.arrayContaining([expect.stringContaining('preload:preload')]));

    expect(
      auditFile(
        '../src/index.ts',
        indexBase + "\nconst loader = { preload(){ return import('./ui/shadowHost'); } }; loader.preload();",
      ),
    ).toEqual(expect.arrayContaining([expect.stringContaining('preload:loader')]));

    // 3. 业务导入提前到 boot() 内 forced() 早退之前
    const hoistedInBoot = indexBase.replace(
      "if (forced(search) || forced(win.location?.search ?? '')) {",
      "const earlyShadow = import('./ui/shadowHost'); void earlyShadow;\n      if (forced(search) || forced(win.location?.search ?? '')) {",
    );
    expect(auditFile('../src/index.ts', hoistedInBoot)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('index business import outside post-forced normal branch: ./ui/shadowHost'),
      ]),
    );

    // 4. 业务导入提前到 startLightBoat 内、boot 定义之前（新漏检反例）
    const hoistedBeforeBoot = indexBase.replace(
      'const boot = async (): Promise<() => void> => {',
      "const preShadow = import('./ui/shadowHost'); void preShadow;\n  const boot = async (): Promise<() => void> => {",
    );
    expect(auditFile('../src/index.ts', hoistedBeforeBoot)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('index business import outside post-forced normal branch: ./ui/shadowHost'),
      ]),
    );

    // 5. 删除 forced() 分支末尾无条件 return 导致穿透加载业务块（新漏检反例）
    const fallthroughIndex = indexBase.replace(
      '        const unmountCard = mountColdSafeRecoveryCard(recovery, doc);\n        resources.push(unmountCard);\n        return fullTeardown;\n      }',
      '        const unmountCard = mountColdSafeRecoveryCard(recovery, doc);\n        resources.push(unmountCard);\n      }',
    );
    expect(auditFile('../src/index.ts', fallthroughIndex)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('index forced() branch does not end with unconditional return'),
      ]),
    );

    // 6. 同名局部常量跨作用域、赋值式解构、satisfies、Reflect、绑定写方法
    expect(
      auditFile(
        '../src/ui/tabs/CleanerTab.tsx',
        uiBase +
          "\nfunction a(){ const key = 'localStorage'; return (window as unknown as Record<string, unknown>)[key]; }\nfunction b(){ const key = 'name'; return ({ name: 'ok' } as Record<string, string>)[key]; }\nvoid a; void b;",
      ),
    ).toEqual([expect.stringContaining('index:localStorage')]);

    expect(
      auditFile(
        '../src/ui/tabs/CleanerTab.tsx',
        uiBase +
          "\nfunction c(){ let out: unknown; ({ ['localStorage']: out } = window as unknown as Record<string, unknown>); return out; } void c;",
      ),
    ).toEqual([expect.stringContaining('assign-destructure:localStorage')]);

    expect(
      auditFile(
        '../src/ui/tabs/CleanerTab.tsx',
        uiBase +
          "\nfunction d(){ const k = 'localStorage' satisfies string; return (window as unknown as Record<string, unknown>)[k]; } void d;",
      ),
    ).toEqual([expect.stringContaining('index:localStorage')]);

    expect(
      auditFile(
        '../src/ui/tabs/CleanerTab.tsx',
        uiBase + "\nfunction e(){ const k = 'localStorage'; return Reflect.get(window, k); } void e;",
      ),
    ).toEqual([expect.stringContaining('reflect:localStorage')]);

    expect(
      auditFile(
        '../src/ui/tabs/CleanerTab.tsx',
        uiBase + "\nfunction f(s: Storage){ const fn = s.setItem.bind(s); fn('a','b'); } void f;",
      ),
    ).toEqual([expect.stringContaining('prop:setItem')]);

    expect(
      auditFile(
        '../src/ui/tabs/CleanerTab.tsx',
        uiBase + "\nfunction g(s: Storage){ const { setItem } = s; setItem.bind(s); } void g;",
      ),
    ).toEqual([expect.stringContaining('destructure:setItem')]);

    // 7. 外层同名 Map 被内层 Storage 形参遮蔽：内层 cache.clear() 仍必须命中 prop:clear（新漏检反例）
    expect(
      auditFile(
        '../src/ui/tabs/CleanerTab.tsx',
        uiBase +
          "\nfunction outerShadow(){ const cache = new Map<string, string>(); function reset(cache: Storage){ cache.clear(); } void cache; void reset; } void outerShadow;",
      ),
    ).toEqual([expect.stringContaining('prop:clear')]);

    // 8. 无害合法对照：普通行对象 const key='name' 取值、原生 Set.clear() 与 Map.clear() 全部放行
    expect(
      auditFile(
        '../src/ui/tabs/CleanerTab.tsx',
        uiBase +
          "\nfunction ok1(row: { name: string }){ const key = 'name'; return (row as Record<string, string>)[key]; }\nfunction ok2(){ const set = new Set<string>(['a']); set.clear(); const m = new Map<string, number>(); m.clear(); return set.size + m.size; }\nvoid ok1; void ok2;",
      ),
    ).toEqual([]);
  });

  // 缺产物时显式标为 skipped（不静默标绿）；构建后全量验证静态 2 JS + ?qz_safe=1 精确 4 JS
  it.skipIf(!hasBuiltDist)(
    '10.3 生产构建产物冷启动图断言：dist/index.js 静态闭包 2 文件、?qz_safe=1 闭包精确 4 文件且零业务块',
    () => {
      const distMap = new Map<string, string>();
      for (const [k, v] of Object.entries(distFiles)) {
        distMap.set(k.replace(/^\.\.\/dist\//, ''), v);
      }
      expect(distMap.has('index.js')).toBe(true);

      const parseJsImports = (relFile: string): { staticSpecs: string[]; dynamicSpecs: string[] } => {
        const code = distMap.get(relFile);
        expect(code, `missing dist chunk ${relFile}`).toBeDefined();
        const sf = ts.createSourceFile(relFile, code!, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
        const staticSpecs: string[] = [];
        const dynamicSpecs: string[] = [];
        const walk = (n: ts.Node) => {
          if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier)) {
            staticSpecs.push(n.moduleSpecifier.text);
          } else if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword) {
            const arg0 = n.arguments[0];
            if (arg0 && ts.isStringLiteral(arg0)) dynamicSpecs.push(arg0.text);
          }
          ts.forEachChild(n, walk);
        };
        walk(sf);
        return { staticSpecs, dynamicSpecs };
      };

      const resolveRel = (fromRel: string, spec: string): string => {
        const baseParts = fromRel.split('/').slice(0, -1);
        for (const seg of spec.split('/')) {
          if (seg === '.' || seg === '') continue;
          if (seg === '..') baseParts.pop();
          else baseParts.push(seg);
        }
        return baseParts.join('/');
      };

      const staticVisited = new Set<string>();
      const queue = ['index.js'];
      while (queue.length > 0) {
        const rel = queue.shift()!;
        if (staticVisited.has(rel)) continue;
        staticVisited.add(rel);
        const { staticSpecs } = parseJsImports(rel);
        for (const s of staticSpecs) queue.push(resolveRel(rel, s));
      }

      expect(staticVisited.size).toBe(2);
      const indexChunkRel = [...staticVisited].find((f) => f !== 'index.js')!;
      expect(indexChunkRel).toMatch(/^chunks\/index-[^/]+\.js$/);

      const { dynamicSpecs } = parseJsImports(indexChunkRel);
      const safeSpec = dynamicSpecs.find((s) => /safeEntry-/.test(s));
      expect(safeSpec).toBeDefined();

      const safeVisited = new Set<string>(staticVisited);
      const safeQueue = [resolveRel(indexChunkRel, safeSpec!)];
      while (safeQueue.length > 0) {
        const rel = safeQueue.shift()!;
        if (safeVisited.has(rel)) continue;
        safeVisited.add(rel);
        const { staticSpecs } = parseJsImports(rel);
        for (const s of staticSpecs) safeQueue.push(resolveRel(rel, s));
      }

      const safeFiles = [...safeVisited].sort();
      expect(safeFiles).toHaveLength(4);
      for (const f of safeFiles) {
        expect(f).not.toMatch(/(?:shadowHost|viewport|mount|bootstrap1191|stHost|createController|preact)/i);
      }
    },
  );
});
