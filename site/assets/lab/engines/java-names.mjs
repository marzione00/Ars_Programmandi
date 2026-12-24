// The names of the variables of a method, by the place where the virtual machine keeps them. The compiler of
// the laboratory leaves only the numbers of those places: here they are given out again in its order, which is
// the one of the declarations, and a name is used only when the instructions agree with it.
import { treeOf } from './java-tree.mjs';

const children = node => {
  const out = [];
  for (let child = node.firstChild; child; child = child.nextSibling) out.push(child);
  return out;
};
const BODIES = {
  MethodDeclaration: 'Block',
  ConstructorDeclaration: 'ConstructorBody',
  CompactConstructorDeclaration: 'Block',
  StaticInitializer: 'Block',
  LambdaExpression: '',
};

// methods: [name, rows, isStatic, parameters]; the arguments of the rows that name a place are numbers.
// Gives for each method a function (place, line) => name.
export function naming(text, methods) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
  const line = offset => {
    let low = 0;
    let high = starts.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (starts[middle] <= offset) low = middle;
      else high = middle - 1;
    }
    return low + 1;
  };
  const said = node => (node ? text.slice(node.from, node.to) : '');
  const bodies = [];
  const label = node =>
    node.name === 'MethodDeclaration'
      ? said(node.getChild('Definition'))
      : node.name === 'LambdaExpression'
        ? 'lambda'
        : node.name === 'StaticInitializer'
          ? '<clinit>'
          : '<init>';
  (function find(node) {
    if (node.name in BODIES)
      bodies.push({ node, name: label(node), from: line(node.from), to: line(node.to) });
    for (const child of children(node)) find(child);
  })(treeOf(text));
  return methods.map(([name, rows, isStatic, wide]) => {
    const lines = rows.map(([at]) => at).filter(Boolean);
    const low = Math.min(...lines);
    const high = Math.max(...lines);
    const body = bodies
      .filter(
        item =>
          item.name === (name.startsWith('lambda$') ? 'lambda' : name) && item.from <= low && item.to >= high,
      )
      .sort((a, b) => a.to - a.from - (b.to - b.from))[0];
    if (!body || !Number.isFinite(low)) return isStatic ? () => '' : place => (place === 0 ? 'this' : '');
    const names = [];
    const stores = rows.filter(([, , op]) => /^[ilfda]store/.test(op));
    const stored = (place, from, to) =>
      stores.find(([at, , , where]) => where === place && at >= from && at <= to)?.[2] ?? '';
    if (!isStatic) names.push([0, 'this', 0, Infinity]);
    // Parameters first. Those of a function without a name come after the variables that it takes from outside.
    // The short constructor of a record receives its components.
    const compact = body.node.name === 'CompactConstructorDeclaration';
    const given = compact
      ? children(body.node.parent?.parent?.getChild('RecordHeader') ?? body.node)
          .filter(({ name }) => name === 'RecordComponent')
          .map(part => said(part.getChild('Definition')))
      : children(body.node.getChild('FormalParameters') ?? body.node)
          .filter(
            ({ name }) =>
              /Parameter$|^Definition$/.test(name) ||
              (body.node.name === 'LambdaExpression' && name === 'InferredParameters'),
          )
          .flatMap(part =>
            part.name === 'InferredParameters'
              ? children(part)
                  .filter(({ name }) => name === 'Definition')
                  .map(said)
              : [
                  said(
                    part.getChild('VariableDeclarator')?.getChild('Definition') ??
                      part.getChild('Definition') ??
                      part,
                  ),
                ],
          );
    const own =
      body.node.name === 'MethodDeclaration'
        ? given.filter((_, i) => i > 0 || body.node.getChild('FormalParameters'))
        : given;
    let next = isStatic ? 0 : 1;
    const extra = wide.length - own.length;
    wide.forEach((size, i) => {
      if (i >= extra && own[i - extra]) names.push([next, own[i - extra], 0, Infinity]);
      next += size;
    });
    const declare = (definition, end, at) => {
      const from = line(definition.from);
      const op = stored(at, from, end);
      if (op) names.push([at, said(definition), from, end]);
      return (
        at +
        (op
          ? /^[ld]/.test(op)
            ? 2
            : 1
          : /^(?:long|double)$/.test(said(definition.parent?.parent?.getChild('PrimitiveType')))
            ? 2
            : 1)
      );
    };
    // Goes through the statements in order; what a block declares leaves its place at the end of the block.
    function walk(node, at, end) {
      if (
        node !== body.node &&
        (node.name in BODIES || /^(?:Class|Record|Enum|Interface)Declaration$|^ClassBody$/.test(node.name))
      )
        return at;
      const inside = (start = at, last = line(node.to)) => {
        let now = start;
        for (const child of children(node)) now = walk(child, now, last);
        return at;
      };
      switch (node.name) {
        case 'LocalVariableDeclaration': {
          let now = at;
          for (const one of node.getChildren('VariableDeclarator')) {
            // A constant, such as final int K = 3, is written where it is used and has no place of its own.
            const first = line(one.from);
            const last = line(one.to);
            const constant =
              /\bfinal\b/.test(said(node.getChild('Modifiers'))) &&
              /=/.test(said(one)) &&
              !stored(now, first, last);
            const next = constant ? now : declare(one.getChild('Definition'), end, now);
            for (const child of children(one)) walk(child, next, end);
            now = next;
          }
          return now;
        }
        case 'EnhancedForStatement': {
          const spec = node.getChild('ForSpec');
          const last = line(node.to);
          const from = line(node.from);
          const array = rows.some(
            ([where, , op]) => op === 'arraylength' && where >= from && where <= line(spec?.to ?? node.from),
          );
          const start = at + (array ? 3 : 1);
          const name = spec?.getChild('Definition');
          const now = name ? declare(name, last, start) : start;
          for (const child of children(node)) if (child.name !== 'ForSpec') walk(child, now, last);
          return at;
        }
        case 'CatchClause': {
          const name = node.getChild('CatchFormalParameter')?.getChild('Definition');
          const last = line(node.to);
          const now = name ? declare(name, last, at) : at;
          for (const child of children(node)) walk(child, now, last);
          return at;
        }
        case 'Resource': {
          const name = node.getChild('Definition');
          return name ? declare(name, end, at) : at;
        }
        case 'SwitchStatement':
        case 'SwitchExpression':
          return inside(
            node.getChild('SwitchBlock') &&
              /\bcase\s+(?:"|[\w.]+(?:<[^>]*>)?\s*\(|[\w.<>?]+\s+\w+\s*(?:->|:|when\b))/.test(
                said(node.getChild('SwitchBlock')),
              )
              ? at + 2
              : at,
          );
        // What a case with an arrow declares does not outlive it, but its place is not used again.
        case 'SwitchRule': {
          let now = at;
          for (const child of children(node)) now = walk(child, now, line(node.to));
          return now;
        }
        // The places of the parts of a record depend on the compiler: they stay without a name.
        case 'RecordPattern':
          return at;
        case 'SynchronizedStatement':
          return inside(at + 1);
        case 'InstanceofExpression':
        case 'TypePattern': {
          const name = node.getChild('Definition');
          if (name) return declare(name, end, at);
          let now = at;
          for (const child of children(node)) now = walk(child, now, end);
          return now;
        }
        case 'Block':
        case 'ConstructorBody':
        case 'SwitchBlock':
        case 'ForStatement':
        case 'TryStatement':
        case 'TryWithResourcesStatement':
        case 'LambdaExpression':
        case 'StaticInitializer':
        case 'MethodDeclaration':
        case 'ConstructorDeclaration':
        case 'CompactConstructorDeclaration':
          return inside();
        default: {
          if (/Statement$/.test(node.name)) return inside();
          let now = at;
          for (const child of children(node)) now = walk(child, now, end);
          return now;
        }
      }
    }
    walk(body.node, next, body.to);
    // Two names in the same place on the same line cannot be told apart, unless one ends there and the other
    // begins: otherwise neither is used.
    return (place, at) => {
      const held = names.filter(([where, , from, to]) => where === place && at >= from && at <= to);
      const only = list => {
        const found = new Set(list.map(([, name]) => name));
        return found.size === 1 ? [...found][0] : '';
      };
      return only(held) || only(held.filter(([, , from]) => from === at));
    };
  });
}
