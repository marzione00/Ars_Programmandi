// The functions of the library of C that a program in assembly calls most often. A call to one of them is a single
// step: its instructions are not those of the user. Arguments, answer and effects are the ones of the real
// library; the registers that a function may change are changed, because a program must not count on them.
import { it } from '../../i18n.mjs';

// Where a program finds them: a table in front of its instructions, as a linker makes it.
export const LIBRARY = 0x400100n;
const M64 = (1n << 64n) - 1n;
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const int = value => BigInt.asIntN(32, value);
const long = value => BigInt.asIntN(64, value);
const doubles = new DataView(new ArrayBuffer(8));
export const toDouble = bits => {
  doubles.setBigUint64(0, BigInt.asUintN(64, bits));
  return doubles.getFloat64(0);
};
export const fromDouble = value => {
  doubles.setFloat64(0, value);
  return doubles.getBigUint64(0);
};
export const toSingle = bits => {
  doubles.setUint32(0, Number(bits & 0xffffffffn));
  return doubles.getFloat32(0);
};
export const fromSingle = value => {
  doubles.setFloat32(0, value);
  return BigInt(doubles.getUint32(0));
};

// ---- printf
function exponent(value, digits, letter) {
  const [base, power] = value.toExponential(digits).split('e');
  return base + letter + power[0] + power.slice(1).padStart(2, '0');
}
function fixed(value, digits) {
  if (Math.abs(value) < 1e21) return value.toFixed(Math.min(100, digits));
  return BigInt(value).toString() + (digits ? '.' + '0'.repeat(digits) : '');
}
function floating(value, type, digits, flags) {
  const upper = /[A-Z]/.test(type);
  const kind = type.toLowerCase();
  let out;
  if (!Number.isFinite(value)) {
    out = Number.isNaN(value) ? 'nan' : 'inf';
  } else {
    const size = Math.abs(value);
    if (kind === 'f') {
      out = fixed(size, digits);
    } else if (kind === 'e') {
      out = exponent(size, digits, 'e');
    } else {
      const wanted = digits || 1;
      const power = size ? Number(size.toExponential(wanted - 1).split('e')[1]) : 0;
      out = power < -4 || power >= wanted ? exponent(size, wanted - 1, 'e') : fixed(size, wanted - 1 - power);
      if (!flags.includes('#') && out.includes('.')) out = out.replace(/\.?0+(?=e|$)/, '');
    }
  }
  return [
    value < 0 || Object.is(value, -0) ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '',
    upper ? out.toUpperCase() : out,
  ];
}
// next(): the next whole argument; real(): the next one with the point. Returns the text.
export function format(pattern, { next, real, text }) {
  let out = '';
  for (const part of pattern.matchAll(
    /%([-+ #0]*)(\*|\d+)?(?:\.(\*|\d*))?(hh|h|ll|l|z|j|t|L)?([diuoxXcspfFeEgGaAn%])|[^%]+|%/gs,
  )) {
    let [all, flags, width, precision, size, type] = part;
    if (type === undefined) {
      out += all;
      continue;
    }
    if (type === '%') {
      out += '%';
      continue;
    }
    if (width === '*') {
      const n = Number(int(next()));
      width = Math.abs(n);
      if (n < 0) flags += '-';
    } else {
      width = Number(width ?? 0);
    }
    if (precision === '*') {
      const n = Number(int(next()));
      precision = n < 0 ? undefined : n;
    } else if (precision !== undefined) {
      precision = Number(precision || 0);
    }
    let sign = '';
    let body = '';
    const bits = { hh: 8, h: 16, l: 64, ll: 64, z: 64, j: 64, t: 64 }[size] ?? 32;
    if (type === 'n') {
      next();
      continue;
    }
    if ('di'.includes(type)) {
      const value = BigInt.asIntN(bits, next());
      sign = value < 0n ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '';
      body = (value < 0n ? -value : value).toString();
    } else if ('uoxX'.includes(type)) {
      const value = BigInt.asUintN(bits, next());
      body = value.toString({ u: 10, o: 8, x: 16, X: 16 }[type]);
      if (type === 'X') body = body.toUpperCase();
      if (flags.includes('#') && value) sign = { o: '0', x: '0x', X: '0X', u: '' }[type];
    } else if (type === 'c') {
      body = String.fromCharCode(Number(next() & 0xffn));
    } else if (type === 'p') {
      const value = next() & M64;
      body = value ? '0x' + value.toString(16) : '(nil)';
    } else if (type === 's') {
      const at = next();
      body = at ? text(at) : '(null)';
      if (precision !== undefined) body = body.slice(0, precision);
    } else if ('aA'.includes(type)) {
      body = String(real());
    } else {
      [sign, body] = floating(real(), type, precision ?? 6, flags);
    }
    if ('diuoxX'.includes(type) && precision !== undefined) {
      body = body.padStart(precision, '0');
      if (precision === 0 && /^0$/.test(body)) body = '';
    }
    const zeros =
      flags.includes('0') &&
      !flags.includes('-') &&
      (precision === undefined || (/[a-z]/i.test(type) && 'fFeEgG'.includes(type))) &&
      !'csp'.includes(type) &&
      !/^(?:nan|inf)$/i.test(body);
    if (zeros) body = body.padStart(width - sign.length, '0');
    out += flags.includes('-') ? (sign + body).padEnd(width) : (sign + body).padStart(width);
  }
  return out;
}
// ---- scanf. Returns {count, used, values: [[kind, value]]}, or null when it needs more characters.
export function scan(pattern, input, closed) {
  let at = 0;
  let count = 0;
  const values = [];
  const blank = () => {
    while (at < input.length && /\s/.test(input[at])) at++;
  };
  const short = () => at >= input.length && !closed;
  for (const [all, skip, width, size, type, set] of pattern.matchAll(
    /%(\*)?(\d+)?(hh|h|ll|l|z|L)?(?:([diuxXofeEgGscn%])|\[(\^?\]?[^\]]*)\])|\s+|[^%\s]+/g,
  )) {
    if (type === undefined && set === undefined) {
      if (/^\s/.test(all)) {
        blank();
        continue;
      }
      for (const c of all) {
        if (short()) return null;
        if (input[at] !== c) return { count, used: at, values };
        at++;
      }
      continue;
    }
    if (type === '%') {
      blank();
      if (input[at] !== '%') return { count, used: at, values };
      at++;
      continue;
    }
    if (type !== 'c' && set === undefined) blank();
    if (short()) return null;
    const most = width ? Number(width) : type === 'c' ? 1 : Infinity;
    const rest = input.slice(at, most === Infinity ? undefined : at + most);
    const rule =
      set !== undefined
        ? new RegExp('^[' + set.replace(/\\/g, '\\\\').replace(/^(\^?)\]/, '$1\\]') + ']+')
        : ({
            d: /^[+-]?\d+/,
            i: /^[+-]?(?:0x[\da-f]+|\d+)/i,
            u: /^[+-]?\d+/,
            x: /^(?:0x)?[\da-f]+/i,
            X: /^(?:0x)?[\da-f]+/i,
            o: /^[0-7]+/,
            s: /^\S+/,
            c: /^[\s\S]+/,
          }[type] ?? /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
    const found = rule.exec(rest);
    if (!found) return { count: !count && at >= input.length ? -1 : count, used: at, values };
    if (at + found[0].length >= input.length && !closed && type !== 'c') return null;
    at += found[0].length;
    if (skip) continue;
    const kind = 'feEgG'.includes(type ?? '-')
      ? size === 'l'
        ? 'double'
        : 'single'
      : type === 's' || set !== undefined
        ? 'text'
        : type === 'c'
          ? 'chars'
          : ({ hh: 1, h: 2, l: 8, ll: 8, z: 8 }[size] ?? 4);
    const number = text =>
      /^[+-]/.test(text)
        ? (text[0] === '-' ? -1n : 1n) * BigInt(text.slice(1))
        : BigInt('xX'.includes(type) ? '0x' + text.replace(/^0x/i, '') : type === 'o' ? '0o' + text : text);
    values.push([
      kind,
      typeof kind === 'number'
        ? number(found[0])
        : kind === 'double' || kind === 'single'
          ? Number(found[0])
          : found[0],
    ]);
    count++;
  }
  return { count, used: at, values };
}

