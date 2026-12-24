// Statements of a C++ program to be followed: each one is told before it runs.
import { followDeclaration } from './declarations.mjs';
import { followSimple } from './expressions.mjs';
import { begin, isScalar, kids, macro, startOf, written } from './tree.mjs';

const LOOPS = new Set(['ForStmt', 'WhileStmt', 'DoStmt', 'CXXForRangeStmt']);
// A name of the program is watched by an object that lives as long as it does.
export function followVariable(walker, node) {
  return `::lab::Var lab_${node.name}_${walker.count}("${node.name}",${node.name},${/&$/.test(node.type?.qualType ?? '')});`;
}
// ---- Statements
export function followCompound(walker, node, inSwitch = false) {
  walker.depth++;
  for (const item of kids(node)) followStatement(walker, item, true, inSwitch);
  walker.depth--;
}
// block: the statement is one of a sequence between braces, where others can be added beside it.
function followStatement(walker, node, block, inSwitch = false) {
  const { kind } = node;
  if (!begin(node)?.path || !walker.texts.has(begin(node).path)) return;
  if (kind === 'CompoundStmt') {
    followCompound(walker, node);
    return;
  }
  if (kind === 'NullStmt') return;
  if (kind === 'CaseStmt' || kind === 'DefaultStmt') {
    const last = kids(node).at(-1);
    if (last && last.kind !== 'ConstantExpr') followStatement(walker, last, true, true);
    return;
  }
  if (kind === 'LabelStmt' || kind === 'AttributedStmt') {
    const last = kids(node).at(-1);
    if (last) followStatement(walker, last, true, inSwitch);
    return;
  }
  const { path, offset } = begin(node);
  walker.depth++;
  const wrap = (text, tail = '') => {
    walker.edit(path, offset, (block ? '' : '{') + text, true);
    if (!block || tail) walker.edit(path, walker.after(node), tail + (block ? '' : '}'), false);
  };
  if (kind === 'IfStmt') {
    followBranch(walker, node, wrap);
  } else if (LOOPS.has(kind)) {
    followLoop(walker, node, wrap);
  } else if (kind === 'SwitchStmt') {
    const list = kids(node);
    const body = list.at(-1);
    const made = walker.statement(node, 'Switch', [], null, begin(body).offset);
    wrap(`::lab::s(${made});`);
    walker.values(list.slice(0, -1), made);
    if (body.kind === 'CompoundStmt') followCompound(walker, body, true);
  } else if (kind === 'CXXTryStmt') {
    for (const item of kids(node))
      if (item.kind === 'CompoundStmt') followCompound(walker, item);
      else if (item.kind === 'CXXCatchStmt') followCaught(walker, item);
  } else if (kind === 'DeclStmt') {
    followNames(walker, node, wrap, inSwitch);
  } else {
    followSimple(walker, node, wrap);
  }
  walker.depth--;
}
function followBranch(walker, node, wrap) {
  const list = kids(node);
  const parts = node.hasElse ? list.slice(0, -2) : list.slice(0, -1);
  const then = node.hasElse ? list.at(-2) : list.at(-1);
  const test = parts.at(-1);
  const made = walker.statement(node, 'If', [], null, closesPart(walker, node, test));
  wrap(`::lab::s(${made});`);
  if (node.isConstexpr) {
    /* the condition is decided by the compiler */
  } else {
    walker.values(parts.slice(0, -1), made);
    followCondition(walker, test, made, node.hasVar);
  }
  followStatement(walker, then, false);
  if (node.hasElse) followStatement(walker, list.at(-1), false);
}
// The end of the header of a statement: after the parenthesis that follows its last part.
function closesPart(walker, node, part) {
  const path = begin(node).path;
  const text = walker.texts.get(path);
  const at = text.indexOf(')', part && begin(part) ? walker.end(part) : begin(node).offset);
  return at < 0 ? walker.end(node) : at + 1;
}
function followCondition(walker, test, made, declared = false) {
  if (declared || !test) return;
  if (walker.expressions && !walker.template && written(test) && !isScalar(walker, test)) {
    const { path, offset } = begin(test);
    const number = walker.node(test, made, 'Test');
    walker.edit(path, offset, `::lab::b(${number},`, true);
    walker.edit(path, walker.end(test), ')', false);
    walker.depth++;
    walker.values([test], made);
    walker.depth--;
  } else {
    walker.values([test], made);
  }
}
function followLoop(walker, node, wrap) {
  const { path, offset } = begin(node);
  const all = node.inner ?? [];
  const body = all.at(node.kind === 'DoStmt' ? 0 : -1);
  const header = node.kind === 'DoStmt' ? null : begin(body).offset;
  if (macro(node) || all.slice(0, -1).some(macro)) {
    const made = walker.statement(node, 'While', [], null, header);
    wrap(`::lab::s(${made});`);
    if (!macro(body)) followStatement(walker, body, false);
    return;
  }
  if (node.kind === 'ForStmt') {
    const [start, , test, step] = all;
    const declared =
      start?.kind === 'DeclStmt' ? kids(start).filter(item => item.kind === 'VarDecl' && item.name) : [];
    const made = walker.statement(
      node,
      'For',
      declared.map(item => item.name),
      null,
      header,
    );
    const text = walker.texts.get(path);
    const guard = `lab_scope_${walker.count}`;
    wrap(`{::lab::Scope ${guard};::lab::s(${made});`, '}');
    // The two semicolons of the header, found from the end of what comes before each of them.
    const open = text.indexOf('(', offset) + 1;
    const first = start?.kind ? walker.after(start) : text.indexOf(';', open) + 1;
    const second = test?.kind ? text.indexOf(';', walker.end(test)) : text.indexOf(';', first);
    const watch = declared
      .map(item => `${guard}.watch("${item.name}",${item.name},${/&$/.test(item.type?.qualType ?? '')}),`)
      .join('');
    if (test?.kind) {
      if (watch) walker.edit(path, first, watch, true);
      walker.values(start?.kind ? [start] : [], made);
      walker.depth++;
      followCondition(walker, test, made);
      walker.depth--;
    } else {
      walker.edit(path, first, `${watch}true`, true);
      walker.values(start?.kind ? [start] : [], made);
    }
    walker.edit(path, second + 1, `::lab::g(${made})${step?.kind ? ',' : ''}`, true);
    if (step?.kind) {
      walker.depth++;
      walker.values([step], made);
      walker.depth--;
    }
    followStatement(walker, body, false);
    return;
  }
  if (node.kind === 'CXXForRangeStmt') {
    const list = kids(node);
    const holder = list.slice(0, -1).findLast(item => item.kind === 'DeclStmt');
    const names = declaredNames(holder);
    const range = list.find(item => item.kind === 'DeclStmt' && kids(item)[0]?.name?.startsWith('__range'));
    const source = kids(kids(range)[0])[0];
    const made = walker.statement(
      node,
      'ForRange',
      names.map(({ name }) => name),
      null,
      header,
    );
    wrap(`::lab::s(${made});`);
    if (source && written(source)) walker.values([source], made);
    const enter = `::lab::g(${made});${names.map(item => followVariable(walker, item)).join('')}`;
    if (body.kind === 'CompoundStmt') {
      walker.edit(path, begin(body).offset + 1, enter, true);
      followCompound(walker, body);
    } else {
      walker.edit(path, begin(body).offset, '{' + enter, true);
      walker.edit(path, walker.after(body), '}', false);
      walker.depth++;
      followStatement(walker, body, true);
      walker.depth--;
    }
    return;
  }
  if (node.kind === 'WhileStmt') {
    const list = kids(node);
    const made = walker.statement(node, 'While', [], null, header);
    if (node.hasVar) {
      wrap(`::lab::s(${made});`);
      followStatement(walker, body, false);
      return;
    }
    const test = list[0];
    walker.edit(path, startOf(test), `::lab::s(${made}),`, true);
    walker.depth++;
    followCondition(walker, test, made);
    walker.depth--;
    followStatement(walker, body, false);
    return;
  }
  const test = kids(node).at(-1);
  followStatement(walker, body, false);
  const made = walker.statement(test, 'While', [], null);
  walker.edit(path, startOf(test), `::lab::s(${made}),`, true);
  walker.depth++;
  followCondition(walker, test, made);
  walker.depth--;
}
function declaredNames(node) {
  return kids(node).flatMap(item =>
    item.kind === 'DecompositionDecl'
      ? kids(item).filter(part => part.kind === 'BindingDecl' && part.name)
      : item.kind === 'VarDecl' && item.name
        ? [item]
        : [],
  );
}
function followNames(walker, node, wrap, inSwitch) {
  const records = kids(node).filter(item => item.kind === 'CXXRecordDecl' || item.kind === 'EnumDecl');
  for (const item of records) followDeclaration(walker, item);
  const names = declaredNames(node).filter(item => item.storageClass !== 'extern');
  const values = kids(node).filter(item => item.kind === 'VarDecl' || item.kind === 'DecompositionDecl');
  if (!values.length) return;
  const made = walker.statement(
    node,
    'Decl',
    names.map(({ name }) => name),
    names
      .filter(item => !item.init && item.kind === 'VarDecl')
      .map(({ name }) => name)
      .join(',') || null,
    walker.after(node),
  );
  // In a function with goto, or between the cases of a switch, a new object could not be jumped over.
  wrap(
    `::lab::s(${made});`,
    walker.jumps || inSwitch ? '' : names.map(item => followVariable(walker, item)).join(''),
  );
  for (const item of values) if (!item.constexpr) walker.values(kids(item), made);
}
function followCaught(walker, node) {
  const list = kids(node);
  const body = list.find(item => item.kind === 'CompoundStmt');
  const name = list.find(item => item.kind === 'VarDecl')?.name;
  if (!body) return;
  const { path, offset } = begin(body);
  const made = walker.statement(node, 'Except', name ? [name] : [], null, offset);
  walker.edit(
    path,
    offset + 1,
    `::lab::caught(${made}${name ? ',' + name : ''});${
      name
        ? followVariable(
            walker,
            list.find(item => item.kind === 'VarDecl'),
          )
        : ''
    }`,
    true,
  );
  followCompound(walker, body);
}
