// Static hints only. Never run R, open a file, or guess the result of a dynamic expression.
import { userPath } from '../common/paths.mjs';
import { chunkInfo } from './rmd.mjs';

const readers = new Set([
  'read.csv',
  'read.csv2',
  'read.table',
  'read.delim',
  'read_csv',
  'read_csv2',
  'fread',
]);
const writers = new Set(['write.csv', 'write.csv2', 'write.table', 'write_csv', 'write_csv2', 'fwrite']);
const closing = new Map([
  ['(', ')'],
  ['[', ']'],
  ['{', '}'],
]);

// Group delimiters once so comments, strings and nested calls cannot introduce argument separators.
function tokens(code) {
  const pattern =
    /#[^\r\n]*|[rR]["']-*[([{]|"(?:\\[\s\S]|[^"\\])*"?|'(?:\\[\s\S]|[^'\\])*'?|`(?:\\[\s\S]|[^`\\])*`?|[\p{L}\p{M}\d._]+|<<-|<-|==|:::?|\r\n?|\n|\S/gu;
  const root = { items: [] };
  const stack = [root];
  let hit;
  while ((hit = pattern.exec(code))) {
    let t = hit[0];
    const group = stack.at(-1);
    const items = group.items;
    if (t[0] === '#') continue;
    if (/^[rR]["']/.test(t)) {
      // R raw strings can contain unescaped quotes and apparent R calls.
      const end = closing.get(t.at(-1)) + t.slice(2, -1) + t[1];
      const at = code.indexOf(end, pattern.lastIndex);
      if (at < 0) break;
      t = { literal: code.slice(pattern.lastIndex, at) };
      pattern.lastIndex = at + end.length;
    } else if (t[0] === '\r' || t === '\n') {
      if (group.open === '(' || group.open === '[' || ['<-', '<<-', '=', '::', ':::'].includes(items.at(-1)))
        continue;
      t = ';';
    } else if (closing.has(t)) {
      if (stack.length > 64) return [];
      t = { open: t, items: [] };
      stack.push(t);
    } else if ([')', ']', '}'].includes(t)) {
      if (closing.get(group.open) !== t) return [];
      group.closed = true;
      stack.pop();
      continue;
    }
    items.push(t);
  }
  return root.items;
}

function split(items, separator) {
  const parts = [[]];
  for (const token of items) {
    if (token === separator) parts.push([]);
    else parts.at(-1).push(token);
  }
  return parts;
}

// Accept only an entire string, a known binding, or file.path() of such components.
function pathValue(expr, vars) {
  if (expr.length === 1) {
    const value = expr[0];
    if (typeof value !== 'string') return value.literal;
    if (/^["']/.test(value) && value.length >= 2 && value[0] === value.at(-1)) {
      return value.slice(1, -1).replace(/\\(["'])/g, '$1');
    }
    return vars.get(value);
  }
  if (expr[0] === 'base' && expr[1] === '::') expr = expr.slice(2);
  if (expr.length !== 2 || expr[0] !== 'file.path' || expr[1].open !== '(' || !expr[1].closed) return;
  let path = '';
  for (const part of split(expr[1].items, ',')) {
    const next = pathValue(part, vars);
    if (!next || path.length + next.length > 512) return;
    path += (path ? '/' : '') + next;
  }
  return path;
}

function argument(group, vars, writing, fn) {
  const args = split(group.items, ',');
  const named = args.find(
    arg => arg[1] === '=' && (arg[0] === 'file' || (fn === 'fread' && arg[0] === 'input')),
  );
  const index = writing && !args.some(arg => arg[0] === 'x' && arg[1] === '=') ? 1 : 0;
  const arg = named ? named.slice(2) : args.filter(arg => arg[1] !== '=')[index];
  if (!arg) return;
  const path = pathValue(arg, vars)
    ?.replace(/^(?:\.\/)+/, '')
    .normalize('NFC');
  if (path && !path.startsWith('~') && /\.csv$/i.test(path) && userPath(path)) return path;
}

export function csvReferences(cells) {
  const inputs = new Set();
  const outputs = new Set();
  const globals = new Map();
  function visit(items, vars, statements, depth = 0) {
    if (depth > 64) return;
    for (const expr of split(items, ';')) {
      for (let i = 0; i < expr.length; i++) {
        const group = expr[i];
        const fn = expr[i - 1];
        if (!group.closed) continue;
        if (fn === 'function' && group.open === '(') {
          // A local default such as function(path = "data.csv") may supply the read in the body.
          const local = new Map(vars);
          for (const param of split(group.items, ',')) {
            local.set(param[0], param[1] === '=' ? pathValue(param.slice(2), local) : undefined);
          }
          visit(expr.slice(i + 1), local, true, depth + 1);
          break;
        }
        const writer = writers.has(fn);
        const file =
          group.open === '(' && !['$', '@'].includes(expr[i - 2]) && (writer || readers.has(fn))
            ? argument(group, vars, writer, fn)
            : undefined;
        if (file && !writer && !outputs.has(file)) inputs.add(file);
        visit(group.items, vars, group.open === '{', depth + 1);
        // A later read-back of a file produced by this notebook needs no user-supplied CSV.
        if (file && writer) outputs.add(file);
      }
      if (statements && ['<-', '<<-', '='].includes(expr[1])) {
        vars.set(expr[0], pathValue(expr.slice(2), vars));
      }
    }
  }
  for (const cell of cells) {
    if (cell?.type === 'r' && typeof cell.source === 'string' && chunkInfo(cell).eval) {
      visit(tokens(cell.source), globals, true);
    }
  }
  return [...inputs];
}
