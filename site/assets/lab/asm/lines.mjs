// The lines of an assembly program in the order in which the assembler reads them: macros written out,
// repetitions repeated, conditions decided, other files of the project included. NASM and the GNU assembler
// have different words for the same things. A line that comes from a macro keeps the number of the line of the
// macro where it is written, as a function does; one of an included file has the number of the line that includes it.
import { both, it } from '../../common/i18n.mjs';

const MOST = 20000;
const DEEPEST = 64;
const LONGEST = 20000;

// Pieces of a line outside its strings are changed by change(piece).
const outside = (text, change) =>
  text.replace(/"[^"]*"|'[^']*'|[^"']+|./gs, part =>
    part.length > 1 && /^["']/.test(part) ? part : change(part),
  );
// The arguments of a macro: commas divide them, but for those between quotes, parentheses or braces.
function pieces(text, blanks = false) {
  const out = [];
  let depth = 0;
  let quote = '';
  let now = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      now += c;
      if (c === quote) quote = '';
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      now += c;
      continue;
    }
    if ('([{'.includes(c)) depth++;
    if (')]}'.includes(c)) depth--;
    if (
      !depth &&
      (c === ',' ||
        (blanks &&
          /\s/.test(c) &&
          now.trim() &&
          !/^\s*[,+\-*/&|]|^\s*$/.test(text.slice(i)) &&
          !/[+\-*/&|]\s*$/.test(now)))
    ) {
      out.push(now.trim());
      now = '';
      continue;
    }
    now += c;
  }
  if (now.trim() || out.length) out.push(now.trim());
  return out.map(part => (/^\{.*\}$/s.test(part) ? part.slice(1, -1).trim() : part));
}

