import { describe, it, expect } from 'vitest';
import ts from 'typescript';
import { auditProgram } from './architecture/policy';
import { legacy, mutate } from './architecture/legacy';

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { assertBudget, type Attribution } from './architecture/budget';
const manifestPath = 'node_modules/.cache/lightboat-build.json';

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
  './adapters/st/preflight',
  './ui/shadowHost',
  './ui/mount',
]);

const INDEX_BUSINESS_DYNAMIC_IMPORTS = new Set([
  './adapters/bootstrap1191',
  './adapters/st/preflight',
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

function collectDynamicImportNodes(
  root: ts.Node,
): Array<{ readonly node: ts.CallExpression; readonly spec: string }> {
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
  const forcedStmt = stmts[forcedStmtIndex] as ts.IfStatement;
  function normalized(n: ts.Node) {
    return n.getText(sf).replace(/\s+/g, '').replaceAll('"', "'");
  }
  function epoch(s: ts.Statement | undefined) {
    return (
      !!s &&
      ts.isIfStatement(s) &&
      normalized(s.expression) === '!isCurrent()' &&
      statementEndsUnconditionally(s.thenStatement)
    );
  }
  if (normalized(forcedStmt.expression) !== "forced(search)||forced(win.location?.search??'')")
    issues.push('BOOT:forced-condition');
  const gate = postForcedStmts.findIndex(
    (stmt) =>
      ts.isIfStatement(stmt) &&
      normalized(stmt.expression) === "gate.kind!=='normal'" &&
      statementEndsUnconditionally(stmt.thenStatement),
  );
  const read = postForcedStmts.findIndex(
    (stmt) =>
      ts.isVariableStatement(stmt) &&
      stmt.declarationList.declarations.some((d) => normalized(d) === 'gate=awaitpreflight(isCurrent)'),
  );
  if (
    gate < 0 ||
    read < 0 ||
    read >= gate ||
    !epoch(postForcedStmts[read - 1]) ||
    !epoch(postForcedStmts[read + 1])
  )
    issues.push('BOOT:preflight');
  const before = (node: ts.Node, base: ts.Node) => node.getStart(sf) < base.end;
  function scan(n: ts.Node) {
    if (
      ts.isCallExpression(n) &&
      ts.isIdentifier(n.expression) &&
      n.expression.text === 'bootLightBoat' &&
      (gate < 0 || before(n, postForcedStmts[gate]!))
    )
      issues.push('BOOT:business-call');
    ts.forEachChild(n, scan);
  }
  scan(sf);
  const safeCalls = collectDynamicImportNodes(forcedStmt.thenStatement);
  const safeStmts = ts.isBlock(forcedStmt.thenStatement) ? forcedStmt.thenStatement.statements : [];
  const safeIndex = safeStmts.findIndex((s) => collectDynamicImportNodes(s).length > 0);
  if (
    safeCalls.length !== 1 ||
    safeCalls[0]?.spec !== './ui/safeEntry' ||
    !epoch(safeStmts[safeIndex - 1]) ||
    !epoch(safeStmts[safeIndex + 1])
  )
    issues.push('BOOT:epoch');
  for (const { node, spec } of collectDynamicImportNodes(sf)) {
    if (!INDEX_BUSINESS_DYNAMIC_IMPORTS.has(spec)) continue;
    const i = postForcedStmts.findIndex((s) => isDescendantOfAny(node, [s]));
    if (spec === './adapters/st/preflight') {
      if (!epoch(postForcedStmts[i - 1]) || !epoch(postForcedStmts[i + 1]) || i >= read)
        issues.push('BOOT:epoch');
    } else {
      if (i <= gate || gate < 0) issues.push('BOOT:preflight-order');
      if (spec === './ui/shadowHost') {
        const fn = ts.findAncestor(node, ts.isArrowFunction);
        if (
          !fn ||
          !ts.isCallExpression(fn.parent) ||
          normalized(fn.parent.expression) !== 'createEntryService' ||
          fn.parent.arguments[1] !== fn ||
          !ts.isBlock(fn.body)
        ) {
          issues.push('BOOT:panel-lazy');
        } else {
          const inner = fn.body.statements;
          const p = inner.findIndex((s) => isDescendantOfAny(node, [s]));
          if (!epoch(inner[p - 1]) || !epoch(inner[p + 1])) issues.push('BOOT:epoch');
        }
      }
    }
  }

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
        issues.push(
          `index business import without prior isCurrent() check: ${biz.map((b) => b.spec).join(',')}`,
        );
      }
      break;
    }
    if (ts.isIfStatement(stmt) && /\bisCurrent\s*\(\)/.test(stmt.expression.getText(sf))) {
      sawGuardBeforeBiz = true;
    }
  }

  return issues;
}

