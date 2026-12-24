// The instructions of WebAssembly for each line of a C++ program, read from the text that Clang writes when
// it is asked for the assembly of a program.
import { it } from '../../../common/i18n.mjs';

// A name as the compiler writes it, for example _ZNSt3__16vectorIiE9push_backEOi, as the program calls it.
function plainName(name) {
  if (!name.startsWith('_Z')) return { __original_main: 'main' }[name] ?? name;
  const parts = [];
  let at = name.startsWith('_ZN') ? 3 : 2;
  const nested = at === 3;
  for (; at < name.length;) {
    const length = /^\d+/.exec(name.slice(at));
    if (length) {
      at += length[0].length;
      const word = name.substr(at, Number(length[0]));
      at += word.length;
      if (!/^__\d*$|^_GLOBAL/.test(word)) parts.push(word);
      if (!nested) break;
    } else if (name.startsWith('St', at)) {
      parts.push('std');
      at += 2;
    } else if (/^[KVRO]/.test(name.slice(at)) && !parts.length) {
      at++;
    } else if (/^S[a-z]/.test(name.slice(at))) {
      parts.push(
        {
          Ss: 'std::string',
          Sa: 'std::allocator',
          Sb: 'std::basic_string',
          Si: 'std::istream',
          So: 'std::ostream',
          Sd: 'std::iostream',
        }[name.substr(at, 2)] ?? 'std',
      );
      at += 2;
    } else if (name[at] === 'I') {
      // The arguments of a template: they end where the parentheses that they open are closed again.
      let depth = 0;
      for (; at < name.length;) {
        const word = /^\d+/.exec(name.slice(at));
        if (word) {
          at += word[0].length + Number(word[0]);
          continue;
        }
        if (/[INXJZFL]/.test(name[at])) {
          depth++;
        } else if (name[at] === 'E') {
          depth--;
          if (!depth) {
            at++;
            break;
          }
        }
        at++;
      }
      if (!nested) break;
    } else if (name[at] === 'B') {
      at++;
      const tag = /^\d+/.exec(name.slice(at));
      at += tag ? tag[0].length + Number(tag[0]) : 0;
    } else if (/^C\d/.test(name.slice(at))) {
      parts.push(parts.at(-1) ?? it`costruttore`);
      at += 2;
    } else if (/^D\d/.test(name.slice(at))) {
      parts.push('~' + (parts.at(-1) ?? ''));
      at += 2;
    } else if (OPERATORS[name.substr(at, 2)]) {
      parts.push('operator' + OPERATORS[name.substr(at, 2)]);
      at += 2;
      if (!nested) break;
    } else {
      break;
    }
  }
  return (
    parts
      .join('::')
      .replace(/^std::(?:std::)+/, 'std::')
      .replace(/\bbasic_(string|ostream|istream)\b/g, '$1') || name
  );
}
const OPERATORS = {
  nw: ' new',
  na: ' new[]',
  dl: ' delete',
  da: ' delete[]',
  pl: '+',
  mi: '-',
  ml: '*',
  dv: '/',
  rm: '%',
  eq: '==',
  ne: '!=',
  lt: '<',
  gt: '>',
  le: '<=',
  ge: '>=',
  ss: '<=>',
  nt: '!',
  aa: '&&',
  oo: '||',
  aS: '=',
  pL: '+=',
  mI: '-=',
  mL: '*=',
  dV: '/=',
  pp: '++',
  mm: '--',
  ls: '<<',
  rs: '>>',
  cl: '()',
  ix: '[]',
  pt: '->',
  de: '*',
  cv: it` di conversione`,
  an: '&',
  or: '|',
  eo: '^',
  co: '~',
  cm: ',',
};

// The names of the variables of each function, by their distance from the start of its frame in the stack, as
// the compiler tells them to those who look for errors. base: the variable of WebAssembly that holds the frame.
function framesOf(rows) {
  const texts = new Map();
  const frames = new Map();
  let label = '';
  let frame = null;
  let place = null;
  let bytes = null;
  for (const row of rows) {
    const text = /^(\.Linfo_string\d+):/.exec(row);
    if (text) {
      label = text[1];
      continue;
    }
    if (label) {
      const said = /^\t\.asciz\t"(.*)"/.exec(row);
      if (said) texts.set(label, said[1]);
      label = '';
      continue;
    }
    if (bytes) {
      const value = /^\t\.(?:int8\t(\d+)|(asciz|ascii)\t"(.*)")$/.exec(row);
      if (value) {
        bytes.push(
          ...(value[1] ? [Number(value[1])] : [...octets(value[3]), ...(value[2] === 'asciz' ? [0] : [])]),
        );
        continue;
      }
      const [kind, ...rest] = bytes;
      if (kind === 145) place = distance(rest);
      else if (frame && kind === 237 && !rest[0] && place === undefined && frame.base < 0)
        frame.base = rest[1];
      bytes = null;
    }
    if (row.includes('DW_TAG_')) {
      place = null;
      if (!/DW_TAG_(?:variable|formal_parameter)/.test(row)) place = null;
      continue;
    }
    const start = /^\t\.int32\t(\.Lfunc_begin\d+)\s+# DW_AT_low_pc/.exec(row);
    if (start) {
      frame = { base: -1, names: new Map() };
      frames.set(start[1], frame);
      continue;
    }
    if (row.includes('# DW_AT_frame_base')) {
      bytes = [];
      place = undefined;
      continue;
    }
    if (row.includes('# DW_AT_location')) {
      bytes = [];
      place = null;
      continue;
    }
    const name = typeof place === 'number' && /^\t\.int32\t(\.Linfo_string\d+)\s+# DW_AT_name/.exec(row);
    if (name && frame && !frame.names.has(place)) {
      frame.names.set(place, name[1]);
      place = null;
    }
  }
  return { frames, texts };
}
// The bytes of a text of the assembler: the unusual ones are written with three digits in base eight.
const octets = text =>
  [...text.matchAll(/\\([0-7]{3})|\\(.)|(.)/gs)].map(([, code, escape, plain]) =>
    code
      ? parseInt(code, 8)
      : escape
        ? ({ n: 10, t: 9, r: 13, b: 8, f: 12 }[escape] ?? escape.charCodeAt(0))
        : plain.charCodeAt(0),
  );