export class Lines {
  // gnu: which assembler. mark: how a comment begins, as a regular expression. file(name): the text of a file of the
  // project, or undefined. value(text): an expression. known(name): whether a name has been defined. fail(message).
  constructor(source, { gnu, mark, file, value, known, fail }) {
    Object.assign(this, { gnu, mark, file, value, known, fail });
    this.macros = new Map();
    this.functions = new Map();
    this.count = 0;
    this.calls = 0;
    this.line = 0;
    this.stack = [{ rows: this.rows(source), at: 0, line: null }];
    this.conditions = [];
  }
  // Comments on several lines become spaces; a backslash at the end joins a line of NASM with the next one.
  rows(text) {
    if (this.gnu)
      text = text.replace(/"(?:\\.|[^"\\\n])*"?|\/\*[\s\S]*?\*\//g, part =>
        part[0] === '"' ? part : part.replace(/[^\n]/g, ' '),
      );
    const rows = text.split('\n');
    if (!this.gnu)
      for (let i = rows.length - 2; i >= 0; i--)
        if (/\\\s*$/.test(rows[i]) && !/;/.test(rows[i])) {
          rows[i] = rows[i].replace(/\\\s*$/, ' ') + rows[i + 1];
          rows[i + 1] = '';
        }
    return rows;
  }
  // The same rows more times, one after the other.
  repeat(copies, more = {}) {
    if (copies.reduce((sum, rows) => sum + rows.length, 0) > MOST) this.fail(it`Programma troppo lungo.`);
    this.push(copies.flat(), null, more);
  }
  push(rows, line = null, more = {}) {
    if (this.stack.length > DEEPEST) this.fail(it`Le macro si richiamano troppe volte una dentro l’altra.`);
    this.stack.push({ rows, at: 0, line, ...more });
  }
  // The next row as it is written, with the number of its line in the program.
  raw() {
    for (;;) {
      const top = this.stack.at(-1);
      if (!top) return null;
      if (top.at >= top.rows.length) {
        this.stack.pop();
        continue;
      }
      const row = top.rows[top.at++];
      const [text, line] = Array.isArray(row) ? row : [row, top.line ?? top.at];
      this.line = line;
      return { text, line };
    }
  }
  // The rows up to the word that closes a block, blocks of the same kind inside it included.
  block(opens, closes, name) {
    const out = [];
    const from = this.line;
    let depth = 1;
    for (;;) {
      const row = this.raw();
      if (!row) {
        this.line = from;
        this.fail(it`${name}: manca la riga che chiude il blocco.`);
      }
      const word = this.word(row.text);
      if (opens.test(word)) depth++;
      else if (closes.test(word) && !--depth) return out;
      out.push([row.text, row.line]);
    }
  }
  word(text) {
    return /^\s*(?:[\w.$@?]+:\s*)?([%.]?[a-z]\w*)/i.exec(text)?.[1].toLowerCase() ?? '';
  }
  rest(text) {
    return this.bare(text)
      .replace(/^\s*[%.]?\w+\s*/, '')
      .trim();
  }
  bare(text) {
    const found = new RegExp(`^(?:"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|(?!${this.mark}).)*`, 's').exec(
      text,
    );
    return found ? found[0] : text;
  }

  // The next line for the assembler: {text, line}, or null at the end.
  next() {
    for (;;) {
      const row = this.raw();
      if (!row) {
        if (this.conditions.length) {
          this.line = this.conditions[0].line;
          this.conditions = [];
          this.fail(it`Manca la riga che chiude la condizione: ` + (this.gnu ? '.endif' : '%endif') + '.');
        }
        return null;
      }
      if (++this.count > MOST) this.fail(it`Programma troppo lungo.`);
      if (row.text.length > LONGEST) this.fail(it`Riga troppo lunga.`);
      const word = this.word(row.text);
      const directive = word.replace(/^[%.]/, '');
      const own = this.gnu ? word.startsWith('.') : word.startsWith('%');
      if (own && /^(?:if|elif|else|endif)/.test(directive) && this.condition(directive, row)) continue;
      if (this.conditions.some(item => !item.now)) continue;
      if (own && this.directive(directive, row)) continue;
      const text = this.functions.size ? this.functional(row.text) : row.text;
      if (this.macros.size && this.call(text, row.line)) continue;
      return { text, line: row.line };
    }
  }

  // ---- Conditions
  condition(word, { text, line }) {
    const rest = this.rest(text);
    const { conditions } = this;
    const last = conditions.at(-1);
    const outer = conditions.slice(0, word.startsWith('if') ? undefined : -1).every(item => item.now);
    const test = () => {
      const kind = word.replace(/^(?:else|el)?if/, '');
      const both = pieces(rest);
      if (/^n?def/.test(kind)) return this.defined(rest.split(/[\s,(]/)[0]) !== kind.startsWith('n');
      if (kind === 'macro' || kind === 'nmacro')
        return this.macros.has(rest.split(/\s/)[0]) === (kind === 'macro');
      if (/^n?(?:c|id|idn|idni|eqs|es)$/.test(kind))
        return (
          (both[0]?.replace(/^(['"])(.*)\1$/, '$2') === both[1]?.replace(/^(['"])(.*)\1$/, '$2')) !==
          kind.startsWith('n')
        );
      if (kind === 'b' || kind === 'empty') return !rest;
      if (kind === 'nb' || kind === 'nempty') return Boolean(rest);
      if (kind === 'num' || kind === 'nnum') return /^[+-]?\d/.test(rest) === (kind === 'num');
      const value = this.compare(rest);
      return (
        {
          '': value !== 0n,
          n: value === 0n,
          eq: value === 0n,
          ne: value !== 0n,
          lt: value < 0n,
          le: value <= 0n,
          gt: value > 0n,
          ge: value >= 0n,
        }[kind] ??
        this.fail(it`La condizione ${this.gnu ? '.' : '%'}${word} non è disponibile nel simulatore.`)
      );
    };
    if (word.startsWith('if')) {
      const now = outer && test();
      conditions.push({ now, done: now, line });
      return true;
    }
    if (!last) this.fail(it`${this.gnu ? '.' : '%'}${word} senza la condizione che lo apre.`);
    if (word === 'endif') {
      conditions.pop();
    } else if (word === 'else') {
      last.now = outer && !last.done;
      last.done = true;
    } else {
      last.now = outer && !last.done && test();
      last.done ||= last.now;
    }
    return true;
  }
  defined(name) {
    return this.macros.has(name) || this.functions.has(name) || this.known(name);
  }
  // Comparisons, which an ordinary expression of the assembler does not have.
  compare(text) {
    const either = text.split(/\|\|/);
    if (either.length > 1) return either.some(part => this.compare(part)) ? 1n : 0n;
    const both = text.split(/&&/);
    if (both.length > 1) return both.every(part => this.compare(part)) ? 1n : 0n;
    const found = /^(.*?[^<>=!])(==|!=|<>|<=|>=|=(?!=)|<(?!<)|>(?!>))(?![<>=])(.*)$/s.exec(
      text.replace(/<<|>>/g, mark => (mark === '<<' ? '\u0001' : '\u0002')),
    );
    const back = part => part.replaceAll('\u0001', '<<').replaceAll('\u0002', '>>');
    if (!found) return this.value(text);
    const a = this.value(back(found[1]));
    const b = this.value(back(found[3]));
    return {
      '==': a === b,
      '=': a === b,
      '!=': a !== b,
      '<>': a !== b,
      '<=': a <= b,
      '>=': a >= b,
      '<': a < b,
      '>': a > b,
    }[found[2]]
      ? 1n
      : 0n;
  }

  // ---- Directives. Returns whether the row has been used.
  directive(word, { text, line }) {
    const rest = this.rest(text);
    if (word === 'include') {
      const name = /^["'`<]?([^"'`>]+)/.exec(rest)?.[1]?.trim() ?? '';
      const found = this.file(name);
      if (found === undefined)
        this.fail(
          it`Il file «${name}» non è nel progetto: caricalo dalla scheda File, nella stessa cartella del programma.`,
        );
      this.push(this.rows(found), line, { name });
      return true;
    }
    if (this.gnu) {
      if (word === 'macro') {
        const [, name, given] = /^([\w.$]+)\s*,?\s*(.*)$/s.exec(rest) ?? [];
        if (!name) this.fail(it`.macro richiede un nome.`);
        const parameters = pieces(given.replace(/\s*=\s*/g, '='), true).map(part => {
          const [, label, kind, start] = /^([\w$]+)(?::(req|vararg))?(?:=(.*))?$/s.exec(part) ?? [];
          if (!label) this.fail(it`Il parametro «${part}» della macro non è valido.`);
          return { label, kind, start: start ?? '' };
        });
        this.macros.set(name, { parameters, rows: this.block(/^\.macro$/, /^\.endm(?:acro)?$/, '.macro') });
        return true;
      }
      if (word === 'rept') {
        if (/^\S+\s+\.\w/.test(rest)) return false;
        const rows = this.block(/^\.(?:rept|irpc?)$/, /^\.endr$/, '.rept');
        const n = this.times(rest);
        if (n * rows.length > MOST) this.fail(it`Programma troppo lungo.`);
        this.repeat(Array(n).fill(rows));
        return true;
      }
      if (word === 'irp' || word === 'irpc') {
        const [label, ...values] = pieces(rest, word === 'irp');
        const rows = this.block(/^\.(?:rept|irpc?)$/, /^\.endr$/, '.' + word);
        this.repeat(
          (word === 'irp' ? values : [...(values[0] ?? '')]).map(value =>
            rows.map(([row, at]) => [this.fill(row, { [label]: value }), at]),
          ),
        );
        return true;
      }
      if (word === 'purgem') {
        this.macros.delete(rest);
        return true;
      }
      if (word === 'end') {
        this.stack.length = 0;
        return true;
      }
      return word === 'altmacro' || word === 'noaltmacro' || word === 'exitm';
    }
    if (word === 'macro' || word === 'imacro') {
      const [, name, low, , high, starts] = /^(\S+)\s+(\d+)(-(\d+|\*))?\+?\s*(.*)$/s.exec(rest) ?? [];
      if (!name)
        this.fail(it`%macro richiede un nome e il numero dei parametri, per esempio: %macro stampa 2`);
      const made = {
        low: Number(low),
        high: high === '*' ? Infinity : Number(high ?? low),
        greedy: /^\S+\s+\d+(?:-(?:\d+|\*))?\+/.test(rest),
        starts: pieces(starts ?? ''),
        rows: this.block(/^%i?macro$/, /^%endmacro$|^%endm$/, '%macro'),
      };
      this.macros.set(name, [...(this.macros.get(name) ?? []), made]);
      if (word === 'imacro') this.macros.set(name.toLowerCase(), this.macros.get(name));
      return true;
    }
    if (word === 'rep') {
      const rows = this.block(/^%rep$/, /^%endrep$/, '%rep');
      const n = this.times(rest);
      if (n * rows.length > MOST) this.fail(it`Programma troppo lungo.`);
      this.repeat(Array(n).fill(rows), { repeated: true, conditions: this.conditions.length });
      return true;
    }
    if (word === 'exitrep') {
      while (this.stack.length && !this.stack.at(-1).repeated) this.stack.pop();
      this.conditions.length = Math.min(this.conditions.length, this.stack.pop()?.conditions ?? 0);
      return true;
    }
    if (word === 'unmacro') {
      this.macros.delete(rest.split(/\s/)[0]);
      return true;
    }
    if (word === 'define' || word === 'xdefine' || word === 'idefine') {
      const found = /^([^\s(]+)\(([^)]*)\)\s*(.*)$/s.exec(rest);
      if (!found) return false;
      this.functions.set(found[1], { names: pieces(found[2]), body: found[3] });
      return true;
    }
    return (
      ['push', 'pop', 'line', 'warning', 'use', 'pragma'].includes(word) ||
      (word === 'error' && this.fail(rest.replace(/^["']|["']$/g, '')))
    );
  }
  times(text) {
    const n = Number(this.value(text));
    if (!(n >= 0 && n <= MOST)) this.fail(it`Numero di ripetizioni non valido.`);
    return n;
  }

  // ---- Calls
  call(text, line) {
    const code = this.bare(text);
    const found = /^(\s*[\w.$@?]+:)?\s*([^\s:]+)(?:\s+(.*))?$/s.exec(code);
    if (!found) return false;
    const [, label, name, given = ''] = found;
    const macro = this.macros.get(name) ?? (this.gnu ? undefined : this.macros.get(name.toLowerCase()));
    if (!macro || /^\s*(?:equ\b|=|:)/i.test(given)) return false;
    const number = ++this.calls;
    let rows;
    if (this.gnu) {
      const values = Object.fromEntries(macro.parameters.map(({ label: key, start }) => [key, start]));
      const args = pieces(given, true);
      let at = 0;
      for (const [i, part] of args.entries()) {
        const named = /^([\w$]+)\s*=(?!=)\s*(.*)$/s.exec(part);
        if (named && Object.hasOwn(values, named[1])) {
          values[named[1]] = named[2];
          continue;
        }
        const target = macro.parameters[at++];
        if (!target)
          this.fail(
            it`La macro ${name} riceve ${macro.parameters.length} argomenti, qui ce ne sono ${args.length}.`,
          );
        if (target.kind === 'vararg') {
          values[target.label] = args.slice(i).join(', ');
          break;
        }
        values[target.label] = /^"[^"]*"$/.test(part) ? part.slice(1, -1) : part;
      }
      const missing = macro.parameters.find(({ label: key, kind }) => kind === 'req' && !values[key]);
      if (missing) this.fail(it`Alla macro ${name} manca l’argomento ${missing.label}.`);
      rows = macro.rows.map(([row, at]) => [this.fill(row, values, number), at]);
    } else {
      const args = pieces(given);
      const made = macro.find(
        ({ low, high, greedy }) => args.length >= low && (args.length <= high || greedy),
      );
      if (!made) {
        const wanted = macro
          .map(({ low, high }) =>
            high === Infinity ? it`almeno ${low}` : low === high ? low : it`da ${low} a ${high}`,
          )
          .join(both(' o ', ' or '));
        this.fail(it`La macro ${name} riceve ${wanted} argomenti, qui ce ne sono ${args.length}.`);
      }
      if (made.greedy && args.length > made.low)
        args.splice(made.low - 1, Infinity, args.slice(made.low - 1).join(','));
      const all = [...args];
      for (let i = args.length; i < made.high && made.starts[i - made.low] !== undefined; i++)
        all.push(made.starts[i - made.low]);
      rows = made.rows.map(([row, at]) => [
        row
          .replace(/%%([\w$]+)/g, (_, own) => `..@${number}.${own}`)
          .replace(/%\{(-?\d+)\}|%(\d+)/g, (_, braced, plain) => {
            const n = Number(braced ?? plain);
            return n === 0 ? String(args.length) : (all[n - 1] ?? '');
          })
          .replace(/\s*%\+\s*/g, ''),
        at,
      ]);
    }
    this.push(rows);
    if (label) this.push([[label, line]]);
    return true;
  }
  // The parameters of a macro of the GNU assembler: \name, \@ is the number of the call, \() is nothing.
  fill(row, values, number = 0) {
    return row.replace(/\\(?:\(\)|(@)|([\w$]+))/g, (all, at, name) =>
      at ? String(number) : name === undefined ? '' : Object.hasOwn(values, name) ? values[name] : all,
    );
  }
  // %define with parameters.
  functional(text) {
    let out = text;
    for (let turn = 0; turn < 20; turn++) {
      let changed = false;
      for (const [name, { names, body }] of this.functions) {
        const at = new RegExp(`(?<![\\w.$@?])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\(`).exec(
          this.bare(out),
        );
        if (!at) continue;
        let depth = 1;
        let end = at.index + at[0].length;
        for (; end < out.length && depth; end++) {
          if (out[end] === '(') depth++;
          if (out[end] === ')') depth--;
        }
        const args = pieces(out.slice(at.index + at[0].length, end - 1));
        const values = Object.fromEntries(names.map((key, i) => [key, args[i] ?? '']));
        out =
          out.slice(0, at.index) +
          outside(body, part =>
            part.replace(/[A-Za-z_][\w$]*/g, word => (Object.hasOwn(values, word) ? values[word] : word)),
          ) +
          out.slice(end);
        changed = true;
      }
      if (!changed) break;
    }
    return out;
  }
}
