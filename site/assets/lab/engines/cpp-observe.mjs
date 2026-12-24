// Prepares a C++ program so that it tells what it does while it runs. The compiler describes the program as a
// tree with the position of every part; here each statement receives a call that announces it, and the values
// that are read or computed pass through a function that notes them (observe.h). Everything is written between
// the original characters and no line is added, so that the line of a message stays the one of the source.

const SCALAR =
  /^(?:(?:const|volatile|signed|unsigned|short|long|int|char|bool|float|double|wchar_t|char8_t|char16_t|char32_t|__int128) ?)+$/;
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
const LOOPS = new Set(['ForStmt', 'WhileStmt', 'DoStmt', 'CXXForRangeStmt']);
const encoder = new TextEncoder();
const binary = text =>
  /^[\x00-\x7f]*$/.test(text)
    ? text
    : Array.from(encoder.encode(text), byte => String.fromCharCode(byte)).join('');
const quoted = text => '"' + text.replace(/[\\"]/g, '\\$&') + '"';

// sources: Map of path and bytes. trees: [path, tree] of each file that is compiled. whole: for the places of some
// functions, 1 if only their statements are followed, 2 if they run without telling anything (`left` has their
// names); `bodies` says where each function is, for those who have to find the one that the compiler refuses.
export function instrument(sources, trees, { expressions = true, whole = new Map() } = {}) {
  const out = {
    main: -1,
    bodies: [],
    left: [],
    whole,
    statements: [],
    nodes: [],
    changes: [],
    enums: {},
    writes: [],
    files: new Map(),
    edits: new Map(),
  };
  const texts = new Map();
  const starts = new Map();
  const done = new Set();
  for (const [path, bytes] of sources)
    texts.set(path, Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
  const decoder = new TextDecoder();
  // The line and the column, in characters, of a position in bytes.
  const place = (path, offset) => {
    if (!starts.has(path)) {
      const list = [0];
      const text = texts.get(path);
      for (let at = text.indexOf('\n'); at >= 0; at = text.indexOf('\n', at + 1)) list.push(at + 1);
      starts.set(path, list);
    }
    const list = starts.get(path);
    let low = 0;
    let high = list.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (list[middle] <= offset) low = middle;
      else high = middle - 1;
    }
    return [low + 1, [...decoder.decode(sources.get(path).subarray(list[low], offset))].length];
  };
  for (const [entry, tree] of trees) {
    locate(tree, entry);
    const walker = new Walker(out, texts, place, done, expressions);
    for (const node of tree.inner ?? []) walker.declaration(node);
    walker.finish();
  }
  for (const [path, text] of texts) {
    const edits = (out.edits.get(path) ?? []).sort(
      (a, b) =>
        a.at - b.at ||
        (a.open ? 1 : 0) - (b.open ? 1 : 0) ||
        (a.open ? a.depth - b.depth : b.depth - a.depth) ||
        a.order - b.order,
    );
    let made = '';
    let from = 0;
    const moved = [];
    for (const { at, text: plain } of edits) {
      const added = binary(plain);
      made += text.slice(from, at) + added;
      from = at;
      moved.push([at, added.length]);
    }
    made += text.slice(from);
    out.files.set(
      path,
      Uint8Array.from(made, char => char.charCodeAt(0)),
    );
    out.edits.set(path, moved);
  }
  // The column of the source for a column of the prepared text, which a message of the program may name.
  out.column = (path, line, column) => {
    const text = texts.get(path);
    if (text === undefined) return column;
    if (!starts.has(path)) place(path, 0);
    const start = starts.get(path)[line - 1] ?? 0;
    let shift = 0;
    for (const [at, length] of out.edits.get(path)) {
      if (at < start) continue;
      if (at - start + shift >= column - 1) break;
      shift += length;
      if (at - start + shift > column - 1) {
        shift = column - 1 - (at - start);
        break;
      }
    }
    return Math.max(1, column - shift);
  };
  return out;
}

// Each position names its file only when it changes, in the order in which the tree was written.
function locate(tree, entry) {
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
const macro = node => Boolean(node?.range?.begin?.expansionLoc || node?.range?.end?.expansionLoc);
// Where a part begins and ends. What a macro produces has the place where the macro is used.
const begin = node => {
  const at = node?.range?.begin;
  return at?.expansionLoc ?? at;
};
const close = node => {
  const at = node?.range?.end;
  return at?.expansionLoc ?? at;
};
const written = node =>
  node?.range?.begin?.offset !== undefined &&
  node.range.end?.offset !== undefined &&
  node.range.begin.path === node.range.end.path;
const kids = node => (node?.inner ?? []).filter(item => item?.kind);
const typeOf = node =>
  (node?.type?.desugaredQualType ?? node?.type?.qualType ?? '').replace(/^(?:const|volatile) /, '');
const inside = node => {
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

class Walker {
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

  // ---- Declarations
  declaration(node) {
    const at = begin(node);
    if (!at?.path || !this.texts.has(at.path) || node.isImplicit) return;
    const key = node.kind + at.path + ':' + at.offset + ':' + (node.name ?? '');
    if (this.done.has(key)) return;
    this.done.add(key);
    if (node.kind === 'FunctionTemplateDecl' || node.kind === 'ClassTemplateDecl') {
      // The first function or class is the one that was written; the others are made from it.
      const own = kids(node).find(item =>
        /^(?:Function|CXXMethod|CXXConstructor|CXXRecord|CXXConversion)Decl$/.test(item.kind),
      );
      const before = this.template;
      this.template = true;
      if (own) this.declaration(own);
      this.template = before;
      return;
    }
    if (['NamespaceDecl', 'LinkageSpecDecl', 'ExportDecl'].includes(node.kind)) {
      const before = this.space;
      if (node.kind === 'NamespaceDecl' && node.name) this.space += node.name + '::';
      for (const item of kids(node)) this.declaration(item);
      this.space = before;
      return;
    }
    if (node.kind === 'CXXRecordDecl') {
      this.record(node);
      return;
    }
    if (node.kind === 'EnumDecl') {
      this.enumeration(node);
      return;
    }
    if (/^(?:Function|CXXMethod|CXXConstructor|CXXDestructor|CXXConversion)Decl$/.test(node.kind)) {
      this.callable(node);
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
      this.globals.push(this.space + node.name);
  }
  enumeration(node) {
    if (!node.name) return;
    let next = 0;
    this.out.enums[node.name] = Object.fromEntries(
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
  record(node) {
    if (!node.completeDefinition) return;
    this.records.set(node.id, node.name);
    const { path } = begin(node);
    const end = this.end(node) - 1;
    const key = path + ':' + end;
    if (
      !this.out.whole.has(key) &&
      this.texts.get(path)[end] === '}' &&
      node.name &&
      node.tagUsed !== 'union'
    ) {
      const fields = kids(node)
        .filter(item => item.kind === 'FieldDecl' && item.name)
        .map(item => `lab_o.${item.isBitfield ? 'bits' : 'field'}("${item.name}",${item.name});`);
      const bases = (node.bases ?? [])
        .filter(base => base.type?.qualType && !base.isVirtual)
        .map(base => `lab_o.base(static_cast<const ${base.type.qualType}&>(*this));`);
      const [line] = this.place(path, end);
      this.out.bodies.push({ key, path, from: line, to: line, size: 0, level: 1 });
      this.edit(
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
        const before = this.owner;
        this.owner = node.name;
        this.declaration(item);
        this.owner = before;
      }
  }
  callable(node, title = null) {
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
    const level = this.out.whole.get(key) ?? 0;
    const name = title ?? node.name;
    if (level > 1) {
      this.out.left.push((node.name && this.owner && title === null ? this.owner + '::' : '') + name + '()');
      return;
    }
    const before = this.expressions;
    const to = this.end(body);
    if (level) this.expressions = false;
    this.out.bodies.push({
      key,
      path,
      from: this.place(path, offset)[0],
      to: this.place(path, to)[0],
      size: to - offset,
      level,
    });
    this.follow(node, title, body);
    this.expressions = before;
  }
  follow(node, title, body) {
    const { path, offset } = begin(body);
    const params = kids(node).filter(
      item => item.kind === 'ParmVarDecl' && item.name && !/\.\.\.$/.test(item.type?.qualType ?? ''),
    );
    const method = /^CXX(?:Method|Constructor|Destructor|Conversion)Decl$/.test(node.kind) && title === null;
    const owner = this.records.get(node.parentDeclContextId) ?? this.owner;
    const name = title ?? (method && owner ? owner + '::' : '') + node.name;
    const made = this.statement(node, 'FunctionDecl', [], null, offset);
    const before = { jumps: this.jumps, local: this.local };
    this.jumps = this.has(body, 'GotoStmt');
    this.local = null;
    const own = method && node.storageClass !== 'static' ? '::lab::This lab_this(*this);' : '';
    const isMain = node.name === 'main' && title === null && !method;
    this.edit(
      path,
      offset + 1,
      `::lab::Call lab_call(${made},${quoted(`${name}(${params.map(item => item.name).join(', ')})`)});${isMain ? 'lab_call.first=true;/*globals*/' : ''}${own}${params.map(item => this.variable(item)).join('')}`,
      true,
    );
    if (isMain) {
      this.main = this.out.edits.get(path).at(-1);
      this.out.main = made;
    }
    this.compound(body);
    this.edit(path, this.end(body) - 1, '::lab::ends();', true);
    Object.assign(this, before);
  }
  has(node, kind) {
    return node?.kind === kind || kids(node).some(item => this.has(item, kind));
  }
  finish() {
    if (this.main)
      this.main.text = this.main.text.replace(
        '/*globals*/',
        this.globals.map((name, i) => `::lab::Global lab_global_${i}("${name}",${name});`).join(''),
      );
  }
  // A name of the program is watched by an object that lives as long as it does.
  variable(node) {
    return `::lab::Var lab_${node.name}_${this.count}("${node.name}",${node.name},${/&$/.test(node.type?.qualType ?? '')});`;
  }

  // ---- Statements
  compound(node, inSwitch = false) {
    this.depth++;
    for (const item of kids(node)) this.one(item, true, inSwitch);
    this.depth--;
  }
  // block: the statement is one of a sequence between braces, where others can be added beside it.
  one(node, block, inSwitch = false) {
    const { kind } = node;
    if (!begin(node)?.path || !this.texts.has(begin(node).path)) return;
    if (kind === 'CompoundStmt') {
      this.compound(node);
      return;
    }
    if (kind === 'NullStmt') return;
    if (kind === 'CaseStmt' || kind === 'DefaultStmt') {
      const last = kids(node).at(-1);
      if (last && last.kind !== 'ConstantExpr') this.one(last, true, true);
      return;
    }
    if (kind === 'LabelStmt' || kind === 'AttributedStmt') {
      const last = kids(node).at(-1);
      if (last) this.one(last, true, inSwitch);
      return;
    }
    const { path, offset } = begin(node);
    this.depth++;
    const wrap = (text, tail = '') => {
      this.edit(path, offset, (block ? '' : '{') + text, true);
      if (!block || tail) this.edit(path, this.after(node), tail + (block ? '' : '}'), false);
    };
    if (kind === 'IfStmt') {
      this.branch(node, wrap);
    } else if (LOOPS.has(kind)) {
      this.loop(node, wrap);
    } else if (kind === 'SwitchStmt') {
      const list = kids(node);
      const body = list.at(-1);
      const made = this.statement(node, 'Switch', [], null, begin(body).offset);
      wrap(`::lab::s(${made});`);
      this.values(list.slice(0, -1), made);
      if (body.kind === 'CompoundStmt') this.compound(body, true);
    } else if (kind === 'CXXTryStmt') {
      for (const item of kids(node))
        if (item.kind === 'CompoundStmt') this.compound(item);
        else if (item.kind === 'CXXCatchStmt') this.caught(item);
    } else if (kind === 'DeclStmt') {
      this.declares(node, wrap, inSwitch);
    } else {
      this.simple(node, wrap);
    }
    this.depth--;
  }
  branch(node, wrap) {
    const list = kids(node);
    const parts = node.hasElse ? list.slice(0, -2) : list.slice(0, -1);
    const then = node.hasElse ? list.at(-2) : list.at(-1);
    const test = parts.at(-1);
    const made = this.statement(node, 'If', [], null, this.closing(node, test));
    wrap(`::lab::s(${made});`);
    if (node.isConstexpr) {
      /* the condition is decided by the compiler */
    } else {
      this.values(parts.slice(0, -1), made);
      this.condition(test, made, node.hasVar);
    }
    this.one(then, false);
    if (node.hasElse) this.one(list.at(-1), false);
  }
  // The end of the header of a statement: after the parenthesis that follows its last part.
  closing(node, part) {
    const path = begin(node).path;
    const text = this.texts.get(path);
    const at = text.indexOf(')', part && begin(part) ? this.end(part) : begin(node).offset);
    return at < 0 ? this.end(node) : at + 1;
  }
  condition(test, made, declared = false) {
    if (declared || !test) return;
    if (this.expressions && !this.template && written(test) && !this.scalar(test)) {
      const { path, offset } = begin(test);
      const number = this.node(test, made, 'Test');
      this.edit(path, offset, `::lab::b(${number},`, true);
      this.edit(path, this.end(test), ')', false);
      this.depth++;
      this.values([test], made);
      this.depth--;
    } else {
      this.values([test], made);
    }
  }
  loop(node, wrap) {
    const { path, offset } = begin(node);
    const all = node.inner ?? [];
    const body = all.at(node.kind === 'DoStmt' ? 0 : -1);
    const header = node.kind === 'DoStmt' ? null : begin(body).offset;
    if (macro(node) || all.slice(0, -1).some(macro)) {
      const made = this.statement(node, 'While', [], null, header);
      wrap(`::lab::s(${made});`);
      if (!macro(body)) this.one(body, false);
      return;
    }
    if (node.kind === 'ForStmt') {
      const [start, , test, step] = all;
      const declared =
        start?.kind === 'DeclStmt' ? kids(start).filter(item => item.kind === 'VarDecl' && item.name) : [];
      const made = this.statement(
        node,
        'For',
        declared.map(item => item.name),
        null,
        header,
      );
      const text = this.texts.get(path);
      const guard = `lab_scope_${this.count}`;
      wrap(`{::lab::Scope ${guard};::lab::s(${made});`, '}');
      // The two semicolons of the header, found from the end of what comes before each of them.
      const open = text.indexOf('(', offset) + 1;
      const first = start?.kind ? this.after(start) : text.indexOf(';', open) + 1;
      const second = test?.kind ? text.indexOf(';', this.end(test)) : text.indexOf(';', first);
      const watch = declared
        .map(item => `${guard}.watch("${item.name}",${item.name},${/&$/.test(item.type?.qualType ?? '')}),`)
        .join('');
      if (test?.kind) {
        if (watch) this.edit(path, first, watch, true);
        this.values(start?.kind ? [start] : [], made);
        this.depth++;
        this.condition(test, made);
        this.depth--;
      } else {
        this.edit(path, first, `${watch}true`, true);
        this.values(start?.kind ? [start] : [], made);
      }
      this.edit(path, second + 1, `::lab::g(${made})${step?.kind ? ',' : ''}`, true);
      if (step?.kind) {
        this.depth++;
        this.values([step], made);
        this.depth--;
      }
      this.one(body, false);
      return;
    }
    if (node.kind === 'CXXForRangeStmt') {
      const list = kids(node);
      const holder = list.slice(0, -1).findLast(item => item.kind === 'DeclStmt');
      const names = this.declared(holder);
      const range = list.find(item => item.kind === 'DeclStmt' && kids(item)[0]?.name?.startsWith('__range'));
      const source = kids(kids(range)[0])[0];
      const made = this.statement(
        node,
        'ForRange',
        names.map(({ name }) => name),
        null,
        header,
      );
      wrap(`::lab::s(${made});`);
      if (source && written(source)) this.values([source], made);
      const enter = `::lab::g(${made});${names.map(item => this.variable(item)).join('')}`;
      if (body.kind === 'CompoundStmt') {
        this.edit(path, begin(body).offset + 1, enter, true);
        this.compound(body);
      } else {
        this.edit(path, begin(body).offset, '{' + enter, true);
        this.edit(path, this.after(body), '}', false);
        this.depth++;
        this.one(body, true);
        this.depth--;
      }
      return;
    }
    if (node.kind === 'WhileStmt') {
      const list = kids(node);
      const made = this.statement(node, 'While', [], null, header);
      if (node.hasVar) {
        wrap(`::lab::s(${made});`);
        this.one(body, false);
        return;
      }
      const test = list[0];
      this.edit(path, this.start(test), `::lab::s(${made}),`, true);
      this.depth++;
      this.condition(test, made);
      this.depth--;
      this.one(body, false);
      return;
    }
    const test = kids(node).at(-1);
    this.one(body, false);
    const made = this.statement(test, 'While', [], null);
    this.edit(path, this.start(test), `::lab::s(${made}),`, true);
    this.depth++;
    this.condition(test, made);
    this.depth--;
  }
  start(node) {
    return begin(node).offset;
  }
  declared(node) {
    return kids(node).flatMap(item =>
      item.kind === 'DecompositionDecl'
        ? kids(item).filter(part => part.kind === 'BindingDecl' && part.name)
        : item.kind === 'VarDecl' && item.name
          ? [item]
          : [],
    );
  }
  declares(node, wrap, inSwitch) {
    const records = kids(node).filter(item => item.kind === 'CXXRecordDecl' || item.kind === 'EnumDecl');
    for (const item of records) this.declaration(item);
    const names = this.declared(node).filter(item => item.storageClass !== 'extern');
    const values = kids(node).filter(item => item.kind === 'VarDecl' || item.kind === 'DecompositionDecl');
    if (!values.length) return;
    const made = this.statement(
      node,
      'Decl',
      names.map(({ name }) => name),
      names
        .filter(item => !item.init && item.kind === 'VarDecl')
        .map(({ name }) => name)
        .join(',') || null,
      this.after(node),
    );
    // In a function with goto, or between the cases of a switch, a new object could not be jumped over.
    wrap(`::lab::s(${made});`, this.jumps || inSwitch ? '' : names.map(item => this.variable(item)).join(''));
    for (const item of values) if (!item.constexpr) this.values(kids(item), made);
  }
  caught(node) {
    const list = kids(node);
    const body = list.find(item => item.kind === 'CompoundStmt');
    const name = list.find(item => item.kind === 'VarDecl')?.name;
    if (!body) return;
    const { path, offset } = begin(body);
    const made = this.statement(node, 'Except', name ? [name] : [], null, offset);
    this.edit(
      path,
      offset + 1,
      `::lab::caught(${made}${name ? ',' + name : ''});${name ? this.variable(list.find(item => item.kind === 'VarDecl')) : ''}`,
      true,
    );
    this.compound(body);
  }
  simple(node, wrap) {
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
    const made = this.statement(node, name, names, more);
    wrap(`::lab::${name === 'Return' ? 'q' : 's'}(${made});`);
    if (node.kind === 'ReturnStmt') {
      const value = kids(node)[0];
      const own = inside(value);
      if (value && this.expressions && !this.template && written(value) && this.scalar(value)) {
        const { path, offset } = begin(value);
        this.edit(path, offset, '::lab::r(', true);
        this.edit(path, this.end(value), ')', false);
        this.depth++;
        this.values([value], made);
        this.depth--;
        return;
      }
      // An object that is returned by its name must keep it, or it would be copied.
      const direct = own?.kind === 'CXXConstructExpr' ? inside(kids(own)[0]) : own;
      if (direct?.kind === 'DeclRefExpr') {
        this.out.statements[made][6][1] = direct.referencedDecl?.name ?? null;
        return;
      }
      this.values(value ? [value] : [], made);
      return;
    }
    this.values([node], made);
    if (target && target.kind !== 'DeclRefExpr') {
      const [base, key] =
        target.kind === 'MemberExpr'
          ? [inside(kids(target)[0]), target.name]
          : /Subscript|OperatorCall/.test(target.kind)
            ? [inside(kids(target).at(target.kind === 'ArraySubscriptExpr' ? 0 : 1)), kids(target).at(-1)]
            : [null, null];
      if (base)
        this.out.changes[made] = [
          [this.numbers.get(base) ?? -1, typeof key === 'string' ? key : this.key(key)],
        ];
    }
  }

  // ---- Expressions
  scalar(node) {
    const type = typeOf(node);
    return (
      node.valueCategory === 'prvalue' &&
      (SCALAR.test(type) || /\*$/.test(type) || Object.hasOwn(this.out.enums, type.replace(/^.*::/, '')))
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
    if (this.expressions) for (const node of list) this.expression(node, statement);
  }
  around(node, call, number) {
    const { path, offset } = begin(node);
    this.edit(path, offset, `::lab::${call}(${number},`, true);
    this.edit(path, this.end(node), ')', false);
  }
  children(node, statement) {
    this.depth++;
    for (const child of kids(node)) this.expression(child, statement);
    this.depth--;
  }
  expression(node, statement) {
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
        const before = this.template;
        this.template ||= method !== own;
        this.callable(own, 'lambda');
        this.template = before;
      }
      return;
    }
    if (node.kind === 'VarDecl') {
      if (!node.constexpr) this.children(node, statement);
      return;
    }
    if (node.kind === 'DeclStmt') {
      for (const item of kids(node)) this.expression(item, statement);
      return;
    }
    if (node.kind === 'CXXRecordDecl' || node.kind === 'CompoundStmt') return;
    const plain = !this.template && written(node) && this.texts.has(begin(node).path);
    if (node.kind === 'CXXRewrittenBinaryOperator') {
      if (plain && this.scalar(node)) this.around(node, 'v', this.node(node, statement, 'Compare'));
      return;
    }
    if (plain) {
      const own =
        node.kind === 'ImplicitCastExpr' && node.castKind === 'LValueToRValue' ? inside(node) : null;
      if (own) {
        this.children(own, statement);
        const kids2 = kids(own);
        const base = inside(kids2[own.kind === 'CXXOperatorCallExpr' ? 1 : 0]);
        const [kind, detail] =
          own.kind === 'DeclRefExpr'
            ? ['Name', null]
            : own.kind === 'MemberExpr'
              ? ['Attribute', [this.numbers.get(base) ?? -1, own.name]]
              : own.kind === 'ArraySubscriptExpr' ||
                  (own.kind === 'CXXOperatorCallExpr' && kids2.length === 3)
                ? ['Subscript', [this.numbers.get(base) ?? -1, this.key(kids2.at(-1))]]
                : own.kind === 'UnaryOperator' && own.opcode === '*'
                  ? ['Deref', [this.numbers.get(base) ?? -1]]
                  : ['Value', null];
        if (
          own.referencedDecl?.kind === 'EnumConstantDecl' ||
          own.referencedDecl?.kind === 'NonTypeTemplateParmDecl'
        )
          return;
        const number = this.node(own, statement, kind, detail);
        this.numbers.set(own, number);
        this.around(own, 'v', number);
        return;
      }
      if (node.kind === 'CXXNewExpr') {
        this.children(node, statement);
        const number = this.node(node, statement, 'New');
        this.around(node, node.isArray ? 'made_array' : 'made', number);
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
        this.scalar(node) &&
        !(kind === 'UnaryOp' && /Literal$/.test(inside(kids(node)[0])?.kind ?? '')) &&
        !this.conversion(node) &&
        !this.arrow(node)
      ) {
        this.children(node, statement);
        const number = this.node(node, statement, kind);
        this.numbers.set(node, number);
        this.around(node, 'v', number);
        return;
      }
      // An object that is passed or asked to do something is read as well, without being copied.
      if (
        node.kind === 'DeclRefExpr' &&
        node.valueCategory === 'lvalue' &&
        /^(?:Var|ParmVar)Decl$/.test(node.referencedDecl?.kind ?? '') &&
        !/^(?:cin|cout|cerr|clog|endl)$/.test(node.referencedDecl.name) &&
        !this.scalarName(node) &&
        this.object
      ) {
        const number = this.node(node, statement, 'Name');
        this.numbers.set(node, number);
        this.around(node, 'l', number);
        return;
      }
    }
    // Where an object is copied or moved by its name, the name stays alone.
    const before = this.object;
    this.object =
      /^(?:CallExpr|CXXMemberCallExpr|CXXOperatorCallExpr|MemberExpr|ArraySubscriptExpr)$/.test(node.kind) ||
      (this.object && ['ImplicitCastExpr', 'ParenExpr'].includes(node.kind));
    this.children(node, statement);
    this.object = before;
  }
  scalarName(node) {
    const type = typeOf(node);
    return SCALAR.test(type) || /\*$/.test(type) || Object.hasOwn(this.out.enums, type.replace(/^.*::/, ''));
  }
  // The position of a call to operator-> ends with the arrow, before the name that follows.
  arrow(node) {
    return this.texts.get(begin(node).path).slice(0, this.end(node)).endsWith('->');
  }
  conversion(node) {
    const member = kids(node)[0];
    return node.kind === 'CXXMemberCallExpr' && /^operator /.test(inside(member)?.name ?? '');
  }
}
