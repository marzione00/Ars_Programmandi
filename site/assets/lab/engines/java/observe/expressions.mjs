// Expressions of a Java program to be followed: values computed, variables changed.
import { body, members } from './members.mjs';
import { cases, told } from './statements.mjs';
import {
  LITERAL,
  T,
  children,
  closes,
  field,
  fixed,
  local,
  opens,
  said,
  shared,
  statementsOf,
} from './text.mjs';

const BINARY = { ArithOp: 'BinOp', BitOp: 'BinOp', CompareOp: 'Compare', LogicOp: 'BoolOp' };
export const assigns = item =>
  item.name === 'AssignmentExpression' ||
  (!/^(?:LambdaExpression|SwitchExpression|ClassBody)$/.test(item.name) && children(item).some(assigns));
export const patterned = item =>
  /Pattern$/.test(item.name) ||
  (!/^(?:LambdaExpression|SwitchExpression|ClassBody)$/.test(item.name) && children(item).some(patterned));
// Whether an expression keeps its type when it becomes the argument of a function.
export const free = item =>
  !/^(?:LambdaExpression|MethodReference|SwitchExpression|ArrayInitializer|null)$/.test(item.name) &&
  (!/^(?:TernaryExpression|ParenthesizedExpression|CastExpression)$/.test(item.name) ||
    children(item).every(free));
export const constant = (writer, item, ctx) =>
  LITERAL.test(item.name) ||
  (item.name === 'Identifier' && fixed(writer, ctx, said(writer, item))) ||
  (/^(?:ParenthesizedExpression|UnaryExpression|BinaryExpression)$/.test(item.name) &&
    children(item).every(part => /^[()]$|Op$/.test(part.name) || constant(writer, part, ctx)));
