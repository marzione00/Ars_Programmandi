// Who goes through the tree of a C++ file: where its calls are written, and what the recording must know.
import { followExpression } from './expressions.mjs';
import { begin, close, inside, kids } from './tree.mjs';

export class Walker {
  constructor(out, texts, place, done, expressions) {
    Object.assign(this, { out, texts, place, done, expressions });
    this.depth = 0;
    this.globals = [];
    this.main = null;
    this.template = false;
    this.count = 0;
    this.records = new Map();
    this.space = '';
    this.numbers = new Map();
  }
  edit(path, at, text, open) {
    let list = this.out.edits.get(path);
    if (!list) this.out.edits.set(path, (list = []));
    list.push({ at, text, open, depth: this.depth, order: this.count++ });
  }
  end(node) {
    const at = close(node);
    return at.offset + at.tokLen;
  }
  // After the semicolon that ends a statement; what is between parentheses, quotes or comments does not count.
  after(node) {
    // A statement that contains others ends where the last of them does.
    if (/^(?:If|For|While|CXXForRange|Label|Case|Default|Attributed)Stmt$/.test(node.kind)) {
      const last = kids(node).at(-1);
      if (last && begin(last)) return this.after(last);
    }
    const path = begin(node).path;
    const text = this.texts.get(path);
    let at = this.end(node);
    if (text[at - 1] === ';') return at;
    if (
      text[at - 1] === '}' &&
      !['DeclStmt', 'DoStmt'].includes(node.kind) &&
      !/Expr|Operator|Literal/.test(node.kind) &&
      node.kind !== 'ReturnStmt'
    )
      return at;
    for (let level = 0; at < text.length; at++) {
      const char = text[at];
      if (char === '"' || char === "'") {
        for (at++; at < text.length && text[at] !== char; at++) if (text[at] === '\\') at++;
      } else if (char === '/' && text[at + 1] === '/') {
        at = text.indexOf('\n', at);
      } else if (char === '/' && text[at + 1] === '*') {
        at = text.indexOf('*/', at) + 1;
      } else if ('([{'.includes(char)) {
        level++;
      } else if (')]}'.includes(char)) {
        if (!level) return at;
        level--;
      } else if (char === ';' && !level) {
        return at + 1;
      }
    }
    return at;
  }
  statement(node, kind, names = [], more = null, until = null) {
    const { path, offset } = begin(node);
    const [line, column] = this.place(path, offset);
    const [endLine, endColumn] = this.place(path, until ?? this.end(node));
    this.out.statements.push([path, line, column, endLine, endColumn, kind, [names, more]]);
    this.out.changes.push([]);
    this.out.writes.push(this.touched(node));
    return this.out.statements.length - 1;
  }
  // The names that a statement may change: everything it mentions without only reading its value.
  touched(node) {
    const found = new Set();
    const visit = (item, read) => {
      if (!item?.kind || item.kind === 'CompoundStmt' || item.kind === 'LambdaExpr') return;
      if (item.kind === 'DeclRefExpr') {
        if (!read && item.referencedDecl?.name) found.add(item.referencedDecl.name);
        return;
      }
      const reads = item.kind === 'ImplicitCastExpr' && item.castKind === 'LValueToRValue';
      for (const child of kids(item)) visit(child, reads);
    };
    visit(node, false);
    return [...found];
  }
  finish() {
    if (this.main)
      this.main.text = this.main.text.replace(
        '/*globals*/',
        this.globals.map((name, i) => `::lab::Global lab_global_${i}("${name}",${name});`).join(''),
      );
  }
  node(node, statement, kind, detail = null) {
    const { path, offset } = begin(node);
    this.out.nodes.push([
      statement,
      ...this.place(path, offset),
      ...this.place(path, this.end(node)),
      kind,
      detail,
    ]);
    return this.out.nodes.length - 1;
  }
  key(node) {
    const own = inside(node);
    return own?.kind === 'IntegerLiteral' ? own.value : (this.numbers.get(own) ?? -1);
  }
  values(list, statement) {
    if (this.expressions) for (const node of list) followExpression(this, node, statement);
  }
  around(node, call, number) {
    const { path, offset } = begin(node);
    this.edit(path, offset, `::lab::${call}(${number},`, true);
    this.edit(path, this.end(node), ')', false);
  }
  children(node, statement) {
    this.depth++;
    for (const child of kids(node)) followExpression(this, child, statement);
    this.depth--;
  }
}
