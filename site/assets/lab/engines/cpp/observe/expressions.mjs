// Expressions of a C++ program to be followed: values computed, variables changed.
import { followCallable } from './declarations.mjs';
import { begin, inside, isArrow, isConversion, isScalar, isScalarName, kids, written } from './tree.mjs';

const COMPARE = new Set(['<', '>', '<=', '>=', '==', '!=', '<=>']);
// Parts whose text is not evaluated when the program runs, or belongs to another place.
const APART = new Set([
  'UnaryExprOrTypeTraitExpr',
  'CXXNoexceptExpr',
  'CXXTypeidExpr',
  'ConstantExpr',
  'CXXDefaultArgExpr',
  'CXXDefaultInitExpr',
  'RequiresExpr',
  'ConceptSpecializationExpr',
  'TypeTraitExpr',
  'SizeOfPackExpr',
  'SourceLocExpr',
  'OpaqueValueExpr',
]);
export function followSimple(walker, node, wrap) {
  const KINDS = {
    ReturnStmt: 'Return',
    BreakStmt: 'Break',
    ContinueStmt: 'Continue',
    GotoStmt: 'Goto',
    CXXThrowExpr: 'Raise',
    CXXDeleteExpr: 'Delete',
  };
  const top = inside(node);
  const kind = KINDS[node.kind] ?? KINDS[top?.kind];
  let names = [];
  const more = null;
  let name = kind ?? 'Expr';
  if (
    top?.kind === 'CompoundAssignOperator' ||
    (top?.kind === 'UnaryOperator' && /^(?:\+\+|--)$/.test(top.opcode))
  )
    name = 'AugAssign';
  else if (top?.kind === 'BinaryOperator' && top.opcode === '=') name = 'Assign';
  const target = ['AugAssign', 'Assign'].includes(name) ? inside(kids(top)[0]) : null;
  if (target?.kind === 'DeclRefExpr') names = [target.referencedDecl?.name].filter(Boolean);
  const made = walker.statement(node, name, names, more);
  wrap(`::lab::${name === 'Return' ? 'q' : 's'}(${made});`);
  if (node.kind === 'ReturnStmt') {
    const value = kids(node)[0];
    const own = inside(value);
    if (value && walker.expressions && !walker.template && written(value) && isScalar(walker, value)) {
      const { path, offset } = begin(value);
      walker.edit(path, offset, '::lab::r(', true);
      walker.edit(path, walker.end(value), ')', false);
      walker.depth++;
      walker.values([value], made);
      walker.depth--;
      return;
    }
    // An object that is returned by its name must keep it, or it would be copied.
    const direct = own?.kind === 'CXXConstructExpr' ? inside(kids(own)[0]) : own;
    if (direct?.kind === 'DeclRefExpr') {
      walker.out.statements[made][6][1] = direct.referencedDecl?.name ?? null;
      return;
    }
    walker.values(value ? [value] : [], made);
    return;
  }
  walker.values([node], made);
  if (target && target.kind !== 'DeclRefExpr') {
    const [base, key] =
      target.kind === 'MemberExpr'
        ? [inside(kids(target)[0]), target.name]
        : /Subscript|OperatorCall/.test(target.kind)
          ? [inside(kids(target).at(target.kind === 'ArraySubscriptExpr' ? 0 : 1)), kids(target).at(-1)]
          : [null, null];
    if (base)
      walker.out.changes[made] = [
        [walker.numbers.get(base) ?? -1, typeof key === 'string' ? key : walker.key(key)],
      ];
  }
}
export function followExpression(walker, node, statement) {
  if (!node?.kind || APART.has(node.kind)) return;
  if (node.kind === 'LambdaExpr') {
    const method = kids(kids(node).find(item => item.kind === 'CXXRecordDecl')).find(
      item => item.name === 'operator()' || item.kind === 'FunctionTemplateDecl',
    );
    const own =
      method?.kind === 'FunctionTemplateDecl'
        ? kids(method).find(item => item.kind === 'CXXMethodDecl')
        : method;
    if (own) {
      const before = walker.template;
      walker.template ||= method !== own;
      followCallable(walker, own, 'lambda');
      walker.template = before;
    }
    return;
  }
  if (node.kind === 'VarDecl') {
    if (!node.constexpr) walker.children(node, statement);
    return;
  }
  if (node.kind === 'DeclStmt') {
    for (const item of kids(node)) followExpression(walker, item, statement);
    return;
  }
  if (node.kind === 'CXXRecordDecl' || node.kind === 'CompoundStmt') return;
  const plain = !walker.template && written(node) && walker.texts.has(begin(node).path);
  if (node.kind === 'CXXRewrittenBinaryOperator') {
    if (plain && isScalar(walker, node)) walker.around(node, 'v', walker.node(node, statement, 'Compare'));
    return;
  }
  if (plain) {
    const own = node.kind === 'ImplicitCastExpr' && node.castKind === 'LValueToRValue' ? inside(node) : null;
    if (own) {
      walker.children(own, statement);
      const kids2 = kids(own);
      const base = inside(kids2[own.kind === 'CXXOperatorCallExpr' ? 1 : 0]);
      const [kind, detail] =
        own.kind === 'DeclRefExpr'
          ? ['Name', null]
          : own.kind === 'MemberExpr'
            ? ['Attribute', [walker.numbers.get(base) ?? -1, own.name]]
            : own.kind === 'ArraySubscriptExpr' || (own.kind === 'CXXOperatorCallExpr' && kids2.length === 3)
              ? ['Subscript', [walker.numbers.get(base) ?? -1, walker.key(kids2.at(-1))]]
              : own.kind === 'UnaryOperator' && own.opcode === '*'
                ? ['Deref', [walker.numbers.get(base) ?? -1]]
                : ['Value', null];
      if (
        own.referencedDecl?.kind === 'EnumConstantDecl' ||
        own.referencedDecl?.kind === 'NonTypeTemplateParmDecl'
      )
        return;
      const number = walker.node(own, statement, kind, detail);
      walker.numbers.set(own, number);
      walker.around(own, 'v', number);
      return;
    }
    if (node.kind === 'CXXNewExpr') {
      walker.children(node, statement);
      const number = walker.node(node, statement, 'New');
      walker.around(node, node.isArray ? 'made_array' : 'made', number);
      return;
    }
    const NAMES = {
      BinaryOperator: COMPARE.has(node.opcode)
        ? 'Compare'
        : /^(?:&&|\|\|)$/.test(node.opcode)
          ? 'BoolOp'
          : /^(?:,|[-+*/%&|^]=|<<=|>>=|=|\.\*|->\*)$/.test(node.opcode)
            ? null
            : 'BinOp',
      UnaryOperator: /^[-!~+&]$/.test(node.opcode) ? (node.opcode === '&' ? 'Address' : 'UnaryOp') : null,
      CallExpr: 'Call',
      CXXMemberCallExpr: 'Call',
      CXXOperatorCallExpr: 'Call',
      ConditionalOperator: 'IfExp',
      CStyleCastExpr: 'Cast',
      CXXStaticCastExpr: 'Cast',
      CXXFunctionalCastExpr: 'Cast',
    };
    const kind = NAMES[node.kind];
    if (
      kind &&
      isScalar(walker, node) &&
      !(kind === 'UnaryOp' && /Literal$/.test(inside(kids(node)[0])?.kind ?? '')) &&
      !isConversion(node) &&
      !isArrow(walker, node)
    ) {
      walker.children(node, statement);
      const number = walker.node(node, statement, kind);
      walker.numbers.set(node, number);
      walker.around(node, 'v', number);
      return;
    }
    // An object that is passed or asked to do something is read as well, without being copied.
    if (
      node.kind === 'DeclRefExpr' &&
      node.valueCategory === 'lvalue' &&
      /^(?:Var|ParmVar)Decl$/.test(node.referencedDecl?.kind ?? '') &&
      !/^(?:cin|cout|cerr|clog|endl)$/.test(node.referencedDecl.name) &&
      !isScalarName(walker, node) &&
      walker.object
    ) {
      const number = walker.node(node, statement, 'Name');
      walker.numbers.set(node, number);
      walker.around(node, 'l', number);
      return;
    }
  }
  // Where an object is copied or moved by its name, the name stays alone.
  const before = walker.object;
  walker.object =
    /^(?:CallExpr|CXXMemberCallExpr|CXXOperatorCallExpr|MemberExpr|ArraySubscriptExpr)$/.test(node.kind) ||
    (walker.object && ['ImplicitCastExpr', 'ParenExpr'].includes(node.kind));
  walker.children(node, statement);
  walker.object = before;
}
