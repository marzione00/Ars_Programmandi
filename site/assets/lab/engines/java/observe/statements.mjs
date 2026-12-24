// Statements of a Java program to be followed: each one is told before it runs.
import { assignment, assigns, constant, free, patterned, update, value } from './expressions.mjs';
import { type } from './members.mjs';
import {
  T,
  begins,
  children,
  closes,
  declare,
  local,
  node,
  opens,
  said,
  shared,
  statementsOf,
} from './text.mjs';

// ---- Statements
function block(writer, item, ctx, before = '') {
  const inside = { ...ctx };
  if (before) opens(writer, item.from + 1, before);
  for (const part of statementsOf(item)) run(writer, part, inside);
}
// The statement that a condition or a loop governs: with braces, so that something can come before it.
function governed(writer, item, ctx, before = '') {
  if (!item) return;
  if (item.name === 'Block') {
    block(writer, item, ctx, before);
    return;
  }
  opens(writer, item.from, '{' + before);
  run(writer, item, { ...ctx });
  closes(writer, item.to, '}');
}
function targets(writer, value, ctx) {
  // What an assignment writes: the name of a variable, or a part of an object.
  const target = children(value)[0];
  const update =
    value.name === 'UpdateExpression' ? children(value).find(({ name }) => name !== 'UpdateOp') : target;
  return update.name === 'Identifier' ? [shared(writer, ctx, said(writer, update))] : [];
}
export function run(writer, item, ctx, first = item.from) {
  const parts = children(item);
  const where = { first };
  switch (item.name) {
    case ';':
      return;
    case 'Block':
      block(writer, item, ctx);
      return;
    case 'ClassDeclaration':
    case 'RecordDeclaration':
    case 'EnumDeclaration':
    case 'InterfaceDeclaration':
      type(writer, item, ctx.owner);
      return;
    case 'LabeledStatement':
      run(
        writer,
        parts.find(({ name }) => !/^(?:Label|:)$/.test(name)),
        ctx,
        first,
      );
      return;
    case 'LocalVariableDeclaration': {
      const made = item.getChildren('VariableDeclarator');
      const ready = made.filter(one => one.getChild('AssignOp'));
      if (ready.length)
        begins(
          writer,
          ctx,
          item,
          'Decl',
          ready.map(one => said(writer, one.getChild('Definition'))),
          '',
          where,
        );
      const lasting =
        item.getChild('Modifiers') && /\bfinal\b/.test(said(writer, item.getChild('Modifiers')));
      for (const one of made) {
        const given = children(one).at(-1);
        const name = said(writer, one.getChild('Definition'));
        if (one.getChild('AssignOp')) value(writer, given, ctx);
        if (lasting && one.getChild('AssignOp') && constant(writer, given, ctx)) ctx.constants.add(name);
        else ctx.constants.delete(name);
        declare(writer, ctx, name);
      }
      if (ready.length)
        closes(
          writer,
          item.to,
          ready
            .map(one => said(writer, one.getChild('Definition')))
            .map(name => `${T}l(${local(ctx, name)},${name});`)
            .join(''),
        );
      return;
    }
    case 'ExpressionStatement': {
      const what = parts[0];
      if (what.name === 'AssignmentExpression') {
        begins(
          writer,
          ctx,
          item,
          said(writer, what.getChild('AssignOp')) === '=' ? 'Assign' : 'AugAssign',
          targets(writer, what, ctx),
          '',
          where,
        );
        assignment(writer, what, ctx, true);
      } else if (what.name === 'UpdateExpression') {
        begins(writer, ctx, item, 'AugAssign', targets(writer, what, ctx), '', where);
        update(writer, what, ctx, true);
      } else {
        begins(writer, ctx, item, 'Expr', [], '', where);
        value(writer, what, ctx, { wrap: false });
      }
      return;
    }
    case 'IfStatement': {
      const condition = item.getChild('ParenthesizedExpression');
      const [yes, no] = parts
        .slice(parts.findIndex(({ from }) => from === condition.from) + 1)
        .filter(({ name }) => name !== 'else');
      begins(writer, ctx, item, 'If', [], no ? 'else' : '', where);
      const found = bindings(writer, condition, true);
      value(writer, condition, ctx);
      // A test that gives a name to its object cannot pass through a function: its answer is the branch taken.
      const inside = { ...ctx };
      const told =
        patterned(condition) && writer.program.expressions
          ? (writer.program.tests[ctx.now] = node(
              writer,
              ctx,
              condition.from + 1,
              condition.to - 1,
              'Compare',
            ))
          : -1;
      const before =
        (told < 0 ? '' : `${T}v(${told},true);`) +
        found.map(name => `${T}l(${declare(writer, inside, name)},${name});`).join('');
      governed(writer, yes, inside, before);
      if (no) governed(writer, no, ctx);
      return;
    }
    case 'WhileStatement':
    case 'DoStatement': {
      const condition = item.getChild('ParenthesizedExpression');
      const tested = children(condition).find(({ name }) => !/^[()]$/.test(name));
      const made = parts.find(
        ({ name, from }) => name !== 'while' && name !== 'do' && name !== ';' && from !== condition.from,
      );
      const endless = said(writer, tested) === 'true';
      if (item.name === 'DoStatement') {
        const inside = { ...ctx };
        governed(writer, made, inside);
        if (!endless) {
          begins(writer, ctx, { from: condition.from, to: condition.to }, 'While', [], '', { call: '' });
          announced(writer, tested, ctx);
        }
        return;
      }
      begins(writer, ctx, item, 'While', [], '', { call: '' });
      const k = ctx.now;
      if (endless) {
        governed(
          writer,
          made,
          ctx,
          `${T}s(${k});${T}v(${node(writer, ctx, tested.from, tested.to, 'Compare')},true);`,
        );
        return;
      }
      const found = bindings(writer, condition, true);
      announced(writer, tested, ctx);
      const inside = { ...ctx };
      governed(
        writer,
        made,
        inside,
        found.map(name => `${T}l(${declare(writer, inside, name)},${name});`).join(''),
      );
      return;
    }
    case 'ForStatement':
      loop(writer, item, ctx, first);
      return;
    case 'EnhancedForStatement': {
      const spec = item.getChild('ForSpec');
      const name = said(writer, spec.getChild('Definition'));
      const source = children(spec)
        .filter(({ name }) => name !== ')')
        .at(-1);
      begins(writer, ctx, item, 'ForRange', [name], '', where);
      const k = ctx.now;
      value(writer, source, ctx);
      const inside = { ...ctx };
      const index = declare(writer, inside, name);
      writer.program.inner[k] = inside.scope.map(([, i]) => i);
      governed(writer, parts.at(-1), inside, `${T}g(${k});${T}l(${index},${name});`);
      return;
    }
    case 'SwitchStatement':
      begins(writer, ctx, item, 'Switch', [], '', where);
      value(writer, item.getChild('ParenthesizedExpression'), ctx);
      cases(writer, item.getChild('SwitchBlock'), ctx, false);
      return;
    case 'TryStatement':
    case 'TryWithResourcesStatement': {
      const inside = { ...ctx };
      const resources = item.getChild('ResourceSpecification')?.getChildren('Resource') ?? [];
      const made = resources.filter(one => one.getChild('AssignOp'));
      let before = '';
      if (resources.length) {
        begins(
          writer,
          ctx,
          item,
          'Decl',
          made.map(one => said(writer, one.getChild('Definition'))),
          '',
          { ...where, to: item.getChild('ResourceSpecification').to },
        );
        inside.now = ctx.now;
        for (const one of made) {
          value(writer, children(one).at(-1), inside);
          const name = said(writer, one.getChild('Definition'));
          before += `${T}l(${declare(writer, inside, name)},${name});`;
        }
      }
      block(writer, item.getChild('Block'), inside, before);
      for (const clause of item.getChildren('CatchClause')) {
        const held = { ...ctx };
        const name = said(writer, clause.getChild('CatchFormalParameter').getChild('Definition'));
        begins(writer, held, clause, 'Except', [name], '', { call: '', to: clause.getChild('Block').from });
        block(
          writer,
          clause.getChild('Block'),
          held,
          `${T}x(${held.now},${name});${T}l(${declare(writer, held, name)},${name});`,
        );
      }
      const last = item.getChild('FinallyClause');
      if (last) block(writer, last.getChild('Block'), ctx);
      return;
    }
    case 'ReturnStatement': {
      begins(writer, ctx, item, 'Return', [], '', where);
      const given = parts.find(({ name }) => name !== 'return' && name !== ';');
      if (!given) return;
      if (!free(given)) {
        value(writer, given, ctx, { wrap: false });
        return;
      }
      opens(writer, given.from, `${T}r(${ctx.result ? `(${ctx.result})(` : ''}`);
      value(writer, given, ctx);
      closes(writer, given.to, (ctx.result ? ')' : '') + ')');
      return;
    }
    case 'ThrowStatement':
      begins(writer, ctx, item, 'Raise', [], '', where);
      value(writer, parts[1], ctx, { wrap: false });
      return;
    case 'YieldStatement':
      begins(writer, ctx, item, 'Expr', [], '', where);
      value(writer, parts[1], ctx);
      return;
    case 'SynchronizedStatement':
      block(writer, item.getChild('Block'), ctx);
      return;
    case 'BreakStatement':
    case 'ContinueStatement':
      begins(writer, ctx, item, item.name.replace('Statement', ''), [], '', where);
      return;
    case 'AssertStatement':
      begins(writer, ctx, item, 'Expr', [], '', where);
      return;
  }
}
function announced(writer, tested, ctx) {
  let first = tested;
  for (;;) {
    const parts = children(first);
    if (first.name === 'ParenthesizedExpression') first = parts[1];
    else if (first.name === 'BinaryExpression' && parts[1].name === 'LogicOp') first = parts[0];
    else break;
  }
  if (patterned(tested)) {
    opens(writer, tested.from, `${T}w(${ctx.now})&&(`);
    value(writer, tested, ctx);
    closes(writer, tested.to, ')');
    return;
  }
  writer.waiting = { from: first.from, to: first.to, name: first.name, code: `(${T}n(${ctx.now})|(` };
  value(writer, tested, ctx);
  writer.waiting = null;
}
function loop(writer, item, ctx, first) {
  const spec = item.getChild('ForSpec');
  const stages = [[], [], []];
  let stage = 0;
  for (const part of children(spec)) {
    if (/^[(),]$/.test(part.name)) continue;
    if (part.name === ';') {
      stage++;
      continue;
    }
    stages[stage].push(part);
    if (part.name === 'LocalVariableDeclaration' && said(writer, part).endsWith(';')) stage++;
  }
  const [starts, [condition], updates] = stages;
  const inside = { ...ctx };
  const declared = starts
    .filter(({ name }) => name === 'LocalVariableDeclaration')
    .flatMap(part => part.getChildren('VariableDeclarator'));
  const names = declared.length
    ? declared.map(one => said(writer, one.getChild('Definition')))
    : starts.flatMap(part => (part.name === 'AssignmentExpression' ? targets(writer, part, ctx) : []));
  begins(writer, ctx, item, 'For', names, '', { first });
  const k = (inside.now = ctx.now);
  const indexes = [];
  for (const one of declared) {
    if (one.getChild('AssignOp')) value(writer, children(one).at(-1), inside);
    const index = declare(writer, inside, said(writer, one.getChild('Definition')));
    if (one.getChild('AssignOp')) indexes.push([index, said(writer, one.getChild('Definition'))]);
  }
  for (const part of starts)
    if (part.name !== 'LocalVariableDeclaration') value(writer, part, inside, { wrap: false });
  writer.program.inner[k] = inside.scope.map(([, index]) => index);
  const endless = !condition || said(writer, condition) === 'true';
  // Where the condition gives a value to a variable, or a name to an object, its answer cannot pass through a function.
  const [before, after] = endless
    ? []
    : patterned(condition)
      ? [`${T}c(${k},true)&&(`, ')']
      : assigns(condition)
        ? ['(', `)?true:(${T}c(${k},false)&&false)`]
        : [`${T}c(${k},`, ')'];
  if (!endless) {
    opens(
      writer,
      condition.from,
      indexes.map(([index, name]) => `${T}h(${index},${name})&&`).join('') + before,
    );
    value(writer, condition, inside);
    closes(writer, condition.to, after);
  }
  if (!endless || updates.length)
    opens(writer, updates[0]?.from ?? spec.to - 1, `${T}g(${k})${updates.length ? ',' : ''}`);
  for (const part of updates) value(writer, part, inside, { wrap: false });
  governed(
    writer,
    children(item).at(-1),
    inside,
    endless ? indexes.map(([index, name]) => `${T}l(${index},${name});`).join('') : '',
  );
}
export function cases(writer, list, ctx, gives) {
  const inside = { ...ctx };
  for (const part of children(list)) {
    if (/^(?:SwitchLabel|[{}:]|->)$/.test(part.name)) continue;
    if (part.name !== 'SwitchRule') {
      run(writer, part, inside);
      continue;
    }
    const held = { ...ctx };
    const what = children(part).at(-1);
    const said_ = bindings(writer, part.getChild('SwitchLabel'), true);
    const before = said_.map(name => `${T}l(${declare(writer, held, name)},${name});`).join('');
    if (what.name === 'Block') {
      block(writer, what, held, before);
    } else if (gives) {
      if (what.name === 'ExpressionStatement') value(writer, children(what)[0], held);
    } else {
      governed(writer, what, held, before);
    }
  }
}
// ---- Expressions. Returns the number of the node, or -1 when its value is not told.
// The value passes through a function that gives it back: with the types of the call, it stays the same.
export function told(writer, item, ctx, kind, make) {
  if (!ctx.expressions) {
    make?.();
    return -1;
  }
  const slot = writer.edits.length;
  opens(writer, item.from, '');
  const detail = make?.() ?? [];
  const n = node(writer, ctx, item.from, item.to, kind, detail);
  writer.edits[slot][3] = `${T}v(${n},`;
  closes(writer, item.to, ')');
  return n;
}
// Names that a pattern gives to a value: they live where the test is true.
function bindings(writer, item, only = false) {
  const out = [];
  const look = part => {
    if (
      /^(?:LambdaExpression|SwitchExpression|ClassBody)$/.test(part.name) ||
      (only &&
        (part.name === 'UnaryExpression' ||
          (part.name === 'BinaryExpression' &&
            said(writer, part.getChild('LogicOp') ?? part).startsWith('||'))))
    )
      return;
    if (part.name === 'TypePattern' && part.getChild('Definition'))
      out.push(said(writer, part.getChild('Definition')));
    for (const child of children(part)) look(child);
  };
  look(item);
  return out;
}