// A number written seven bits at a time, with its sign.
function distance(bytes) {
  let value = 0;
  bytes.forEach((byte, k) => {
    value += (byte & 127) * 2 ** (7 * k);
  });
  return bytes.at(-1) & 64 ? value - 2 ** (7 * bytes.length) : value;
}
const real = text => {
  const found = /^(-?)0x([\da-f]+)(?:\.([\da-f]*))?p([+-]?\d+)$/i.exec(text);
  if (!found) return text;
  const [, sign, whole, part = '', power] = found;
  return sign + String(parseInt(whole + part, 16) * 2 ** (Number(power) - 4 * part.length));
};

// text: the answer of the compiler. paths: the files of the program. Gives for each function
// [path, title, [[line, column, name, argument], …]].
export function instructions(text, paths) {
  const lines = text.split('\n');
  const { frames, texts } = framesOf(lines);
  const files = new Map();
  const strings = new Map();
  const found = [];
  let rows = null;
  let where = [0, 0];
  let path = '';
  let label = '';
  let current = null;
  let before = [];
  for (const row of lines) {
    const said = /^\t\.asciz\t"((?:\\.|[^"\\])*)"/.exec(row);
    if (said && label.startsWith('.L.str')) strings.set(label, said[1]);
    const title = /^(\.L\.str[\w.]*):/.exec(row);
    if (title) label = title[1];
    else if (!row.startsWith('\t.asciz')) label = '';
  }
  for (const row of lines) {
    const begins = /^(\.Lfunc_begin\d+):/.exec(row);
    if (begins) {
      if (current) current.frame = frames.get(begins[1]);
      continue;
    }
    if (/^[\w$.]+:/.test(row) && !row.startsWith('.L')) {
      label = row.slice(0, row.indexOf(':'));
      current = { label, rows: [], own: '', frame: null };
      rows = current.rows;
      where = [0, 0];
      path = '';
      before = [];
      continue;
    }
    const [, name, rest = ''] = /^\t([.\w]+)\s*(.*)$/.exec(row) ?? [];
    if (!name) continue;
    if (name === '.file') {
      const item = /^(\d+)\s+(?:"([^"]*)"\s+)?"([^"]*)"/.exec(rest);
      if (item) {
        const full = ((item[2] ?? '') + '/' + item[3]).replace(/^\/+/, '').replace(/^\.\//, '');
        files.set(item[1], paths.find(known => known === full) ?? '');
      }
      continue;
    }
    if (name === '.loc') {
      const [file, line, column] = rest.split(/\s+/);
      path = files.get(file) ?? '';
      where = [Number(line), Number(column)];
      if (current && path && !current.own && current.rows === rows) current.own = path;
      continue;
    }
    if (name === '.functype' && current && rest.startsWith(label + ' ')) {
      found.push(current);
      continue;
    }
    if (name === 'end_function') {
      rows = null;
      current = null;
      continue;
    }
    if (!rows || name.startsWith('.') || !path || !where[0]) continue;
    const said = rest
      .replace(/\s*#.*$/, '')
      .trim()
      .replace(/:p2align=\d+$/, '');
    const { names, base = -1 } = current.frame ?? {};
    const own = place => texts.get(names?.get(place)) ?? '';
    const [one, two] = before;
    let argument = said;
    const initial = /^\.L__const\.(?:.*\.)?(\w+)(?:\+\d+)?$/.exec(said);
    if (initial) argument = it`valore iniziale di ` + initial[1];
    else if (/^(?:return_)?call|^global/.test(name)) argument = plainName(said.split(/[\s@]/)[0]);
    else if (/^f\d\d\.const$/.test(name)) argument = real(said);
    else if (name === 'local.get' && Number(said) === base) argument = 'stack';
    else if (
      /\.(?:load|store)/.test(name) &&
      /^\d+$/.test(said) &&
      ((two?.[2] === 'local.get' && two[3] === 'stack') || /store/.test(name))
    )
      argument = own(Number(said)) || said;
    else if (name === 'i32.const' && /^\.L\.str/.test(said)) argument = `"${strings.get(said) ?? ''}"`;
    else if (name === 'i32.const' && /^_Z/.test(said)) argument = plainName(said);
    // The address of a variable: the frame and the distance, added.
    if (
      name === 'i32.add' &&
      one?.[2] === 'local.get' &&
      one[3] === 'stack' &&
      two?.[2] === 'i32.const' &&
      own(Number(two[3]))
    )
      two[3] = '&' + own(Number(two[3]));
    const made = [where[0], Math.max(0, where[1] - 1), name, argument];
    rows.push(made);
    before = [two, made];
  }
  return found
    .filter(({ own, rows }) => own && rows.length)
    .map(({ own, label, rows }) => [own, plainName(label), rows]);
}
