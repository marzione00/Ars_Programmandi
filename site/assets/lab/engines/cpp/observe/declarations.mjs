// Declarations of a C++ program to be followed: functions, records, enumerations.
import { followCompound, followVariable } from './statements.mjs';
import { begin, kids, written } from './tree.mjs';

const quoted = text => '"' + text.replace(/[\\"]/g, '\\$&') + '"';

// ---- Declarations
export function followDeclaration(walker, node) {
  const at = begin(node);
  if (!at?.path || !walker.texts.has(at.path) || node.isImplicit) return;
  const key = node.kind + at.path + ':' + at.offset + ':' + (node.name ?? '');
  if (walker.done.has(key)) return;
  walker.done.add(key);
  if (node.kind === 'FunctionTemplateDecl' || node.kind === 'ClassTemplateDecl') {
    // The first function or class is the one that was written; the others are made from it.
    const own = kids(node).find(item =>
      /^(?:Function|CXXMethod|CXXConstructor|CXXRecord|CXXConversion)Decl$/.test(item.kind),
    );
    const before = walker.template;
    walker.template = true;
    if (own) followDeclaration(walker, own);
    walker.template = before;
    return;
  }
  if (['NamespaceDecl', 'LinkageSpecDecl', 'ExportDecl'].includes(node.kind)) {
    const before = walker.space;
    if (node.kind === 'NamespaceDecl' && node.name) walker.space += node.name + '::';
    for (const item of kids(node)) followDeclaration(walker, item);
    walker.space = before;
    return;
  }
  if (node.kind === 'CXXRecordDecl') {
    followRecord(walker, node);
    return;
  }
  if (node.kind === 'EnumDecl') {
    followEnumeration(walker, node);
    return;
  }
  if (/^(?:Function|CXXMethod|CXXConstructor|CXXDestructor|CXXConversion)Decl$/.test(node.kind)) {
    followCallable(walker, node);
    return;
  }
  if (
    node.kind === 'VarDecl' &&
    !node.constexpr &&
    node.storageClass !== 'extern' &&
    node.name &&
    written(node) &&
    !node.parentDeclContextId
  )
    walker.globals.push(walker.space + node.name);
}
function followEnumeration(walker, node) {
  if (!node.name) return;
  let next = 0;
  walker.out.enums[node.name] = Object.fromEntries(
    kids(node)
      .filter(item => item.kind === 'EnumConstantDecl')
      .map(item => {
        const own = kids(item)[0]?.value;
        next = own === undefined ? next : Number(own);
        return [String(next++), item.name];
      }),
  );
}
// A class receives a function that names its own fields: it can see the private ones, and the class does not change.
function followRecord(walker, node) {
  if (!node.completeDefinition) return;
  walker.records.set(node.id, node.name);
  const { path } = begin(node);
  const end = walker.end(node) - 1;
  const key = path + ':' + end;
  if (
    !walker.out.whole.has(key) &&
    walker.texts.get(path)[end] === '}' &&
    node.name &&
    node.tagUsed !== 'union'
  ) {
    const fields = kids(node)
      .filter(item => item.kind === 'FieldDecl' && item.name)
      .map(item => `lab_o.${item.isBitfield ? 'bits' : 'field'}("${item.name}",${item.name});`);
    const bases = (node.bases ?? [])
      .filter(base => base.type?.qualType && !base.isVirtual)
      .map(base => `lab_o.base(static_cast<const ${base.type.qualType}&>(*this));`);
    const [line] = walker.place(path, end);
    walker.out.bodies.push({ key, path, from: line, to: line, size: 0, level: 1 });
    walker.edit(
      path,
      end,
      ` public: void lab_fields(::lab::Out& lab_o) const {(void)lab_o;${bases.join('')}${fields.join('')}} `,
      false,
    );
  }
  for (const item of kids(node))
    if (
      /^(?:CXXMethod|CXXConstructor|CXXDestructor|CXXConversion|CXXRecord|FunctionTemplate|ClassTemplate|Enum)Decl$/.test(
        item.kind,
      )
    ) {
      const before = walker.owner;
      walker.owner = node.name;
      followDeclaration(walker, item);
      walker.owner = before;
    }
}
export function followCallable(walker, node, title = null) {
  const body = kids(node).find(item => item.kind === 'CompoundStmt');
  if (
    !body ||
    node.constexpr ||
    node.immediate ||
    !written(body) ||
    kids(node).some(item => item.kind === 'CoroutineBodyStmt')
  )
    return;
  const { path, offset } = begin(body);
  const key = path + ':' + offset;
  const level = walker.out.whole.get(key) ?? 0;
  const name = title ?? node.name;
  if (level > 1) {
    walker.out.left.push(
      (node.name && walker.owner && title === null ? walker.owner + '::' : '') + name + '()',
    );
    return;
  }
  const before = walker.expressions;
  const to = walker.end(body);
  if (level) walker.expressions = false;
  walker.out.bodies.push({
    key,
    path,
    from: walker.place(path, offset)[0],
    to: walker.place(path, to)[0],
    size: to - offset,
    level,
  });
  followBody(walker, node, title, body);
  walker.expressions = before;
}
function followBody(walker, node, title, body) {
  const { path, offset } = begin(body);
  const params = kids(node).filter(
    item => item.kind === 'ParmVarDecl' && item.name && !/\.\.\.$/.test(item.type?.qualType ?? ''),
  );
  const method = /^CXX(?:Method|Constructor|Destructor|Conversion)Decl$/.test(node.kind) && title === null;
  const owner = walker.records.get(node.parentDeclContextId) ?? walker.owner;
  const name = title ?? (method && owner ? owner + '::' : '') + node.name;
  const made = walker.statement(node, 'FunctionDecl', [], null, offset);
  const before = { jumps: walker.jumps, local: walker.local };
  walker.jumps = contains(body, 'GotoStmt');
  walker.local = null;
  const own = method && node.storageClass !== 'static' ? '::lab::This lab_this(*this);' : '';
  const isMain = node.name === 'main' && title === null && !method;
  walker.edit(
    path,
    offset + 1,
    `::lab::Call lab_call(${made},${quoted(`${name}(${params.map(item => item.name).join(', ')})`)});${isMain ? 'lab_call.first=true;/*globals*/' : ''}${own}${params.map(item => followVariable(walker, item)).join('')}`,
    true,
  );
  if (isMain) {
    walker.main = walker.out.edits.get(path).at(-1);
    walker.out.main = made;
  }
  followCompound(walker, body);
  walker.edit(path, walker.end(body) - 1, '::lab::ends();', true);
  Object.assign(walker, before);
}
function contains(node, kind) {
  return node?.kind === kind || kids(node).some(item => contains(item, kind));
}