export function assignment(writer, item, ctx, top = false) {
  const [target, , given] = children(item);
  const index = target.name === 'Identifier' ? local(ctx, said(writer, target)) : -1;
  const slot = index >= 0;
  if (slot) opens(writer, item.from, `${T}l(${index},`);
  if (target.name !== 'Identifier') part(writer, target, ctx, top);
  value(writer, given, ctx);
  if (slot) closes(writer, item.to, ')');
  return -1;
}
export function update(writer, item, ctx, top = false) {
  const target = children(item).find(({ name }) => name !== 'UpdateOp');
  const index = target.name === 'Identifier' ? local(ctx, said(writer, target)) : -1;
  if (index >= 0) {
    opens(writer, item.from, `${T}u(${index},`);
    closes(writer, item.to, `,${said(writer, target)})`);
  } else if (target.name !== 'Identifier') {
    part(writer, target, ctx, top);
  }
  return -1;
}
// The place that receives a value: what comes before the last step is read.
function part(writer, target, ctx, top) {
  const [base, ...rest] = children(target);
  if (target.name === 'ArrayAccess') {
    const holder = value(writer, base, ctx);
    const key = value(
      writer,
      rest.find(({ name }) => !/^[[\]]$/.test(name)),
      ctx,
    );
    if (top && holder >= 0) writer.program.changes[ctx.now] = [[holder, key]];
  } else if (target.name === 'FieldAccess') {
    const holder = base.name === 'this' ? -1 : value(writer, base, ctx);
    const key = said(writer, children(target).at(-1));
    if (top && holder >= 0) writer.program.changes[ctx.now] = [[holder, key]];
    else if (top && base.name === 'this' && local(ctx, key) < 0)
      writer.program.statements[ctx.now][6][0].push(key);
  }
}
export function value(writer, item, ctx, { wrap = true } = {}) {
  if (!item) return -1;
  if (
    writer.waiting &&
    item.from === writer.waiting.from &&
    item.to === writer.waiting.to &&
    item.name === writer.waiting.name
  ) {
    const { code } = writer.waiting;
    writer.waiting = null;
    opens(writer, item.from, code);
    const number = value(writer, item, ctx, { wrap });
    closes(writer, item.to, '))');
    return number;
  }
  const parts = children(item);
  switch (item.name) {
    case 'Identifier': {
      const name = said(writer, item);
      const known =
        !fixed(writer, ctx, name) &&
        (local(ctx, name) >= 0 || ctx.scope.some(([label]) => label === name) || field(writer, ctx, name));
      return known && wrap
        ? told(writer, item, ctx, 'Name', () =>
            shared(writer, ctx, name) === name ? [] : [shared(writer, ctx, name)],
          )
        : -1;
    }
    case 'ParenthesizedExpression':
      return value(
        writer,
        parts.find(({ name }) => !/^[()]$/.test(name)),
        ctx,
        { wrap },
      );
    case 'BinaryExpression': {
      const [left, operation, right] = parts;
      const kind = BINARY[operation.name] ?? 'BinOp';
      const chain =
        item.parent.name === 'BinaryExpression' &&
        BINARY[children(item.parent)[1].name] === 'BinOp' &&
        kind === 'BinOp';
      const make = () => {
        value(writer, left, ctx);
        value(writer, right, ctx);
        return [];
      };
      if (
        !wrap ||
        chain ||
        constant(writer, item, ctx) ||
        patterned(item) ||
        (kind === 'BoolOp' && assigns(item))
      ) {
        make();
        return -1;
      }
      return told(writer, item, ctx, kind, make);
    }
    case 'UnaryExpression': {
      if (constant(writer, item, ctx)) return -1;
      const make = () => {
        value(writer, parts[1], ctx);
        return [];
      };
      if (!wrap || patterned(item) || assigns(item)) {
        make();
        return -1;
      }
      return told(writer, item, ctx, 'UnaryOp', make);
    }
    case 'UpdateExpression':
      return update(writer, item, ctx);
    case 'AssignmentExpression':
      return assignment(writer, item, ctx);
    case 'InstanceofExpression':
      if (patterned(item) || !wrap) {
        value(writer, parts[0], ctx);
        return -1;
      }
      return told(writer, item, ctx, 'Compare', () => {
        value(writer, parts[0], ctx);
        return [];
      });
    case 'TernaryExpression': {
      const make = () => {
        parts
          .filter(({ name }) => !/^[?:]$|Op$/.test(name))
          .forEach((one, i) => value(writer, one, ctx, { wrap: !i }));
        return [];
      };
      if (!wrap || !free(item) || patterned(item) || assigns(item)) {
        make();
        return -1;
      }
      return told(writer, item, ctx, 'IfExp', make);
    }
    case 'CastExpression': {
      const given = parts.at(-1);
      if (!wrap || !free(given) || constant(writer, given, ctx)) {
        value(writer, given, ctx);
        return -1;
      }
      return told(writer, item, ctx, 'Cast', () => {
        value(writer, given, ctx);
        return [];
      });
    }
    case 'MethodInvocation': {
      const make = () => {
        const base = parts[0];
        if (!/^(?:MethodName|this|super)$/.test(base.name))
          value(writer, base, ctx, {
            wrap: base.name !== 'MethodInvocation' && base.name !== 'ObjectCreationExpression',
          });
        for (const one of statementsOf(item.getChild('ArgumentList')))
          if (!/^[(),]$/.test(one.name)) value(writer, one, ctx);
        return [];
      };
      if (!wrap) {
        make();
        return -1;
      }
      return told(writer, item, ctx, 'Call', make);
    }
    case 'FieldAccess': {
      const [base] = parts;
      const name = said(writer, children(item).at(-1));
      if (base.name === 'super') return -1;
      if (base.name === 'this') return wrap ? told(writer, item, ctx, 'Attribute', () => [-1, name]) : -1;
      const own =
        !/^(?:Identifier|FieldAccess|ScopedTypeName|TypeName)$/.test(base.name) ||
        readable(writer, base, ctx);
      if (!own) return -1;
      if (!wrap) {
        value(writer, base, ctx);
        return -1;
      }
      return told(writer, item, ctx, 'Attribute', () => [value(writer, base, ctx), name]);
    }
    case 'ArrayAccess': {
      const key = parts.find(({ name }, i) => i > 1 && !/^[[\]]$/.test(name));
      const make = () => [value(writer, parts[0], ctx), value(writer, key, ctx)];
      if (!wrap) {
        make();
        return -1;
      }
      return told(writer, item, ctx, 'Subscript', make);
    }
    case 'ObjectCreationExpression': {
      const make = () => {
        for (const one of children(item.getChild('ArgumentList') ?? item))
          if (
            !/^[(),]$/.test(one.name) &&
            one.name !== 'ClassBody' &&
            one.name !== 'new' &&
            !/Type|Name$/.test(one.name)
          )
            value(writer, one, ctx);
        const made = item.getChild('ClassBody');
        if (made) members(writer, made, { name: '', outer: ctx.owner, values: ctx.scope });
        return [];
      };
      if (!wrap) {
        make();
        return -1;
      }
      return told(writer, item, ctx, 'New', make);
    }
    case 'ArrayCreationExpression': {
      const make = () => {
        for (const one of parts)
          if (one.name === 'Dimension') for (const length of children(one)) value(writer, length, ctx);
          else if (one.name === 'ArrayInitializer') value(writer, one, ctx);
        return [];
      };
      if (!wrap) {
        make();
        return -1;
      }
      return told(writer, item, ctx, 'New', make);
    }
    case 'ArrayInitializer':
      for (const one of parts) if (!/^[{},]$/.test(one.name)) value(writer, one, ctx);
      return -1;
    case 'SwitchExpression':
      value(writer, item.getChild('ParenthesizedExpression'), ctx);
      {
        const now = ctx.now;
        cases(writer, item.getChild('SwitchBlock'), { ...ctx }, true);
        ctx.now = now;
      }
      return -1;
    case 'LambdaExpression': {
      const made = item.getChild('Block');
      if (made) body(writer, made, ctx.owner, { name: 'lambda()', header: item, outer: ctx });
      return -1;
    }
  }
  return -1;
}
// Whether a dotted name starts from a variable, and not from a class or a package.
function readable(writer, item, ctx) {
  if (item.name === 'Identifier')
    return (
      local(ctx, said(writer, item)) >= 0 ||
      ctx.scope.some(([name]) => name === said(writer, item)) ||
      field(writer, ctx, said(writer, item))
    );
  if (item.name !== 'FieldAccess') return !/Name$/.test(item.name);
  return children(item)[0].name === 'this' || readable(writer, children(item)[0], ctx);
}
