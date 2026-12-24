// The text of a file while it is prepared, and what is known at a point of it. writer: {program, path, text, starts of
// the lines, edits [offset, side, order, code], waiting}. ctx: {method, owner, scope, now, constants, expressions}.

export const T = 'labtrace.LabTrace.';
export const LITERAL = /Literal$|^null$|^TextBlock$/;

// The parts of a piece of the program; comments, which can be anywhere, are not parts.
export const children = node => {
  const out = [];
  for (let child = node.firstChild; child; child = child.nextSibling)
    if (!/Comment$/.test(child.name)) out.push(child);
  return out;
};
export const statementsOf = block => children(block).filter(({ name }) => !/^[{}]$/.test(name));
export function span(node) {
  return node ? [node.from, node.to] : [0, 0];
}
export function bodyOf(node) {
  return children(node).find(({ name }) => /Body$/.test(name));
}
export const at = (writer, offset) => {
  let low = 0;
  let high = writer.starts.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (writer.starts[middle] <= offset) low = middle;
    else high = middle - 1;
  }
  return [low + 1, [...writer.text.slice(writer.starts[low], offset)].length];
};
export const said = (writer, node) => writer.text.slice(node.from, node.to);
export const opens = (writer, offset, code) => {
  writer.edits.push([offset, 1, writer.order++, code]);
};
export const closes = (writer, offset, code) => {
  writer.edits.push([offset, 0, writer.order++, code]);
};
export const statement = (writer, from, to, kind, names = [], more = '') => {
  writer.program.statements.push([writer.path, ...at(writer, from), ...at(writer, to), kind, [names, more]]);
  writer.program.changes.push([]);
  writer.program.scopes.push([]);
  writer.program.inner.push(null);
  return writer.program.statements.length - 1;
};
export const context = (writer, method, owner, values = []) => ({
  method,
  owner,
  scope: [...values],
  now: -1,
  constants: new Set(),
  expressions: writer.program.expressions,
});
export const declare = (writer, ctx, name) => {
  const { names } = writer.program.methods[ctx.method];
  names.push(name);
  ctx.scope = [...ctx.scope, [name, names.length - 1]];
  return names.length - 1;
};
export const local = (ctx, name) => ctx.scope.findLast(([label]) => label === name)?.[1] ?? -1;
// The class that has a field with this name (a class can extend another one with its own name, java.awt.Point),
// and how the drawing calls a variable of a class.
const holder = (writer, ctx, name) => {
  for (let owner = ctx.owner; owner; owner = owner.outer) {
    const seen = new Set();
    for (
      let type = owner.name;
      writer.program.classes.has(type) && !seen.has(type);
      type = writer.program.classes.get(type).parent
    ) {
      if (writer.program.classes.get(type).fields.has(name)) return type;
      seen.add(type);
    }
  }
  return '';
};
export const field = (writer, ctx, name) => holder(writer, ctx, name) !== '';
export const shared = (writer, ctx, name) => {
  const type = local(ctx, name) < 0 ? holder(writer, ctx, name) : '';
  return type && type !== writer.program.main && writer.program.classes.get(type).common.has(name)
    ? type + '.' + name
    : name;
};
export const node = (writer, ctx, from, to, kind, detail = []) =>
  writer.program.nodes.push([ctx.now, ...at(writer, from), ...at(writer, to), kind, detail]) - 1;
// A name whose value the compiler knows: in some places Java wants exactly that, and not a function.
export const fixed = (writer, ctx, name) =>
  local(ctx, name) >= 0
    ? ctx.constants.has(name)
    : (writer.program.classes.get(holder(writer, ctx, name))?.constants.has(name) ?? false);
// A statement begins here. first: where the call goes, before the label of a loop.
export const begins = (
  writer,
  ctx,
  item,
  kind,
  names,
  more,
  { first = item.from, to = item.to, call = 's' } = {},
) => {
  ctx.now = statement(writer, item.from, writer.text[to - 1] === ';' ? to - 1 : to, kind, names, more);
  writer.program.scopes[ctx.now] = ctx.scope.map(([, index]) => index);
  if (call) opens(writer, first, `${T}${call}(${ctx.now});`);
  return ctx.now;
};