function analyzeAst(
  code: string,
  fileName: string,
): {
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
        if (
          ts.isIdentifier(decl.name) &&
          decl.initializer &&
          subtreeContainsDynamicImport(decl.initializer)
        ) {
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

  // Only the two guarded, typed assignments are eligible. policy.ts checks receiver, owner and domination.
  const screened = filePath.endsWith('/src/engines/telemetry/fetchPipeline.ts')
    ? source.replace(/window\.fetch\s*=\s*pipe\.(?:base|wrapper)\s*;/g, '')
    : source;
  for (const rule of universalForbidden) {
    const m = screened.match(rule);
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
    /\b(setItem|removeItem|deleteDatabase)\s*\(/.test(
      filePath.endsWith('/engines/cleaner/storageCleaner.ts')
        ? source.replace(/localStorage\.(?:removeItem\(key\)|setItem\(key,\s*entry\.rawValue\))/g, '')
        : source,
    )
  ) {
    failures.push('cleaner write API');
  }

  return failures;
}

const hasBuiltDist = Boolean(distFiles['../dist/index.js']);

describe('10 源码 AST 门禁与构建图冷启动门禁', () => {
  it('10.1 全仓源码通过零越权、零提前加载业务块、词法作用域与形参遮蔽校验', () => {
    if (process.env['CI'])
      expect(hasBuiltDist, 'CI must build before running the architecture gate').toBe(true);
    expect(Object.keys(files)).toContain('../src/core/createController.ts');
    expect(Object.keys(files)).toContain('../src/index.ts');
    expect(Object.keys(files).length).toBeGreaterThanOrEqual(20);

    const entries = Object.entries(files);
    const policies = auditProgram(entries.map(([path, source]) => ({ path, source })));
    const failures: string[] = [];
    entries.forEach(([filePath, code], index) => {
      for (const issue of [...auditFile(filePath, code), ...policies[index]!])
        failures.push(filePath + ' ' + issue);
    });
    expect(failures).toEqual([]);
  }, 15000);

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
        uiBase + '\nfunction g(s: Storage){ const { setItem } = s; setItem.bind(s); } void g;',
      ),
    ).toEqual([expect.stringContaining('destructure:setItem')]);

    // 7. 外层同名 Map 被内层 Storage 形参遮蔽：内层 cache.clear() 仍必须命中 prop:clear（新漏检反例）
    expect(
      auditFile(
        '../src/ui/tabs/CleanerTab.tsx',
        uiBase +
          '\nfunction outerShadow(){ const cache = new Map<string, string>(); function reset(cache: Storage){ cache.clear(); } void cache; void reset; } void outerShadow;',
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

  // 缺产物时显式标为 skipped（不静默标绿）；构建后全量验证静态 2 JS + ?qz_safe=1 ≤4 JS
  it.skipIf(!hasBuiltDist)(
    '10.3 生产构建产物冷启动图断言：dist/index.js 静态闭包 2 文件、?qz_safe=1 闭包 ≤4 JS 且 gzip <5120 B、零业务/Preact，持久直通独立检查',
    () => {
      const audit = JSON.parse(readFileSync(manifestPath, 'utf8')) as Record<string, Attribution>;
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
          if (
            (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) &&
            n.moduleSpecifier &&
            ts.isStringLiteral(n.moduleSpecifier)
          ) {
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
      // These four owners are frozen. Any merge requires re-signing the attribution in budget.ts.
      expect(safeFiles.length).toBe(4);
      for (const f of safeFiles) {
        expect(f).not.toMatch(/(?:shadowHost|viewport|mount|bootstrap1191|stHost|createController|preact)/i);
      }
      expect(Object.keys(audit).sort()).toEqual([...distMap.keys()].sort());
      const bytes = new Map<string, number>();
      for (const [name, code] of distMap) {
        // Use the exact on-disk bytes, not the possibly normalized ?raw text.
        const buffer = readFileSync('dist/' + name);
        expect(buffer.toString('utf8').replaceAll('\r\n', '\n')).toBe(code.replaceAll('\r\n', '\n'));
        expect(createHash('sha256').update(buffer).digest('hex'), name).toBe(audit[name]?.sha256);
        bytes.set(name, gzipSync(buffer).length);
      }
      const inventory = new Set<string>();
      const edges = ['index.js'];
      while (edges.length) {
        const file = edges.pop()!;
        if (inventory.has(file)) continue;
        inventory.add(file);
        const graph = parseJsImports(file);
        const evidence = audit[file]!;
        for (const [specs, targets] of [
          [graph.staticSpecs, evidence.imports],
          [graph.dynamicSpecs, evidence.dynamic],
        ] as const) {
          const resolved = specs.map((spec) => resolveRel(file, spec));
          expect(new Set(resolved), file).toEqual(new Set(targets));
          edges.push(...resolved);
        }
      }
      expect(inventory).toEqual(new Set(distMap.keys()));
      const url = assertBudget(safeFiles, audit, (f) => bytes.get(f)!);
      const probe = dynamicSpecs.find((s) => /preflight-/.test(s));
      expect(probe).toBeDefined();
      const persisted = new Set(safeFiles);
      const verifyGate = [resolveRel(indexChunkRel, probe!)];
      while (verifyGate.length) {
        const file = verifyGate.pop()!;
        if (persisted.has(file)) continue;
        persisted.add(file);
        const { staticSpecs, dynamicSpecs: eager } = parseJsImports(file);
        expect(eager, file).toEqual([]);
        for (const spec of staticSpecs) verifyGate.push(resolveRel(file, spec));
      }
      const cold = assertBudget([...persisted], audit, (f) => bytes.get(f)!, 'persisted');
      // Only preflight may import the host's own user.js. No shadow host / Preact before explicit open.
      const normal = new Set(persisted);
      const stack = dynamicSpecs
        .filter((x) => !/shadowHost-/.test(x))
        .map((x) => resolveRel(indexChunkRel, x));
      while (stack.length) {
        const file = stack.pop()!;
        if (normal.has(file)) continue;
        normal.add(file);
        for (const dep of audit[file]!.imports) stack.push(dep);
      }
      for (const file of normal) {
        for (const id of audit[file]!.modules) expect(id).not.toMatch(/preact|ui\/(?:shadowHost|App)\./i);
      }
      console.info(
        'M1a URL JS',
        safeFiles.map((f) => [f, bytes.get(f)]),
        'gzip',
        url,
        '持久安全/配置异常 JS',
        persisted.size,
        'gzip',
        cold,
      );
    },
  );
});

const appPath = '../src/ui/App.tsx';
const entryPath = '../src/index.ts';

describe('10.4 桌面封版的 31 条拒绝、3 个对照和 Storage / 代次控制', () => {
  it.each(legacy)('%s', (_name, kind, input, expected) => {
    const file = kind === 'entry' ? entryPath : appPath;
    const changed = mutate(files[file]!, input);
    expect(changed).not.toEqual(files[file]);
    const issues = auditFile(file, changed);
    if (expected.length === 0) expect(issues).toEqual([]);
    for (const rule of expected) expect(issues).toContainEqual(expect.stringContaining(rule));
  });
});

// 一组延续生产路径的独立内存模块，以规则编号断言，不依赖其他违规或编译错误。
const rootsPath = 'adapters/st/roots.ts';
const historyPath = 'adapters/st/historyBridge.ts';
const limitPath = 'adapters/st/truncationBridge.ts';
const leasePath = 'adapters/st/streamingBridge.ts';
const hubPath = 'kernel/domObserverHub.ts';
const wrongPath = 'modules/perf/wrong.ts';
const limit = `function setOnce(slider: HTMLInputElement, count: number) {
  if (!port.valid()) return false;
  slider.value = String(count);
  slider.dispatchEvent(new Event('input', {bubbles:true}));
}`;
const lease = `type ChatSingleton = {scrollTop:(n:number)=>unknown};
function installScrollLease(receiver: ChatSingleton, valid: () => boolean) {
  if (!valid()) return null;
  Object.defineProperty(receiver,'scrollTop',{value:wrapper,configurable:true});
}`;
const observe = `class Hub {
  watch(root: HTMLElement) {
    if (this.dead || root.id !== 'chat' || !root.isConnected || root.closest('#bg_tabs,template')) return;
    const observer = new MutationObserver(run);
    observer.observe(root, {childList:true,subtree:true});
    return () => observer.disconnect();
  }
}`;
const resolveRoot = `function chatRoot(doc:Document){
  const el = doc.querySelector('body > #sheld > #chat');
  return el?.isConnected && !el.closest('#bg_tabs,template') ? el : null;
}`;
const residual = `function adjust(root: HTMLElement, residual: number){
  if (!port.valid() || port.root()!==root || !current()) return;
  root.scrollTop += residual;
}`;

const watchRoots = `function watchRoots(doc:Document, onChange:()=>void) {
  const observer = new MutationObserver(onChange);
  for (const node of [doc.getElementById('bg_tabs'),chatRoot(doc)?.parentElement]) {
    if(!node || !node.isConnected || node.ownerDocument!==doc || node===doc.body || node===doc.documentElement) continue;
    observer.observe(node,{childList:true,subtree:node.id==='bg_tabs'});
  }
  return ()=>observer.disconnect();
}`;
const media = `function staticImage(image: HTMLImageElement, block: HTMLElement, valid: () => boolean) {
  return { commitRelease(stamp:unknown){
    if (!sameTarget(target,stamp) || !valid() || image.parentElement !== block) return false;
    image.removeAttribute('src');
  } };
}`;

const staticMedia = `async function prepare(valid:()=>boolean, url:URL) {
  const check = new Image();
  if (!valid()) return null;
  check.src = url.href;
}`;
const earlyExit = `async function exitAndReloadRequired(ctx:HostContext, current:()=>boolean){
  if (!current()) return false;
  return await ctx.saveSettingsDebounced();
}`;
const bodyWatch = `function watchRoots(doc:Document, onChange:()=>void){
  const observer=new MutationObserver(onChange);
  observer.observe(doc.body,{childList:true});
  return ()=>observer.disconnect();
}`;
const cases: readonly [string, string, string][] = [
  [
    'LIFETIME:listener',
    wrongPath,
    "const on=()=>{};window.addEventListener('load',on);/* window.removeEventListener('load',on); */",
  ],
  [
    'LIFETIME:listener',
    wrongPath,
    "const on=()=>{};window.addEventListener('load',on,true);window.removeEventListener('load',on,false);",
  ],
  [
    'LIFETIME:listener',
    wrongPath,
    "const a=new AbortController(),b=new AbortController();window.addEventListener('load',fn,{signal:a.signal}); b.abort()",
  ],
  ['LIFETIME:timer', wrongPath, 'const t=setTimeout(run,0); clearTimeout(other)'],
  ['LIFETIME:timer', wrongPath, 'const t=setTimeout(run,0); /* clearTimeout(t) */'],
  [
    'LIFETIME:actions',
    appPath,
    'let old:unknown; function show(controller:LightBoatController){old=controller.actions}',
  ],
  ['LIFETIME:actions', appPath, 'const old = useRef(controller.actions);'],
  [
    'MUTATION:history-owner',
    historyPath,
    residual.replace('root.scrollTop += residual', 'root.scrollTop += 5'),
  ],
  [
    'LIFETIME:limit-live',
    limitPath,
    limit.replace('!port.valid()', '!old.valid() || !port.valid() && false'),
  ],
  [
    'LIFETIME:lease-live',
    leasePath,
    lease
      .replace('valid: () => boolean', 'old: () => boolean')
      .replace('if (!valid())', 'const valid=()=>true; if (!valid())'),
  ],
  [
    'LIFETIME:root-watch',
    rootsPath,
    "function watchRoots(doc:Document) { const q=(node:Node)=>node instanceof Element && node.querySelector('#bg_tabs,#sheld,#chat') }",
  ],
  [
    'BOUNDARY:root-owner',
    rootsPath,
    "function watchRoots(doc:Document) { const q=(node:Node)=>doc.querySelector('#bg_tabs,#sheld,#chat'); return ()=>observer.disconnect(); }",
  ],
  [
    'BOUNDARY:root-file',
    wrongPath,
    "function watchRoots(doc:Document) { const q=(node:Node)=>node instanceof Element && node.querySelector('#bg_tabs,#sheld,#chat') }",
  ],
  ['OBSERVE:file', wrongPath, bodyWatch],
  ['OBSERVE:root-owner', rootsPath, bodyWatch.replace('doc.body', 'doc.documentElement')],
  ['OBSERVE:global', rootsPath, bodyWatch.replace('childList:true', 'childList:true,subtree:true')],
  ['OBSERVE:root-owner', rootsPath, bodyWatch.replace('childList:true', 'attributes:true')],
  ['LIFETIME:root-watch', rootsPath, bodyWatch.replace('observer.disconnect()', 'null')],
  ['MUTATION:media-file', wrongPath, staticMedia],
  [
    'MUTATION:media-owner',
    'adapters/st/cardBridge.ts',
    staticMedia.replace('new Image()', "document.querySelector('iframe')!"),
  ],
  ['LIFETIME:media-live', 'adapters/st/cardBridge.ts', staticMedia.replace('!valid()', 'true')],
  ['MUTATION:media-owner', wrongPath, 'function kill(frame:HTMLIFrameElement){frame.srcdoc="empty"}'],
  [
    'MUTATION:media-owner',
    wrongPath,
    "function kill(frame:HTMLIFrameElement){frame.setAttribute('srcdoc','empty')}",
  ],
  ['MUTATION:media-owner', wrongPath, 'function kill(root:HTMLElement){root.innerHTML=""}'],
  ['DATA/WRITES:settings', wrongPath, earlyExit],
  [
    'DATA/WRITES:settings-owner',
    'adapters/st/preflight.ts',
    earlyExit.replace('ctx:HostContext', 'ctx:Window'),
  ],
  ['LIFETIME:settings-live', 'adapters/st/preflight.ts', earlyExit.replace('!current()', '!old()')],
  ['DATA/WRITES:storage', 'engines/cleaner/storageCleaner.ts', 'localStorage.clear()'],
  [
    'DATA/WRITES:storage',
    'engines/cleaner/storageCleaner.ts',
    'function removeVerified(key:string){ localStorage.removeItem(key) }',
  ],
  [
    'DATA/WRITES:storage',
    'engines/cleaner/storageCleaner.ts',
    'function restoreVerified(s:Storage){s.setItem("a","b")}',
  ],
  [
    'DATA/WRITES:storage',
    'engines/cleaner/storageCleaner.ts',
    'function restoreVerified(){const write=localStorage.setItem.bind(localStorage)}',
  ],
  ['DATA/WRITES:storage', 'engines/cleaner/storageCleaner.ts', 'indexedDB.deleteDatabase("x")'],
  ['DATA/WRITES:storage', 'engines/cleaner/safeVault.ts', 'function run(){indexedDB.open("other",1)}'],
  ['DATA/WRITES:storage', 'engines/cleaner/safeVault.ts', 'localStorage.removeItem("x")'],
  ['DATA/WRITES:storage', wrongPath, 'indexedDB.open("st_lightboat_safevault",1)'],
  ['DATA/WRITES:db', 'engines/cleaner/safeVault.ts', 'function purge(store:IDBObjectStore){store.clear()}'],
  [
    'DATA/WRITES:db',
    'engines/cleaner/storageCleaner.ts',
    'function sampleDatabase(db:IDBDatabase){db.transaction(names,"readwrite")}',
  ],
  ['DATA/WRITES:db', wrongPath, 'function write(s:IDBObjectStore){s.put({})}'],
  [
    'DATA/WRITES:bucket',
    'engines/cleaner/storageCleaner.ts',
    'function deleteMeasuredBucket(name:string){caches.delete(name)}',
  ],
  [
    'DATA/WRITES:bucket',
    'engines/cleaner/storageCleaner.ts',
    'function deleteMeasuredBucket(b:CacheStorage){b.delete("x")}',
  ],
  ['DATA/WRITES:bucket', wrongPath, 'caches.delete("cache")'],
  [
    'DATA/WRITES:dispatch',
    'adapters/stHost.ts',
    'function dispatch(){const exec=ctx.executeSlashCommandsWithOptions; exec.call(ctx,raw)}',
  ],
  [
    'DATA/WRITES:dispatch',
    'adapters/stHost.ts',
    'function nope(){const run=ctx.executeSlashCommandsWithOptions.bind(ctx);run(raw)}',
  ],
  [
    'DATA/WRITES:db',
    'engines/cleaner/safeVault.ts',
    'function purge(store:IDBObjectStore){store.delete(e.id)}',
  ],
  ['DATA/WRITES:db', 'engines/cleaner/safeVault.ts', 'function append(store:IDBObjectStore){store.add(e)}'],
  ['DATA/WRITES:unhide', wrongPath, "const cmd='/un'+'hide 1-3'"],
  ['DATA/WRITES:unhide', wrongPath, 'run(`/unhide ${start}-${end}`)'],
  ['DATA/WRITES:unhide', wrongPath, 'run("/unhide 1-3")'],
  [
    'DATA/WRITES:dispatch',
    'adapters/stHost.ts',
    'function dispatch(){const exec=ctx.executeSlashCommandsWithOptions; exec(raw)}',
  ],
  ['DATA/WRITES:storage', wrongPath, "const v=localStorage.getItem('field');"],
  ['MUTATION:network', wrongPath, 'const call = fetch.bind(window);'],
  [
    'MUTATION:network',
    'engines/telemetry/fetchPipeline.ts',
    'interface Pipeline{base:()=>void;wrapper:()=>void;clients:Set<unknown>} function release(pipe:Pipeline){if(pipe.clients.size)return; window.fetch=pipe.base}',
  ],
  [
    'TELEMETRY:metadata',
    'engines/telemetry/fetchPipeline.ts',
    'function read(r:Response,k:string){return r[k as keyof Response]}',
  ],
  [
    'TELEMETRY:metadata',
    'engines/telemetry/fetchPipeline.ts',
    "function read(r:Response){const hidden='coo'+'kie';return hidden}",
  ],
  [
    'TELEMETRY:execute',
    'engines/telemetry/promptTelemetry.ts',
    'function pretend(){const id=setTimeout(write,800);clearTimeout(id)}',
  ],
  [
    'BOUNDARY:host',
    'engines/typography/safeLayers.ts',
    'function glyphEvidence(host:HostContext){return host.getContext()}',
  ],
  ['MUTATION:network', 'ui/fake.ts', "const send = window['fetch']"],
  ['MUTATION:network', 'engines/telemetry/fetchPipeline.ts', 'const send=window.fetch'],
  [
    'MUTATION:network',
    'engines/telemetry/fetchPipeline.ts',
    'function installTraffic(window: Window){const current=window.fetch}',
  ],
  ['MUTATION:network', 'engines/telemetry/fetchPipeline.ts', 'function release(){window.fetch=pipe.base}'],
  ['MUTATION:network', 'engines/telemetry/fetchPipeline.ts', 'function installTraffic(){window.fetch=other}'],
  [
    'BOUNDARY:dynamic-key',
    'engines/telemetry/fetchPipeline.ts',
    "function installTraffic(){Object.defineProperty(window,Symbol.for('wrong'),{value:pipe})}",
  ],
  [
    'TELEMETRY:metadata',
    'engines/telemetry/fetchPipeline.ts',
    "function sample(r: Response){r.headers.get('Authorization')}",
  ],
  [
    'TELEMETRY:metadata',
    'engines/telemetry/fetchPipeline.ts',
    'function sample(r: Response){return r.clone().text()}',
  ],
  [
    'TELEMETRY:metadata',
    'engines/telemetry/fetchPipeline.ts',
    "function sample(r: Request){return r.headers.get('content-type')}",
  ],
  [
    'TELEMETRY:execute',
    'engines/telemetry/promptTelemetry.ts',
    "function sample(host:HostContext){host.Generate('normal',{},true)}",
  ],
  ['TELEMETRY:execute', 'ui/fake.ts', 'host.substituteParams(text)'],
  ['LIFETIME:style', 'engines/typography/safeLayers.ts', "function rogue(){document.createElement('style')}"],
  [
    'OBSERVE:options',
    'ui/viewport.ts',
    'const doc=document; new MutationObserver(cb).observe(doc.body,{childList:true})',
  ],
  [
    'OBSERVE:options',
    'ui/viewport.ts',
    'const doc=document; new MutationObserver(cb).observe(doc.head,{attributes:true})',
  ],
  ['OBSERVE:owner', 'ui/viewport.ts', 'new MutationObserver(cb).observe(document,{childList:true})'],
  [
    'OBSERVE:owner',
    'ui/viewport.ts',
    "new MutationObserver(cb).observe(document.getElementById('custom-style')!,{childList:true,subtree:true})",
  ],
  [
    'OBSERVE:owner',
    'ui/viewport.ts',
    "function scopedElement(doc:Document,id:string){return doc.body} const doc=document; new MutationObserver(cb).observe(scopedElement(doc,'custom-style'),{childList:true,subtree:true})",
  ],
  [
    'BOOT:dynamic',
    'kernel/safeMode.ts',
    "export function eager() {return import('../modules/perf/effects')}",
  ],
  [
    'BOOT:dynamic',
    'kernel/safeMode.ts',
    "export function eager() {return import('../core/createController')}",
  ],
  [
    'BOOT:preload',
    'ui/safeEntry.ts',
    "const tag='pre'+'load'; const link=document.createElement('link'); link.rel=tag;",
  ],
  ['BOUNDARY:root-dynamic', wrongPath, 'function select(id:string){return document.querySelector(id)}'],
  ['BOUNDARY:root-file', wrongPath, "const q = document.querySelector; q('#chat')"],
  ['OBSERVE:file', wrongPath, watchRoots],
  ['OBSERVE:root-owner', rootsPath, watchRoots.replace('observe(node,', 'observe(doc.body,')],
  ['LIFETIME:root-watch', rootsPath, watchRoots.replace('!node.isConnected', 'false')],
  ['OBSERVE:root-owner', rootsPath, watchRoots.replace("node.id==='bg_tabs'", 'true')],
  ['BOOT:dynamic', 'ui/safeEntry.ts', "void import('./shadowHost')"],
  [
    'LIFETIME:lease-release',
    leasePath,
    lease.replace(
      'Object.defineProperty',
      "Reflect.deleteProperty(receiver,'scrollTop'); Object.defineProperty",
    ),
  ],
  ['MUTATION:lease-owner', leasePath, lease.replace('receiver: ChatSingleton', 'receiver: Window')],
  [
    'MUTATION:limit-owner',
    limitPath,
    limit.replace('slider: HTMLInputElement', 'slider: HTMLTextAreaElement'),
  ],
  [
    'LIFETIME:limit-live',
    limitPath,
    limit
      .replace('slider.value', 'await delayed(); slider.value')
      .replace('function setOnce', 'async function setOnce'),
  ],
  ['LIFETIME:lease-live', leasePath, lease.replace('if (!valid())', 'if (stale && !valid())')],
  ['BOUNDARY:root-file', wrongPath, "const selector='#chat'; document.querySelector(selector);"],
  ['BOUNDARY:root-file', wrongPath, "const alias=document.getElementById.bind(document);alias('chat');"],
  ['MUTATION:network', wrongPath, "const w = window; Reflect.get(w,'fe' + 'tch').call(w, '/');"],
  ['MUTATION:network', wrongPath, "const {Reflect:R} = globalThis; R['set'](window,'fetch',wrapper);"],
  ['MUTATION:network', wrongPath, "const call = fetch; call('/');"],
  ['DATA/WRITES:message', wrongPath, 'const {assign} = Object; assign(msg, {swipes: []});'],
  ['DATA/WRITES:message', wrongPath, 'const f = "is_system"; ({state: msg[f]} = row);'],
  ['DATA/WRITES:message', wrongPath, 'msg.swipes.push("replace");'],
  ['DATA/WRITES:message', wrongPath, 'chat[0].swipes[0] = "replace"'],
  ['DATA/WRITES:message', wrongPath, 'chat[0] = {mes:"replace"};'],
  ['DATA/WRITES:storage', wrongPath, 'function write(s: Storage) { s["x"] = "bad"; }'],
  ['BOUNDARY:dynamic-key', appPath, 'function getHost(o: Window, k: string) {return Reflect.get(o, k)}'],
  ['LIFETIME:style', wrongPath, 'const s=document.createElement("style"); document.head.append(s)'],
  ['BOOT:side-effect', 'kernel/nextPreferences.ts', "import '../modules/perf/effects';"],
  ['BOUNDARY:host', wrongPath, "import { defaultBindings } from '../../adapters/stHost'; defaultBindings();"],
  ['MUTATION:media-file', wrongPath, media],
  [
    'MUTATION:media-owner',
    'adapters/st/cardBridge.ts',
    media.replace('image: HTMLImageElement', 'image: HTMLIFrameElement'),
  ],
  ['LIFETIME:media-live', 'adapters/st/cardBridge.ts', media.replace('!valid()', 'false')],
  ['MUTATION:media-owner', 'adapters/st/cardBridge.ts', 'function bad(f: HTMLIFrameElement){f.remove()}'],
  ['BOUNDARY:root-file', wrongPath, resolveRoot],
  ['BOUNDARY:root-owner', rootsPath, resolveRoot.replace('doc.querySelector', 'foreign.querySelector')],
  ['LIFETIME:root-live', rootsPath, resolveRoot.replace('el?.isConnected', 'true')],
  ['MUTATION:limit-file', wrongPath, limit],
  ['MUTATION:limit-owner', limitPath, limit.replace('slider.value', 'other.value')],
  ['LIFETIME:limit-live', limitPath, limit.replace('!port.valid()', 'old.valid()')],
  ['MUTATION:lease-file', wrongPath, lease],
  ['MUTATION:lease-owner', leasePath, lease.replace("receiver,'scrollTop'", "document.body,'scrollTop'")],
  ['LIFETIME:lease-live', leasePath, lease.replace('!valid()', '!old()')],
  ['MUTATION:history-file', wrongPath, residual],
  ['MUTATION:history-owner', historyPath, residual.replace('root.scrollTop', 'other.scrollTop')],
  ['LIFETIME:history-live', historyPath, residual.replace('!port.valid()', 'old()')],
  ['OBSERVE:file', wrongPath, observe],
  ['OBSERVE:owner', hubPath, observe.replace('observe(root,', 'observe(document.body,')],
  ['LIFETIME:observer-live', hubPath, observe.replace('!root.isConnected', 'false')],
  [
    'OBSERVE:global',
    hubPath,
    'const {body}=document; const flags={subtree:true}; new MutationObserver(cb).observe(body,{childList:true,...flags})',
  ],
  [
    'OBSERVE:global',
    hubPath,
    'const doc = document; const opts={subtree:true}; new MutationObserver(cb).observe(doc.documentElement,opts)',
  ],
  [
    'OBSERVE:unknown',
    hubPath,
    'function unsafe(el:Node,opts:MutationObserverInit){new MutationObserver(cb).observe(el,opts)}',
  ],
  ['MUTATION:network', wrongPath, "const w=window; const k='fe'+'tch'; w[k]=replacement;"],
  ['MUTATION:network', wrongPath, "const {defineProperty: def}=Object; def(window,'fetch',{value:f});"],
  ['MUTATION:network', wrongPath, "Reflect.set.apply(Reflect, [globalThis, 'fetch', f]);"],
  ['MUTATION:network', wrongPath, "const {fetch:send}=window; void send('/path')"],
  ['MUTATION:shared', wrongPath, "const fn=jQuery['fn']; Object.assign(fn,{slideUp:noop});"],
  ['MUTATION:shared', wrongPath, "const p=Element['prototype']; Reflect.set(p,'scrollTop',wrapper);"],
  ['MUTATION:shared', wrongPath, 'hljs.highlightElement = run;'],
  ['DATA/WRITES:message', wrongPath, "const field='is_'+'system';msg[field] = false;"],
  ['DATA/WRITES:message', wrongPath, "Object.defineProperties(msg,{mes:{value:''}})"],
  ['DATA/WRITES:message', wrongPath, "Reflect.set(msg, 'swipes', [])"],
  ['DATA/WRITES:save', wrongPath, 'const {saveChat: run} = ctx; void run()'],
  ['DATA/WRITES:events', wrongPath, 'bus.emit(types.MESSAGE_RECEIVED,5);'],
  ['DATA/WRITES:events', wrongPath, "ctx['updateMessageBlock'](i,m);"],
  ['DATA/WRITES:storage', 'engines/cleaner/lsInspector.ts', "function f(s:Storage){s['clear']()}"],
  ['DATA/WRITES:host', wrongPath, 'const {executeSlashCommandsWithOptions: exec}=ctx; exec(cmd)'],
  ['BOUNDARY:host', wrongPath, 'const {SillyTavern:host} = window; host.getContext()'],
  ['BOUNDARY:host', wrongPath, "const j = window['$']; j._data(doc);"],
  ['BOUNDARY:dynamic-key', appPath, 'function f(k:string){return Reflect.get(window,k)}'],
  ['BOUNDARY:dynamic-key', appPath, 'function f(w:Window, k:string){return w[k as keyof Window]}'],
  ['BOUNDARY:import', wrongPath, "export {mountLightBoatEntries as mount} from '../../ui/mount'"],
  ['BOUNDARY:import', 'ui/view.ts', "import {StHost as H} from '../adapters/stHost'"],
  ['BOUNDARY:m1b', 'adapters/st/regexBridge.ts', 'export const all = true;'],
  ['BOOT:side-effect', 'ui/safeEntry.ts', "import '../core/createController';"],
  ['BOOT:dynamic', 'kernel/safeMode.ts', 'export async function inject(name:string){await import(name)}'],
  ['BOOT:preload', 'ui/safeEntry.ts', "const link=document.createElement('link'); link.rel='modulepreload'"],
  ['LIFETIME:listener', wrongPath, "function run(){window.addEventListener('keydown', () => capture())}"],
  ['LIFETIME:timer', wrongPath, 'function run(){setInterval(refresh,50)}'],
  ['LIFETIME:timer', wrongPath, 'function run(){setTimeout(refresh,50)}'],
  ['V3:profile-owner', wrongPath, "const k='st_lightboat_profile_v3'; bag[k]=mine"],
  [
    'V3:profile-owner',
    'adapters/stHost.ts',
    "function saveProfile(){Reflect.set(other,'st_lightboat_profile_v3',mine)}",
  ],
  [
    'V3:profile-owner',
    'adapters/stHost.ts',
    "function saveProfile(){const bag=ctx.extensionSettings;bag['st_lightboat_profile_v3']=value}",
  ],
  [
    'V3:profile-key',
    'adapters/stHost.ts',
    "class Host{ saveProfile(){const bag=ctx.extensionSettings;bag['st_lightboat']=mine}}",
  ],
  ['V3:profile-owner', 'ui/App.tsx', "const {set:put}=Reflect;put(bag,'st_lightboat_profile_v3',x)"],
  ['V3:avatar-file', wrongPath, "img.setAttribute('loading','lazy')"],
  [
    'V3:avatar-owner',
    'adapters/st/avatarTemplate.ts',
    "function acquire(image:HTMLDivElement){image.setAttribute('loading','lazy')}",
  ],
  [
    'V3:avatar-owner',
    'adapters/st/avatarTemplate.ts',
    "function acquire(image:HTMLImageElement){image.setAttribute('loading','eager')}",
  ],
  [
    'V3:avatar-live',
    'adapters/st/avatarTemplate.ts',
    "class AvatarTemplate{acquire(image:HTMLImageElement){image.setAttribute('loading','lazy')}}",
  ],
  [
    'V3:avatar-live',
    'adapters/st/avatarTemplate.ts',
    "class AvatarTemplate{withdraw(image:HTMLImageElement){image.removeAttribute('loading')}}",
  ],
  [
    'V3:avatar-owner',
    'adapters/st/avatarTemplate.ts',
    "const a=image.setAttribute.bind(image);a('loading','lazy')",
  ],
  [
    'V3:avatar-owner',
    'adapters/st/avatarTemplate.ts',
    "const {setAttribute:borrow}=img;borrow('loading','lazy')",
  ],
  ['V3:avatar-owner', 'adapters/st/avatarTemplate.ts', "Reflect.set(img,'loading','lazy')"],
  ['V3:avatar-owner', 'adapters/st/avatarTemplate.ts', "img['loading']='lazy'"],
  [
    'V3:avatar-owner',
    'adapters/st/avatarTemplate.ts',
    "const write=img.setAttribute;write.call(img,'loading','lazy')",
  ],
  ['V3:avatar-owner', 'adapters/st/avatarTemplate.ts', "img.setAttributeNS(null,'loading','lazy')"],
  [
    'BOUNDARY:root-file',
    'adapters/st/avatarTemplate.ts',
    "document.querySelector('#character_template img')",
  ],
  ['BOUNDARY:root-file', 'ui/App.tsx', "document.getElementById('rm_print_characters_block')"],
  ['V3:readonly', 'adapters/st/coexistence.ts', "data(doc.defaultView,'privateData')"],
  ['V3:readonly', 'adapters/st/coexistence.ts', "const f=data(view,'__cocktailPanelLoaded'); f.call(null)"],
  ['V3:readonly', 'adapters/st/coexistence.ts', "const v=data(view,'__cocktailPanelLoaded'); v.enabled=true"],
  ['V3:readonly', 'adapters/st/overviewProbe.ts', "value(window,'fetch')"],
  ['V3:ui', 'ui/App.tsx', "Reflect.get(globalThis, 'nytwState')"],
  ['V3:ui', 'ui/App.tsx', "const root=window['st-chat-render-optimizer']"],
  [
    'V3:profile-live',
    'adapters/stHost.ts',
    "class StHost {saveProfile(){const profileKey='st_lightboat_profile_v3',bag=ctx.extensionSettings;bag[profileKey]=mine;}}",
  ],
  [
    'V3:observe',
    'adapters/st/peerObservers.ts',
    'function watchAvatarNodes(doc:Document){const observer=new MutationObserver(cb);observer.observe(doc.body,{childList:true});return ()=>observer.disconnect()}',
  ],
  [
    'V3:observe',
    'adapters/st/peerObservers.ts',
    'function watchPeerHead(doc:Document){const observer=new MutationObserver(cb);observer.observe(doc.head,{subtree:true,attributes:true})}',
  ],
  ['V3:ui', 'ui/App.tsx', 'const {HideHelper_interceptGeneration:x}=window;'],
  ['V3:ui', 'ui/App.tsx', "const k='__stChatRenderOptimizerLoaded';Reflect.get(window,k)"],
  [
    'V3:ui',
    'ui/App.tsx',
    "Object.getOwnPropertyDescriptor(globalThis,'__cocktailPlusFetchObserverInstalled')",
  ],
  ['V3:ui', 'ui/App.tsx', 'ctx.extensionSettings.hide'],
  ['V3:ui', 'ui/App.tsx', "ctx['st_lightboat_profile_v3']"],
  ['V3:readonly', 'adapters/st/overviewProbe.ts', 'const {getSortedEntries:unsafe}=context;unsafe()'],
  ['V3:readonly', 'engines/diagnostics/overview.ts', "ctx['Generate']('normal')"],
  ['V3:readonly', 'adapters/st/coexistence.ts', "document.querySelector('iframe')?.contentWindow"],
  ['V3:readonly', 'adapters/st/coexistence.ts', "data(window,'fetch')"],
  ['V3:readonly', 'adapters/st/coexistence.ts', "data(window,'HideHelper_interceptGeneration')()"],
  ['V3:readonly', 'adapters/st/overviewProbe.ts', 'indexedDB.databases()'],
  ['V3:readonly', 'adapters/st/overviewProbe.ts', 'window.localStorage.length'],
  ['V3:readonly', 'adapters/st/overviewProbe.ts', 'Object.assign(ctx.extensionSettings,{ bad:true })'],
  ['MUTATION:network', 'adapters/st/coexistence.ts', 'const {fetch:f}=window'],
  ['MUTATION:shared', 'adapters/st/avatarTemplate.ts', 'const proto=$.fn;proto.append=lazy'],
  [
    'BOUNDARY:chat',
    'ui/App.tsx',
    'interface OverviewState { messages: unknown[] } function read(o: OverviewState) { return o.messages; }',
  ],
];

describe('10.5 新能力只授予指定文件、指定接收者和当前生命周期', () => {
  const findings = auditProgram(
    cases.map(([, file, source]) => ({
      path: file.startsWith('..') ? file : '../src/' + file,
      source,
    })),
    true,
  );
  it.each(cases.map(([rule, path], index) => [rule, path, findings[index]!] as const))(
    '%s / %s / %#',
    (rule, _path, issues) => {
      expect(issues.map((issue) => issue.split(' @')[0])).toContain(rule);
    },
  );
});

describe('10.6 冷闭包反例，伪装分块、gzip 边界与额外静态边', () => {
  const trusted = ['index.js', 'chunks/index-a.js', 'chunks/safeEntry-b.js', 'chunks/roots-c.js'];
  const proof = (module: string): Attribution => ({
    modules: [module],
    sha256: createHash('sha256').update('').digest('hex'),
    imports: [],
    dynamic: [],
  });
  const sample = {
    'index.js': proof('src/index.ts'),
    'chunks/index-a.js': proof('src/kernel/safeMode.ts'),
    'chunks/safeEntry-b.js': proof('src/ui/safeEntry.ts'),
    'chunks/roots-c.js': proof('src/adapters/st/roots.ts'),
  };
  it('只收唯一分块字节，不允许边界等于 5120 B 或新增第五块', () => {
    const missing = { ...sample, 'index.js': { ...sample['index.js'], imports: ['extra.js'] } };
    expect(() => assertBudget(trusted, missing, () => 1)).toThrow('BUDGET:edge');
    expect(assertBudget([...trusted, ...trusted], sample, () => 100)).toBe(400);
    expect(() => assertBudget(trusted, sample, () => 1280)).toThrow('BUDGET:gzip');
    expect(() => assertBudget([...trusted, 'shared.js'], sample, () => 1)).toThrow('BUDGET:count');
  });
  it('共享块偷偷合入 Preact、业务或预取，即使 4 个 JS 也失败', () => {
    for (const module of [
      'node_modules/preact/dist/preact.module.js',
      'src/core/createController.ts',
      '\0vite/preload-helper.js',
    ]) {
      const forged = { ...sample, 'chunks/roots-c.js': proof(module) };
      expect(() => assertBudget(trusted, forged, () => 1)).toThrow('BUDGET:module');
    }
  });
});

describe('10.7 热启动授权不可混入异常或延迟路径', () => {
  it.each([
    ['正向强制早退被取反', 'if (forced(search) ||', 'if (!forced(search) ||', 'BOOT:forced-condition'],
    ['开发态绕过持久安全', 'if (gate.kind !==', 'if (gate.kind ===', 'BOOT:preflight'],
    [
      '门前预载 mount',
      'const gate = await',
      "void import('./ui/mount'); const gate = await",
      'BOOT:preflight-order',
    ],
    [
      '正常态预载面板',
      'const panel = createEntryService',
      "void import('./ui/shadowHost'); const panel = createEntryService",
      'BOOT:panel-lazy',
    ],
    [
      '假代次守卫',
      'if (!isCurrent()) return fullTeardown;',
      'if (isCurrent()) return fullTeardown;',
      'BOOT:epoch',
    ],
    [
      '异常路径错误调用业务',
      'const unmountCard = mountColdSafeRecoveryCard(recovery, doc);',
      'void bootLightBoat(load,search);\n        const unmountCard = mountColdSafeRecoveryCard(recovery, doc);',
      'BOOT:business-call',
    ],
  ])('%s', (_name, old, replacement, rule) => {
    const raw = files[entryPath]!;
    const mutant = raw.replace(old, replacement);
    expect(mutant).not.toBe(raw);
    expect(auditFile(entryPath, mutant)).toContainEqual(expect.stringContaining(rule));
  });
});

describe('10.8 总览计数与聊天边界，历史 33 样本和新增编译对照', () => {
  const chat = 'BOUNDARY:chat';
  const dynamic = 'BOUNDARY:dynamic-key';
  const samples = [
    ['official', null, 'export function f(x:O){return x.mountedRows}'],
    ['alias', null, 'type Alias=O; export function f(x:Alias){return x.mountedRows}'],
    ['business', null, 'export function f(x:B){return x.overview.mountedRows}'],
    ['derived', null, "export function f(x:B['overview']){return x.mountedRows}"],
    ['nullable', null, 'export function f(x:O|null){return x?.mountedRows}'],
    ['destructure', null, 'export function f(x:O){const {mountedRows}=x;return mountedRows}'],
    ['other', null, 'export function f(x:{name:string}){return x.name}'],
    ['pick', chat, "export function f(x:Pick<O,'messages'>){return x.messages}"],
    ['intersection', chat, 'export function f(x:O & {kind:string}){return x.messages}'],
    ['structural', chat, 'type S={ [K in keyof O]: O[K] };export function f(x:S){return x.messages}'],
    ['same-name', chat, 'interface OverviewState {messages:string[]} export function f(x:OverviewState){return x.messages}'],
    ['same-alias', chat, 'type OverviewState={messages:string[]};export function f(x:OverviewState){return x.messages}'],
    ['ordinary', chat, 'export function f(x:{messages:string[]}){return x.messages}'],
    ['literal', chat, "export function f(x:{messages:string[]}){return x['messages']}"],
    ['ordinary-destructure', chat, 'export function f(x:{messages:string[]}){const {messages}=x;return messages}'],
    ['ordinary-reflect', chat, "export function f(x:object){return Reflect.get(x,'messages')}"],
    ['chat', chat, 'export function f(x:{chat:string[]}){return x.chat}'],
    ['cast', chat, 'export function f(x:unknown){return (x as O).messages}'],
    ['double-cast', chat, 'export function f(x:{messages:string[]}){return (x as unknown as O).messages}'],
    ['local-alias', chat, 'export function f(x:unknown){const o=x as O;return o.messages}'],
    ['cast-field', chat, 'export function f(x:unknown){return (x as B).overview.messages}'],
    ['cast-index', chat, "export function f(x:unknown){return (x as B['overview'])['messages']}"],
    ['cast-destructure', chat, 'export function f(x:unknown){const {messages}=x as O;return messages}'],
    ['cast-reflect', chat, "export function f(x:unknown){return Reflect.get(x as O,'messages')}"],
    ['cast-descriptor', chat, "export function f(x:unknown){return Object.getOwnPropertyDescriptor(x as O,'messages')?.value}"],
    ['predicate', chat, 'function isO(x:unknown):x is O{return !!x} export function f(x:unknown){if(isO(x))return x.messages;return null}'],
    ['annotation', chat, 'export function f(x:string){const o:O=JSON.parse(x);return o.messages}'],
    ['object-assign', chat, 'export function f(x:{messages:string[]},o:O){const a:O=Object.assign({},o,x);return a.messages}'],
    ['parameter', chat, 'export function f({messages}:{messages:string[]}){return messages}'],
    ['nested', chat, 'export function f(x:{bag:{messages:string[]}}){const {bag:{messages}}=x;return messages}'],
    ['dynamic', dynamic, 'export function f(x:Record<string,string[]>,k:string){return x[k]}'],
    ['reflect-dynamic', dynamic, 'export function f(x:object,k:string){return Reflect.get(x,k)}'],
    ['parameter-chat', chat, 'export function f({chat}:{chat:string[]}){return chat}'],
    // Additional positive and negative controls for computed and assignment patterns.
    ['safe-union', null, "export function f(x:O,k:'mountedRows'|'status'){return x[k]}"],
    ['safe-index', null, 'export function f(x:string[],index:number){return x[index]}'],
    ['safe-binding', null, 'export function f({name:messages}:{name:string}){return messages}'],
    ['safe-reflect', null, "export function f(x:O,k:'cards'|'css'){return Reflect.get(x,k)}"],
    ['unsafe-union', chat, "export function f(x:O,k:'messages'|'status'){return x[k]}"],
    ['nested-param', chat, 'export function f({bag:{messages:m}}:{bag:O}){return m}'],
    ['nested-assign', chat, 'export function f(x:{bag:O}){let m;({bag:{messages:m}}=x);return m}'],
    ['computed-assign', dynamic, 'export function f(x:Record<string,string>,k:string){let m;({[k]:m}=x);return m}'],
    ['computed-read', dynamic, 'export function f(x:Record<string,string>,k:string){const {[k]:m}=x;return m}'],
    ['reflect-alias', dynamic, 'export function f(x:object,k:string){const {get:g}=Reflect;return g(x,k)}'],
    ['reflect-apply', dynamic, 'export function f(x:object,k:string){return Reflect.get.apply(Reflect,[x,k])}'],
    ['reflect-cast', dynamic, "export function f(x:O,k:string){return x[k as 'status']}"],
    ['reflect-helper', dynamic, 'export function f(x:O,k:string){return Reflect.apply(Reflect.get,Reflect,[x,k])}'],
    ['reflect-spread', dynamic, 'export function f(args:[O,string]){return Reflect.get(...args)}'],
    ['reflect-index', null, 'export function f(x:string[],i:number){return Reflect.get(x,i)}'],
    ['reflect-direct', chat, "export function f(x:O){return Reflect.apply(Reflect.get,Reflect,[x,'messages'])}"],
  ] as const;
  // Preserve the historical attack surface in this virtual Program only. The
  // optional field keeps old TypeScript examples valid against the real symbol
  // without changing the shipped contract or making missing fields a "pass".
  const probes = samples.map(([name, , body]) => ({
    path: '../src/ui/tabs/Probe-' + name + '.ts',
    source:
      "import type { OverviewState as O, BusinessState as B } from '../../types/contract';\n" +
      body,
  }));
  const findings = auditProgram(
    [
      ...probes,
      {
        path: '../src/ui/tabs/Probe-legacy.ts',
        source: `import type {} from '../../engines/diagnostics/overview';
          declare module '../../engines/diagnostics/overview' {
            interface OverviewState { readonly messages?: OverviewState['mountedRows'] }
          }`,
      },
    ],
    false,
    true,
  );
  it.each(samples.map(([name, rule], i) => [name, rule, i] as const))('%s', (_name, rule, i) => {
    const probe = probes[i]!;
    expect(auditFile(probe.path, probe.source)).toEqual([]);
    expect(findings[i]!.map((entry) => entry.split(' @')[0])).toEqual(rule ? [rule] : []);
  });
});
