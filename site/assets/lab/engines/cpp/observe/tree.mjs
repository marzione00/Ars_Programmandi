// The tree that clang gives of a C++ file: positions, kinds and types of its parts.

const SCALAR =
  /^(?:(?:const|volatile|signed|unsigned|short|long|int|char|bool|float|double|wchar_t|char8_t|char16_t|char32_t|__int128) ?)+$/;

// Each position names its file only when it changes, in the order in which the tree was written.
export function locate(tree, entry) {
  let file = entry;
  const visit = node => {
    if (Array.isArray(node)) {
      for (const item of node) visit(item);
      return;
    }
    if (!node || typeof node !== 'object') return;
    if (node.offset !== undefined && node.tokLen !== undefined) {
      if (node.file !== undefined) file = node.file.replace(/^\.\//, '');
      node.path = file;
      return;
    }
    for (const [key, value] of Object.entries(node))
      if (key !== 'includedFrom' && value && typeof value === 'object') visit(value);
  };
  visit(tree);
}
export const macro = node => Boolean(node?.range?.begin?.expansionLoc || node?.range?.end?.expansionLoc);
// Where a part begins and ends. What a macro produces has the place where the macro is used.
export const begin = node => {
  const at = node?.range?.begin;
  return at?.expansionLoc ?? at;
};
export const close = node => {
  const at = node?.range?.end;
  return at?.expansionLoc ?? at;
};
export const written = node =>
  node?.range?.begin?.offset !== undefined &&
  node.range.end?.offset !== undefined &&
  node.range.begin.path === node.range.end.path;
export const kids = node => (node?.inner ?? []).filter(item => item?.kind);
const typeOf = node =>
  (node?.type?.desugaredQualType ?? node?.type?.qualType ?? '').replace(/^(?:const|volatile) /, '');
export const inside = node => {
  while (
    node &&
    [
      'ImplicitCastExpr',
      'ParenExpr',
      'ExprWithCleanups',
      'MaterializeTemporaryExpr',
      'CXXBindTemporaryExpr',
      'FullExpr',
    ].includes(node.kind)
  )
    node = kids(node)[0];
  return node;
};
export function startOf(node) {
  return begin(node).offset;
}
// ---- Expressions
export function isScalar(walker, node) {
  const type = typeOf(node);
  return (
    node.valueCategory === 'prvalue' &&
    (SCALAR.test(type) || /\*$/.test(type) || Object.hasOwn(walker.out.enums, type.replace(/^.*::/, '')))
  );
}
export function isScalarName(walker, node) {
  const type = typeOf(node);
  return SCALAR.test(type) || /\*$/.test(type) || Object.hasOwn(walker.out.enums, type.replace(/^.*::/, ''));
}
// The position of a call to operator-> ends with the arrow, before the name that follows.
export function isArrow(walker, node) {
  return walker.texts.get(begin(node).path).slice(0, walker.end(node)).endsWith('->');
}
export function isConversion(node) {
  const member = kids(node)[0];
  return node.kind === 'CXXMemberCallExpr' && /^operator /.test(inside(member)?.name ?? '');
}
