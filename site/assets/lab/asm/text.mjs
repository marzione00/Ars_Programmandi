// The words of an assembly program and the values written in them, common to the assemblers of the
// laboratories.
import { it } from '../../common/i18n.mjs';

export const TEXT = 0x401000n;
export const DATA = 0x404000n;

const ESCAPES = { n: 10, t: 9, r: 13, 0: 0, a: 7, b: 8, f: 12, v: 11, e: 27 };
const utf8 = new TextEncoder();
// Tokens of one line: strings are kept whole with their bytes; the comment is dropped. style: nasm, gas (the
// GNU assembler with Intel syntax) or arm (the GNU assembler for AArch64, where # comes before a number).
export function tokens(line, style = 'nasm') {
  const gnu = style !== 'nasm';
  const arm = style === 'arm';
  if (arm) line = line.replace(/\/\*.*?\*\//g, ' ').replace(/^\s*#.*/, '');
  const out = [];
  let i = 0;
  while (i < line.length) {
    const c = line[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === ';') {
      if (gnu) {
        out.push({ t: ';' });
        i++;
        continue;
      }
      break;
    }
    if (gnu && ((c === '#' && !arm) || (c === '/' && line[i + 1] === '/'))) break;
    if (c === '#' && !arm) throw Error(it`In NASM i commenti cominciano con ; e non con #.`);
    // A character for the GNU assembler: a quotation mark, one character, and the second mark when there is one.
    if (gnu && c === "'") {
      const found = /^'(?:\\(?:x([0-9a-f]{1,2})|([0-7]{1,3})|(.))|(.))'?/isu.exec(line.slice(i));
      if (!found) throw Error(it`Virgolette non chiuse.`);
      const [all, hex, octal, escape, plain] = found;
      out.push({
        t: '"',
        quote: c,
        bytes: hex
          ? [parseInt(hex, 16)]
          : octal
            ? [parseInt(octal, 8) & 255]
            : escape && Object.hasOwn(ESCAPES, escape)
              ? [ESCAPES[escape]]
              : [...utf8.encode(escape ?? plain)],
      });
      i += all.length;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      const escapes = c === '`' || gnu;
      let j = i + 1;
      const bytes = [];
      for (;;) {
        if (j >= line.length) throw Error(it`Virgolette non chiuse.`);
        if (line[j] === c) break;
        if (escapes && line[j] === '\\') {
          const hex = /^x([0-9a-f]{1,2})/i.exec(line.slice(j + 1));
          const octal = /^[0-7]{1,3}/.exec(line.slice(j + 1));
          if (hex) {
            bytes.push(parseInt(hex[1], 16));
            j += hex[0].length + 1;
          } else if (octal) {
            bytes.push(parseInt(octal[0], 8) & 255);
            j += octal[0].length + 1;
          } else {
            bytes.push(
              ...(Object.hasOwn(ESCAPES, line[j + 1])
                ? [ESCAPES[line[j + 1]]]
                : utf8.encode(line[j + 1] ?? '')),
            );
            j += 2;
          }
        } else {
          const char = String.fromCodePoint(line.codePointAt(j));
          bytes.push(...utf8.encode(char));
          j += char.length;
        }
      }
      out.push({ t: '"', bytes, quote: c });
      i = j + 1;
      continue;
    }
    if (arm && /[#!=]/.test(c)) {
      out.push({ t: c });
      i++;
      continue;
    }
    // The GNU assembler can write 0f, 0d or 0e before a number with the point.
    const marked = gnu && /^0[fdeFDE]([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(?![\w.])/i.exec(line.slice(i));
    if (marked && !/[\w.]/.test(line[i - 1] ?? '')) {
      out.push({ t: marked[0], real: Number(marked[1]) });
      i += marked[0].length;
      continue;
    }
    // A number with the point, which .double and dq accept.
    const real = /^(?:\d[\d_]*\.\d*(?:e[+-]?\d+)?|\d+e[+-]?\d+|\.\d+(?:e[+-]?\d+)?)(?![\w.])/i.exec(
      line.slice(i),
    );
    if (real && !(real[0][0] === '.' && /[\w)]/.test(line[i - 1] ?? ''))) {
      out.push({ t: real[0], real: Number(real[0].replaceAll('_', '')) });
      i += real[0].length;
      continue;
    }
    const word = (
      arm
        ? /^(?:0x[0-9a-f_]+|[0-9][0-9a-z_]*|[.$_]?[a-z_.$\u00c0-\u024f][\w.$\u00c0-\u024f]*|<<|>>|[^\w\s])/iu
        : /^(?:0x[0-9a-f_]+|[0-9][0-9a-z_]*|[.$_@%]?[a-z_.$@?\u00c0-\u024f][\w.$@#~?\u00c0-\u024f]*|<<|>>|\/\/|%%|\$\$|[^\w\s])/iu
    ).exec(line.slice(i))[0];
    out.push({ t: word });
    i += word.length;
  }
  return out;
}
export function number(word, style = 'nasm') {
  const w = word.replaceAll('_', '').toLowerCase();
  if (/^0x[0-9a-f]+$/.test(w)) return BigInt(w);
  if (style === 'arm')
    return /^0b[01]+$/.test(w)
      ? BigInt(w)
      : /^0[0-7]+$/.test(w)
        ? BigInt('0o' + w.slice(1))
        : /^\d+$/.test(w)
          ? BigInt(w)
          : null;
  if (/^[0-9][0-9a-f]*h$/.test(w)) return BigInt('0x' + w.slice(0, -1));
  if (/^0b[01]+$/.test(w)) return BigInt(w);
  // For the GNU assembler 1b is the label 1: that comes before, and a number that begins with 0 is octal.
  if (style !== 'nasm')
    return /^\d+b$/.test(w)
      ? null
      : /^0[0-7]+$/.test(w)
        ? BigInt('0o' + w.slice(1))
        : /^\d+$/.test(w)
          ? BigInt(w)
          : null;
  if (/^[01]+[by]$/.test(w)) return BigInt('0b' + w.slice(0, -1));
  if (/^0[oq][0-7]+$/.test(w) || /^[0-7]+[oq]$/.test(w)) return BigInt('0o' + w.replace(/^0[oq]|[oq]$/g, ''));
  if (/^0y[01]+$/.test(w)) return BigInt('0b' + w.slice(2));
  if (/^(?:0[dt]\d+|\d+[dt])$/.test(w)) return BigInt(w.replace(/^0[dt]|[dt]$/g, ''));
  if (/^\d+$/.test(w)) return BigInt(w);
  return null;
}
function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let last = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const keep = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, last + (a[i - 1] === b[j - 1] ? 0 : 1));
      last = keep;
    }
  }
  return row[b.length];
}
export function nearest(word, names, limit = 2) {
  let best = null;
  let score = limit + 1;
  for (const name of names) {
    const d = distance(word, name);
    if (d < score) {
      score = d;
      best = name;
    }
  }
  return best && score <= Math.min(limit, Math.floor(word.length / 2)) ? best : null;
}

// Expressions: + - * / % & | ^ ~ << >> and parentheses over numbers, characters and labels. In NASM / %
// and >> work without sign, as in the other operations of the processor; // and %% take the sign.
const unsigned = value => BigInt.asUintN(64, value);
class Expression {
  constructor(list, symbols, { style, isRegister }) {
    this.list = list;
    this.i = 0;
    this.symbols = symbols;
    this.style = style;
    this.gnu = style !== 'nasm';
    this.isRegister = isRegister;
  }
  peek() {
    return this.list[this.i]?.t;
  }
  parse(level = 0) {
    const LEVELS = [['|'], ['^'], ['&'], ['<<', '>>'], ['+', '-'], ['*', '/', '%', '//', '%%']];
    if (level === LEVELS.length) return this.unary();
    let left = this.parse(level + 1);
    while (LEVELS[level].includes(this.peek())) {
      const op = this.list[this.i++].t;
      const right = this.parse(level + 1);
      if (['/', '%', '//', '%%'].includes(op) && right === 0n)
        throw Error(it`Divisione per zero nell’espressione.`);
      if ((op === '<<' || op === '>>') && (right < 0n || right > 64n))
        throw Error(it`Spostamento non valido nell’espressione.`);
      left = {
        '|': () => left | right,
        '^': () => left ^ right,
        '&': () => left & right,
        '<<': () => left << right,
        '>>': () => (this.gnu ? left : unsigned(left)) >> right,
        '+': () => left + right,
        '-': () => left - right,
        '*': () => left * right,
        '/': () => (this.gnu ? left / right : unsigned(left) / unsigned(right)),
        '%': () => (this.gnu ? left % right : unsigned(left) % unsigned(right)),
        '//': () => left / right,
        '%%': () => left % right,
      }[op]();
    }
    return left;
  }
  unary() {
    const token = this.list[this.i++];
    if (!token) throw Error(it`Manca un valore.`);
    if (token.t === '-') return -this.unary();
    if (token.t === '+') return this.unary();
    if (token.t === '~') return ~this.unary();
    if (token.t === '(') {
      const value = this.parse();
      if (this.list[this.i++]?.t !== ')') throw Error(it`Manca la parentesi chiusa.`);
      return value;
    }
    if (token.real !== undefined)
      throw Error(
        it`Un numero con la virgola si scrive nei dati, con ` +
          (this.gnu ? it`.double o .float` : it`dq o dd`) +
          '.',
      );
    if (token.t === '"') {
      if (!token.bytes.length || token.bytes.length > 8)
        throw Error(it`Qui serve un numero o un carattere, non una stringa.`);
      return token.bytes.reduceRight((n, b) => (n << 8n) | BigInt(b), 0n);
    }
    const value = number(token.t, this.style);
    if (value !== null) return value;
    if (this.isRegister(token.t.toLowerCase()))
      throw Error(it`Il registro ` + token.t + it` non può stare in questa espressione.`);
    if (!/^[\w.$@?~\u00c0-\u024f]+$/.test(token.t)) throw Error(it`Simbolo inatteso: ` + token.t);
    return this.symbols(token.t);
  }
}
// symbols(name): the value of a name; dialect: {style, isRegister(name)}.
export const calculate = (list, symbols, dialect) => {
  const e = new Expression(list, symbols, dialect);
  const value = e.parse();
  if (e.i < list.length)
    throw Error(it`Simbolo inatteso: ` + (list[e.i].t === '"' ? it`stringa` : list[e.i].t));
  return value;
};
export function split(list) {
  const parts = [[]];
  let depth = 0;
  for (const token of list) {
    if (token.t === '[' || token.t === '(') depth++;
    if (token.t === ']' || token.t === ')') depth--;
    if (token.t === ',' && !depth) parts.push([]);
    else parts.at(-1).push(token);
  }
  return parts.length === 1 && !parts[0].length ? [] : parts;
}