// ---- The functions. m: the machine; a(k): argument k; d(k): argument k with the point. They return a whole number,
// {real: a number with the point}, nothing, or null when they wait for the keyboard.
const text = (m, at) => m.text(at) ?? m.reject(at);
const put = (m, at, bytes) => {
  bytes.forEach((byte, k) => m.store(at + BigInt(k), 1, BigInt(byte)));
  return at;
};
const say = (m, words, file = 1) => {
  const bytes = encoder.encode(words);
  if (bytes.length) m.print(file, bytes);
  m.outside.bytes = bytes;
  return BigInt(bytes.length);
};
const varied = (m, first, shift = 0) => {
  let k = first;
  let r = shift;
  return {
    next: () => m.argument(k++),
    real: () => {
      const at = r++;
      return m.real(at, k, () => k++);
    },
    text: at => text(m, at),
  };
};
// The characters typed and not read yet; null when the program must wait.
const typed = m => decoder.decode(m.input.subarray(m.inputAt));
const wait = m => {
  m.status = 'ingresso';
  return null;
};
const take = (m, words) => {
  const bytes = encoder.encode(words);
  m.show(bytes);
  m.inputAt += bytes.length;
  m.outside.typed = words;
};
function scanned(m, pattern, source, first) {
  const result = scan(pattern, source ?? typed(m), source !== null || m.inputClosed);
  if (!result) return wait(m);
  if (source === null) take(m, typed(m).slice(0, result.used));
  result.values.forEach(([kind, value], k) => {
    const at = m.argument(first + k);
    if (typeof kind === 'number') m.store(at, kind, BigInt.asUintN(kind * 8, value));
    else if (kind === 'double') m.store(at, 8, fromDouble(value));
    else if (kind === 'single') m.store(at, 4, fromSingle(value));
    else put(m, at, kind === 'text' ? [...encoder.encode(value), 0] : encoder.encode(value));
  });
  return BigInt(result.count);
}
function line(m, limit) {
  const now = typed(m);
  const end = now.indexOf('\n');
  if (end < 0 && !m.inputClosed) return wait(m);
  return (end < 0 ? now : now.slice(0, end + 1)).slice(0, limit);
}
// Blocks of the heap: their size is kept in front of them, as many libraries do.
function malloc(m, size) {
  const wanted = ((size + 15n) & ~15n) + 16n;
  const free = [...m.blocks].find(([, { free, room }]) => free && room >= wanted);
  if (free) {
    m.undo({ block: [free[0], { ...free[1] }] });
    m.blocks.set(free[0], { ...free[1], free: false });
    return free[0];
  }
  const from = m.heapSize + ((16 - (m.heapSize % 16)) % 16);
  if (size > 1n << 26n || !m.resize(from + Number(wanted))) return 0n;
  const at = 0x10000000n + BigInt(from) + 16n;
  m.store(at - 8n, 8, size);
  m.undo({ block: [at, undefined] });
  m.blocks.set(at, { room: wanted, size, free: false });
  return at;
}
function free(m, at) {
  if (!at) return;
  const block = m.blocks.get(at);
  if (!block || block.free)
    m.abort(
      block ? 'free(): double free detected' : 'free(): invalid pointer',
      block
        ? it`Il blocco 0x${at.toString(16)} era già stato restituito.`
        : it`0x${at.toString(16)} non è l’indirizzo di un blocco ottenuto con malloc.`,
    );
  m.undo({ block: [at, { ...block }] });
  m.blocks.set(at, { ...block, free: true });
}
const number = (words, base = 10n) => {
  const found = /^\s*([+-]?)(0x)?([\da-z]*)/i.exec(words);
  let value = 0n;
  for (const c of found[3].toLowerCase()) {
    const digit = BigInt(parseInt(c, 36));
    if (digit >= base) break;
    value = value * base + digit;
  }
  return found[1] === '-' ? -value : value;
};
const compare = (a, b) => {
  const x = encoder.encode(a);
  const y = encoder.encode(b);
  for (let k = 0; k < Math.max(x.length, y.length); k++)
    if (x[k] !== y[k]) return BigInt((x[k] ?? 0) - (y[k] ?? 0));
  return 0n;
};
const kinds = {
  isdigit: /\d/,
  isalpha: /[a-z]/i,
  isalnum: /[a-z\d]/i,
  isspace: /\s/,
  isupper: /[A-Z]/,
  islower: /[a-z]/,
  ispunct: /[!-/:-@[-`{-~]/,
  isxdigit: /[\da-f]/i,
  isprint: /[ -~]/,
};
// The tables of the kinds of characters, which the library builds once; the answer is the address of their address.
function table(m, name, size, value) {
  m.tables ??= new Map();
  if (!m.tables.has(name)) {
    const at = malloc(m, BigInt(384 * size + 8));
    const first = at + 8n + BigInt(128 * size);
    if (!at) return 0n;
    m.store(at, 8, first);
    for (let code = -128; code < 256; code++)
      m.store(
        first + BigInt(code * size),
        size,
        BigInt.asUintN(size * 8, BigInt(value(code < 0 ? code + 256 : code))),
      );
    m.undo({ table: name });
    m.tables.set(name, at);
  }
  return m.tables.get(name);
}
const REAL = Object.fromEntries(
  [
    'sqrt',
    'sin',
    'cos',
    'tan',
    'asin',
    'acos',
    'atan',
    'exp',
    'log',
    'log2',
    'log10',
    'floor',
    'ceil',
    'trunc',
    'cbrt',
    'sinh',
    'cosh',
    'tanh',
    'fabs',
  ].map(name => [name, (m, a, d) => ({ real: Math[name === 'fabs' ? 'abs' : name](d(0)) })]),
);
export const FUNCTIONS = {
  printf: (m, a) => say(m, format(text(m, a(0)), varied(m, 1))),
  dprintf: (m, a) => say(m, format(text(m, a(1)), varied(m, 2)), Number(a(0))),
  fprintf: (m, a) => say(m, format(text(m, a(1)), varied(m, 2)), m.stream(a(0))),
  sprintf: (m, a) => {
    const bytes = encoder.encode(format(text(m, a(1)), varied(m, 2)));
    put(m, a(0), [...bytes, 0]);
    return BigInt(bytes.length);
  },
  snprintf: (m, a) => {
    const bytes = encoder.encode(format(text(m, a(2)), varied(m, 3)));
    const room = Number(a(1));
    if (room) put(m, a(0), [...bytes.slice(0, room - 1), 0]);
    return BigInt(bytes.length);
  },
  puts: (m, a) => say(m, text(m, a(0)) + '\n'),
  fputs: (m, a) => say(m, text(m, a(0)), m.stream(a(1))),
  putchar: (m, a) => {
    const byte = a(0) & 0xffn;
    m.outside.bytes = Uint8Array.of(Number(byte));
    m.print(1, m.outside.bytes);
    return byte;
  },
  fputc: (m, a) => {
    const byte = a(0) & 0xffn;
    m.outside.bytes = Uint8Array.of(Number(byte));
    m.print(m.stream(a(1)), m.outside.bytes);
    return byte;
  },
  scanf: (m, a) => scanned(m, text(m, a(0)), null, 1),
  sscanf: (m, a) => scanned(m, text(m, a(1)), text(m, a(0)), 2),
  getchar: m => {
    const now = m.input[m.inputAt];
    if (now === undefined) return m.inputClosed ? -1n : wait(m);
    m.show(Uint8Array.of(now));
    m.inputAt++;
    return BigInt(now);
  },
  gets: (m, a) => {
    const words = line(m);
    if (words === null) return null;
    if (!words) return 0n;
    take(m, words);
    return put(m, a(0), [...encoder.encode(words.replace(/\n$/, '')), 0]);
  },
  fgets: (m, a) => {
    const words = line(m, Math.max(0, Number(int(a(1))) - 1));
    if (words === null) return null;
    if (!words) return 0n;
    take(m, words);
    return put(m, a(0), [...encoder.encode(words), 0]);
  },
  exit: (m, a) => m.finish(Number(a(0) & 0xffn)),
  _exit: (m, a) => m.finish(Number(a(0) & 0xffn)),
  abort: m => m.abort('Aborted', it`Il programma ha chiamato abort.`),
  malloc: (m, a) => malloc(m, a(0)),
  calloc: (m, a) => {
    const size = a(0) * a(1);
    const at = malloc(m, size);
    if (at) for (let k = 0n; k < size; k += 8n) m.store(at + k, size - k >= 8n ? 8 : 1, 0n);
    return at;
  },
  free: (m, a) => free(m, a(0)),
  realloc: (m, a) => {
    const old = m.blocks.get(a(0));
    const at = malloc(m, a(1));
    if (old && at) {
      const size = old.size < a(1) ? old.size : a(1);
      put(m, at, m.bytes(a(0), Number(size)));
      free(m, a(0));
    }
    return at;
  },
  strlen: (m, a) => BigInt(encoder.encode(text(m, a(0))).length),
  strcmp: (m, a) => compare(text(m, a(0)), text(m, a(1))),
  strncmp: (m, a) => compare(text(m, a(0)).slice(0, Number(a(2))), text(m, a(1)).slice(0, Number(a(2)))),
  strcpy: (m, a) => put(m, a(0), [...encoder.encode(text(m, a(1))), 0]),
  strncpy: (m, a) => {
    const bytes = encoder.encode(text(m, a(1)));
    const n = Number(a(2));
    return put(
      m,
      a(0),
      Array.from({ length: n }, (_, k) => bytes[k] ?? 0),
    );
  },
  strcat: (m, a) => {
    put(m, a(0) + BigInt(encoder.encode(text(m, a(0))).length), [...encoder.encode(text(m, a(1))), 0]);
    return a(0);
  },
  strchr: (m, a) => {
    const at = encoder.encode(text(m, a(0)) + '\0').indexOf(Number(a(1) & 0xffn));
    return at < 0 ? 0n : a(0) + BigInt(at);
  },
  strstr: (m, a) => {
    const words = text(m, a(0));
    const at = words.indexOf(text(m, a(1)));
    return at < 0 ? 0n : a(0) + BigInt(encoder.encode(words.slice(0, at)).length);
  },
  memcpy: (m, a) => put(m, a(0), m.bytes(a(1), Number(a(2)))),
  memmove: (m, a) => put(m, a(0), m.bytes(a(1), Number(a(2)))),
  memset: (m, a) => put(m, a(0), new Uint8Array(Number(a(2))).fill(Number(a(1) & 0xffn))),
  memcmp: (m, a) => {
    const x = m.bytes(a(0), Number(a(2)));
    const y = m.bytes(a(1), Number(a(2)));
    const k = x.findIndex((byte, i) => byte !== y[i]);
    return k < 0 ? 0n : BigInt(x[k] - y[k]);
  },
  atoi: (m, a) => int(number(text(m, a(0)))),
  atol: (m, a) => long(number(text(m, a(0)))),
  atoll: (m, a) => long(number(text(m, a(0)))),
  atof: (m, a) => ({ real: parseFloat(text(m, a(0))) || 0 }),
  strtol: (m, a) => {
    const words = text(m, a(0));
    const base = a(2) || 10n;
    return long(number(words, base));
  },
  abs: (m, a) => {
    const n = int(a(0));
    return n < 0n ? -n : n;
  },
  labs: (m, a) => {
    const n = long(a(0));
    return n < 0n ? -n : n;
  },
  srand: (m, a) => {
    m.undo({ seed: m.seed });
    m.seed = a(0) & 0xffffffffn;
  },
  rand: m => {
    m.undo({ seed: m.seed });
    m.seed = ((m.seed ?? 1n) * 1103515245n + 12345n) & 0x7fffffffn;
    return m.seed >> 1n;
  },
  time: (m, a) => {
    const now = BigInt(Math.floor(m.once(() => Date.now()) / 1000));
    if (a(0)) m.store(a(0), 8, now);
    return now;
  },
  clock: m => BigInt(m.steps),
  toupper: (m, a) => {
    const c = a(0) & 0xffn;
    return c >= 97n && c <= 122n ? c - 32n : c;
  },
  tolower: (m, a) => {
    const c = a(0) & 0xffn;
    return c >= 65n && c <= 90n ? c + 32n : c;
  },
  ...Object.fromEntries(
    Object.entries(kinds).map(([name, rule]) => [
      name,
      (m, a) => (rule.test(String.fromCharCode(Number(a(0) & 0xffn))) ? 1n : 0n),
    ]),
  ),
  // The checked forms that a compiler puts in place of the ordinary ones.
  __printf_chk: (m, a) => say(m, format(text(m, a(1)), varied(m, 2))),
  __fprintf_chk: (m, a) => say(m, format(text(m, a(2)), varied(m, 3)), m.stream(a(0))),
  __sprintf_chk: (m, a) => {
    const bytes = encoder.encode(format(text(m, a(3)), varied(m, 4)));
    put(m, a(0), [...bytes, 0]);
    return BigInt(bytes.length);
  },
  __snprintf_chk: (m, a) => {
    const bytes = encoder.encode(format(text(m, a(4)), varied(m, 5)));
    const room = Number(a(1));
    if (room) put(m, a(0), [...bytes.slice(0, room - 1), 0]);
    return BigInt(bytes.length);
  },
  __ctype_b_loc: m =>
    table(m, 'b', 2, code => {
      const c = String.fromCharCode(code);
      const is = name => code < 128 && kinds[name].test(c);
      return (
        (is('isupper') ? 0x100 : 0) |
        (is('islower') ? 0x200 : 0) |
        (is('isalpha') ? 0x400 : 0) |
        (is('isdigit') ? 0x800 : 0) |
        (is('isxdigit') ? 0x1000 : 0) |
        (code < 128 && /[\t-\r ]/.test(c) ? 0x2000 : 0) |
        (is('isprint') ? 0x4000 : 0) |
        (is('isprint') && c !== ' ' ? 0x8000 : 0) |
        (c === '\t' || c === ' ' ? 1 : 0) |
        (code < 32 || code === 127 ? 2 : 0) |
        (is('ispunct') ? 4 : 0) |
        (is('isalnum') ? 8 : 0)
      );
    }),
  __ctype_toupper_loc: m => table(m, 'up', 4, code => (code >= 97 && code <= 122 ? code - 32 : code)),
  __ctype_tolower_loc: m => table(m, 'low', 4, code => (code >= 65 && code <= 90 ? code + 32 : code)),
  fflush: () => 0n,
  sleep: () => 0n,
  usleep: () => 0n,
  system: m => {
    m.notice(it`system avvia un altro programma: il simulatore non può farlo.`);
    return -1n;
  },
  ...REAL,
  pow: (m, a, d) => ({ real: d(0) ** d(1) }),
  fmod: (m, a, d) => ({ real: d(0) % d(1) }),
  atan2: (m, a, d) => ({ real: Math.atan2(d(0), d(1)) }),
  hypot: (m, a, d) => ({ real: Math.hypot(d(0), d(1)) }),
  round: (m, a, d) => {
    const x = d(0);
    return { real: Math.sign(x) * Math.floor(Math.abs(x) + 0.5) };
  },
  fmax: (m, a, d) => ({ real: Math.max(d(0), d(1)) }),
  fmin: (m, a, d) => ({ real: Math.min(d(0), d(1)) }),
};
const NAMES = Object.keys(FUNCTIONS);
const SAME = {
  __strcat_chk: 'strcat',
  __strcpy_chk: 'strcpy',
  __strncpy_chk: 'strncpy',
  __memcpy_chk: 'memcpy',
  __memset_chk: 'memset',
  __memmove_chk: 'memmove',
  __fgets_chk: 'fgets',
  __isoc23_strtol: 'strtol',
  __isoc99_scanf: 'scanf',
  __isoc23_scanf: 'scanf',
  __isoc99_sscanf: 'sscanf',
  _printf: 'printf',
  _puts: 'puts',
  putc: 'fputc',
  _IO_putc: 'fputc',
};
// The addresses of the functions, and of the three streams, among the names of a program.
const STREAMS = ['stdin', 'stdout', 'stderr'];
export const isKnown = name =>
  Object.hasOwn(FUNCTIONS, name) || Object.hasOwn(SAME, name) || STREAMS.includes(name);
export const addressOf = name =>
  STREAMS.includes(name)
    ? LIBRARY - 32n + BigInt(8 * STREAMS.indexOf(name))
    : isKnown(name)
      ? LIBRARY + 16n * BigInt(NAMES.indexOf(SAME[name] ?? name))
      : null;
export const functionAt = address =>
  address >= LIBRARY && address < LIBRARY + 16n * BigInt(NAMES.length) && !((address - LIBRARY) % 16n)
    ? NAMES[Number((address - LIBRARY) / 16n)]
    : null;
export const streamAt = address =>
  address >= LIBRARY - 32n && address < LIBRARY - 8n ? Number((address - LIBRARY + 32n) / 8n) : null;
export const EXPORTED = [...NAMES, ...STREAMS];
// What a function takes and does, in a few words, for the story of the call.
export const PURPOSE = {
  printf: it`scrive sullo schermo un testo con i valori al loro posto`,
  puts: it`scrive un testo e va a capo`,
  putchar: it`scrive un carattere`,
  scanf: it`legge valori dalla tastiera`,
  getchar: it`legge un carattere dalla tastiera`,
  fgets: it`legge una riga dalla tastiera`,
  gets: it`legge una riga dalla tastiera, senza controllare lo spazio`,
  exit: it`termina il programma`,
  malloc: it`riserva un blocco nello heap`,
  calloc: it`riserva un blocco nello heap e lo azzera`,
  realloc: it`cambia la dimensione di un blocco`,
  free: it`restituisce un blocco dello heap`,
  strlen: it`conta i caratteri di un testo`,
  strcmp: it`confronta due testi`,
  strcpy: it`copia un testo`,
  strcat: it`aggiunge un testo in fondo a un altro`,
  memcpy: it`copia dei byte`,
  memset: it`riempie dei byte`,
  atoi: it`trasforma un testo in un numero`,
  sprintf: it`compone un testo in memoria`,
  rand: it`dà un numero pseudocasuale`,
  srand: it`sceglie il seme di rand`,
  time: it`dà l’ora, in secondi dal 1970`,
  sqrt: it`calcola una radice quadrata`,
  pow: it`calcola una potenza`,
};
