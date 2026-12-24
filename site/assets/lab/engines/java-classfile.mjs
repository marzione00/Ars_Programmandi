// Java class files, between the compiler and the generator of WebAssembly.
//
// The programs TeaVM generates do not check null references, array indexes and casts as the Java virtual
// machine does: a mistake stops the module without an exception, or goes unnoticed. This pass adds the
// checks to the bytecode, as calls to the methods of LabRuntime (java-support.mjs), so that a program
// throws, and can catch, the same exceptions as with an ordinary Java.
import { it } from '../../i18n.mjs';
const SUPPORT = 'LabRuntime';
const INPUT = 'LabInput';
const REPLACED = {
  'java/util/Scanner': 'LabScanner',
  'java/io/Console': 'LabTerminal',
  'java/nio/file/Files': 'LabFiles',
  'java/util/StringJoiner': 'LabStringJoiner',
  'java/util/MissingFormatArgumentException': 'LabMissingFormatArgumentException',
};
// Classes the program creates through a class of the laboratory that extends them.
const PARENTS = { 'java/lang/Thread': 'LabThread' };
const EXTENDED = {
  ...PARENTS,
  'java/util/Random': 'LabRandom',
  'java/io/PrintWriter': 'LabPrintWriter',
  'java/io/OutputStreamWriter': 'LabOutputStreamWriter',
};
// Methods of the library that the laboratory computes by itself. The object of the call becomes the first
// argument of a static method; ! marks the methods that are already static.
const S = 'Ljava/lang/String;';
const V = '[Ljava/lang/Object;';
const LOCALE = 'Ljava/util/Locale;';
const FILE = 'java/io/File.';
// Methods that TeaVM does not have, by class: javac needs their declaration, and the calls go to LabMore.
const STREAMS = ['Int', 'Long', 'Double'].map(kind => `java/util/stream/${kind}Stream`);
const OF = 'Ljava/util/function/';
export const MORE = {
  ...Object.fromEntries(
    STREAMS.map(owner => [
      owner,
      ['parallel', 'sequential'].map(name => ({ access: 0x0401, name, type: `()L${owner};` })),
    ]),
  ),
  // Not abstract, or every collection of a program would have to write it.
  'java/util/Collection': [
    {
      access: 0x0001,
      name: 'parallelStream',
      type: '()Ljava/util/stream/Stream;',
      generic: '()Ljava/util/stream/Stream<TE;>;',
    },
  ],
  'java/io/File': [{ access: 0x0101, name: 'toPath', type: '()Ljava/nio/file/Path;' }],
  'java/math/BigDecimal': [
    { access: 0x0101, name: 'sqrt', type: '(Ljava/math/MathContext;)Ljava/math/BigDecimal;' },
  ],
  'java/lang/System': [
    { access: 0x0109, name: 'getenv', type: '()Ljava/util/Map;', generic: `()Ljava/util/Map<${S}${S}>;` },
  ],
  'java/lang/Thread': [
    { access: 0x0109, name: 'startVirtualThread', type: '(Ljava/lang/Runnable;)Ljava/lang/Thread;' },
  ],
  'java/lang/Integer': [`(${S})I`, `(${S}I)I`].map(type => ({
    access: 0x0109,
    name: 'parseUnsignedInt',
    type,
  })),
  'java/lang/Long': [`(${S})J`, `(${S}I)J`].map(type => ({
    access: 0x0109,
    name: 'parseUnsignedLong',
    type,
  })),
  'java/util/Arrays': [
    ...[
      '[I',
      '[J',
      '[D',
      '[C',
      ['[Ljava/lang/Comparable;', '<T::Ljava/lang/Comparable<-TT;>;>([TT;)V'],
      [
        '[Ljava/lang/Object;Ljava/util/Comparator;',
        '<T:Ljava/lang/Object;>([TT;Ljava/util/Comparator<-TT;>;)V',
      ],
    ].map(given => ['parallelSort', ...[given].flat()]),
    ['parallelSetAll', `[I${OF}IntUnaryOperator;`],
    ['parallelPrefix', `[I${OF}IntBinaryOperator;`],
    ['parallelPrefix', `[J${OF}LongBinaryOperator;`],
  ].map(([name, given, generic]) => ({ access: 0x0109, name, type: `(${given})V`, generic })),
};
const METHODS = new Map(
  Object.entries({
    ['!java/lang/String.format(' + S + V + ')' + S]: ['LabFormat', 'format'],
    ['!java/lang/String.format(' + LOCALE + S + V + ')' + S]: ['LabFormat', 'format'],
    ['java/lang/String.formatted(' + V + ')' + S]: ['LabFormat', 'format'],
    ['java/lang/String.split(' + S + ')[' + S]: ['LabFormat', 'split'],
    ['java/lang/String.split(' + S + 'I)[' + S]: ['LabFormat', 'split'],
    'java/io/PrintStream.println([C)V': ['LabFormat', 'println'],
    ...Object.fromEntries(
      ['java/io/PrintStream', 'java/io/PrintWriter'].flatMap(owner =>
        ['printf', 'format'].flatMap(name =>
          [S + V, LOCALE + S + V].map(given => [
            `${owner}.${name}(${given})L${owner};`,
            ['LabFormat', 'printf'],
          ]),
        ),
      ),
    ),
    ...Object.fromEntries(
      ['Math', 'StrictMath'].flatMap(owner =>
        [
          ['round', '(D)J'],
          ['round', '(F)I'],
          ['rint', '(D)D'],
          ['log10', '(D)D'],
          ['cbrt', '(D)D'],
          ['hypot', '(DD)D'],
          ['tanh', '(D)D'],
          ['ulp', '(D)D'],
          ['IEEEremainder', '(DD)D', 'remainder'],
        ].map(([name, type, own = name]) => [`!java/lang/${owner}.${name}${type}`, ['LabMath', own]]),
      ),
    ),
    '!java/lang/System.console()LLabTerminal;': ['LabTerminal', 'get'],
    '!java/lang/System.nanoTime()J': [SUPPORT, 'nanoTime'],
    '!java/lang/System.exit(I)V': [SUPPORT, 'exit'],
    'java/lang/Thread.isAlive()Z': ['LabThread', 'alive'],
    ...Object.fromEntries(
      Object.entries(MORE).flatMap(([owner, methods]) =>
        methods.map(({ access, name, type }) => [
          `${access & 8 ? '!' : ''}${owner}.${name}${type}`,
          [
            { sqrt: 'LabRoot', startVirtualThread: 'LabThread' }[name] ?? 'LabMore',
            name === 'sequential' ? 'parallel' : name,
          ],
        ]),
      ),
    ),
    '!java/lang/Long.hashCode(J)I': [SUPPORT, 'hash'],
    ['!java/lang/Character.toString(I)' + S]: [SUPPORT, 'text'],
    ['!java/lang/Integer.parseInt(' + S + ')I']: [SUPPORT, 'parseInt'],
    ['!java/lang/Integer.valueOf(' + S + ')Ljava/lang/Integer;']: [SUPPORT, 'valueOf'],
    ['!java/lang/Long.parseLong(' + S + ')J']: [SUPPORT, 'parseLong'],
    ['!java/lang/Double.parseDouble(' + S + ')D']: [SUPPORT, 'parseDouble'],
    'java/lang/String.charAt(I)C': [SUPPORT, 'charAt'],
    ['java/lang/String.substring(I)' + S]: [SUPPORT, 'substring'],
    ['java/lang/String.substring(II)' + S]: [SUPPORT, 'substring'],
    ['java/lang/String.concat(' + S + ')' + S]: [SUPPORT, 'concat'],
    ...Object.fromEntries(
      ['java/util/List', 'java/util/ArrayList'].flatMap(owner =>
        [
          ['get', '(I)Ljava/lang/Object;'],
          ['set', '(ILjava/lang/Object;)Ljava/lang/Object;'],
          ['remove', '(I)Ljava/lang/Object;'],
        ].map(([name, type]) => [owner + '.' + name + type, [SUPPORT, name, 'java/util/List']]),
      ),
    ),
    ...Object.fromEntries(
      [
        'exists()Z',
        'isFile()Z',
        'isDirectory()Z',
        'canRead()Z',
        'length()J',
        'delete()Z',
        'mkdir()Z',
        'mkdirs()Z',
        'createNewFile()Z',
        'renameTo(Ljava/io/File;)Z',
        'list()[' + S,
        'listFiles()[Ljava/io/File;',
      ].map(item => [FILE + item, ['LabFile', item.slice(0, item.indexOf('('))]]),
    ),
  }),
);
// Exceptions made from another one: TeaVM forgets that their message is the description of the other.
const CAUSED = new Map(
  [
    ...[
      'Throwable',
      'Exception',
      'RuntimeException',
      'Error',
      'IllegalArgumentException',
      'IllegalStateException',
      'InternalError',
      'ReflectiveOperationException',
      'SecurityException',
      'UnsupportedOperationException',
      'VirtualMachineError',
    ].map(name => 'java/lang/' + name),
    'java/io/IOException',
    'java/security/GeneralSecurityException',
    'java/security/NoSuchAlgorithmException',
    'java/util/ConcurrentModificationException',
    'java/util/NoSuchElementException',
    'java/util/concurrent/ExecutionException',
  ]
    .map(name => [name + '(Ljava/lang/Throwable;)V', 'Ljava/lang/Throwable;'])
    .concat([['java/io/UncheckedIOException(Ljava/io/IOException;)V', 'Ljava/io/IOException;']]),
);
const CALL = 3; // the length of the call to a static method
const UTF8 = 1;
const INTEGER = 3;
const FLOAT = 4;
const LONG = 5;
const DOUBLE = 6;
const CLASS = 7;
const STRING = 8;
const FIELD = 9;
const METHOD = 10;
const INTERFACE_METHOD = 11;
const NAME_TYPE = 12;
const HANDLE = 15;
const SIZES = {
  [INTEGER]: 4,
  [FLOAT]: 4,
  [LONG]: 8,
  [DOUBLE]: 8,
  [CLASS]: 2,
  [STRING]: 2,
  [FIELD]: 4,
  [METHOD]: 4,
  [INTERFACE_METHOD]: 4,
  [NAME_TYPE]: 4,
  15: 3,
  16: 2,
  17: 4,
  18: 4,
  19: 2,
  20: 2,
};
const decoder = new TextDecoder();
const encoder = new TextEncoder();

export class Reader {
  constructor(bytes) {
    this.bytes = bytes;
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    this.at = 0;
  }
  u1() {
    return this.view.getUint8(this.at++);
  }
  u2() {
    const v = this.view.getUint16(this.at);
    this.at += 2;
    return v;
  }
  u4() {
    const v = this.view.getUint32(this.at);
    this.at += 4;
    return v;
  }
  take(n) {
    const v = this.bytes.subarray(this.at, this.at + n);
    this.at += n;
    return v;
  }
}
class Writer {
  constructor() {
    this.parts = [];
  }
  u1(...values) {
    this.parts.push(Uint8Array.from(values));
    return this;
  }
  u2(...values) {
    for (const v of values) this.parts.push(Uint8Array.of((v >> 8) & 255, v & 255));
    return this;
  }
  u4(...values) {
    for (const v of values)
      this.parts.push(Uint8Array.of(v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255));
    return this;
  }
  bytes(value) {
    this.parts.push(value);
    return this;
  }
  done() {
    const out = new Uint8Array(this.parts.reduce((n, p) => n + p.length, 0));
    let at = 0;
    for (const p of this.parts) {
      out.set(p, at);
      at += p.length;
    }
    return out;
  }
}

export class Pool {
  constructor(reader) {
    this.entries = [null];
    this.known = new Map();
    const count = reader.u2();
    while (this.entries.length < count) {
      const tag = reader.u1();
      if (tag === UTF8) {
        const length = reader.u2();
        this.entries.push({ tag, data: reader.take(length) });
      } else {
        if (!SIZES[tag]) throw Error(it`Costante sconosciuta nel file di classe: ` + tag);
        this.entries.push({ tag, data: reader.take(SIZES[tag]) });
        if (tag === LONG || tag === DOUBLE) this.entries.push(null);
      }
    }
  }
  write(writer) {
    writer.u2(this.entries.length);
    for (const entry of this.entries)
      if (entry) {
        writer.u1(entry.tag);
        if (entry.tag === UTF8) writer.u2(entry.data.length);
        writer.bytes(entry.data);
      }
  }
  index(i, at = 0) {
    const { data } = this.entries[i];
    return (data[at] << 8) | data[at + 1];
  }
  text(i) {
    return decoder.decode(this.entries[i].data);
  }
  className(i) {
    return this.text(this.index(i));
  }
  member(i) {
    const pair = this.index(i, 2);
    return {
      owner: this.className(this.index(i)),
      name: this.text(this.index(pair)),
      type: this.text(this.index(pair, 2)),
    };
  }
  add(tag, data) {
    const key = tag + ':' + Array.from(data);
    if (!this.known.has(key)) {
      if (this.entries.length >= 65000) throw Error(it`Classe troppo grande.`);
      this.known.set(key, this.entries.push({ tag, data }) - 1);
    }
    return this.known.get(key);
  }
  // Every mention of a class, in names and descriptors, becomes another class.
  rename(from, to) {
    this.known.clear();
    for (const entry of this.entries)
      if (entry?.tag === UTF8) {
        const text = decoder.decode(entry.data);
        if (text === from || text.includes('L' + from + ';'))
          entry.data = encoder.encode(text === from ? to : text.replaceAll('L' + from + ';', 'L' + to + ';'));
      }
  }
  // The calls to the methods `name` of a class go to another class.
  retarget(from, name, to) {
    this.entries.forEach((entry, i) => {
      if (entry?.tag !== METHOD) return;
      const { owner, name: own } = this.member(i);
      if (owner === from && own === name) {
        const at = this.class(to);
        entry.data = Uint8Array.from([at >> 8, at & 255, ...entry.data.subarray(2)]);
      }
    });
  }
  // A method named without calling it, as in String::charAt: the same change as for the calls, METHODS.
  references() {
    for (const entry of [...this.entries]) {
      if (entry?.tag === HANDLE && /[5-9]/.test(entry.data[0])) {
        const { owner, name, type } = this.member(this.index(this.entries.indexOf(entry), 1));
        const fixed = entry.data[0] === 6;
        const own = METHODS.get((fixed ? '!' : '') + owner + '.' + name + type);
        if (own) {
          const at = this.method(
            own[0],
            own[1],
            fixed ? type : '(L' + (own[2] ?? owner) + ';' + type.slice(1),
          );
          entry.data = Uint8Array.of(6, at >> 8, at & 255);
        }
      }
    }
  }
  utf8(text) {
    return this.add(UTF8, encoder.encode(text));
  }
  pair(tag, ...indexes) {
    return this.add(tag, Uint8Array.from(indexes.flatMap(i => [i >> 8, i & 255])));
  }
  class(name) {
    return this.pair(CLASS, this.utf8(name));
  }
  string(text) {
    return this.pair(STRING, this.utf8(text));
  }
  method(owner, name, type) {
    return this.pair(METHOD, this.class(owner), this.pair(NAME_TYPE, this.utf8(name), this.utf8(type)));
  }
}

// Length of each instruction after its opcode; the variable ones are read apart.
const LENGTHS = new Uint8Array(202);
for (const [length, codes] of [
  [1, [16, 18, ...range(21, 25), ...range(54, 58), 169, 188]],
  [2, [17, 19, 20, 132, ...range(153, 168), ...range(178, 184), 187, 189, 192, 193, 198, 199]],
  [3, [197]],
  [4, [185, 186, 200, 201]],
])
  for (const c of codes) LENGTHS[c] = length;
function range(a, b) {
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}
const isBranch = op => (op >= 153 && op <= 168) || op === 198 || op === 199;

export function decode(code) {
  const reader = new Reader(code);
  const out = [];
  while (reader.at < code.length) {
    const at = reader.at;
    const op = reader.u1();
    if (op === 170 || op === 171) {
      while (reader.at % 4) reader.at++;
      const item = { at, op, fallback: at + (reader.u4() | 0) };
      if (op === 170) {
        const low = reader.u4() | 0;
        const high = reader.u4() | 0;
        item.low = low;
        item.targets = Array.from({ length: high - low + 1 }, () => at + (reader.u4() | 0));
      } else {
        item.pairs = Array.from({ length: reader.u4() }, () => [reader.u4() | 0, at + (reader.u4() | 0)]);
      }
      out.push(item);
      continue;
    }
    if (op === 196) {
      const wide = reader.u1();
      out.push({ at, op, raw: reader.take(wide === 132 ? 4 : 2), wide });
      continue;
    }
    if (op > 201) throw Error(it`Istruzione sconosciuta nel file di classe: ` + op);
    const raw = reader.take(LENGTHS[op]);
    out.push(
      isBranch(op)
        ? { at, op, target: at + ((((raw[0] << 8) | raw[1]) << 16) >> 16) }
        : op === 200 || op === 201
          ? { at, op, target: at + ((raw[0] << 24) | (raw[1] << 16) | (raw[2] << 8) | raw[3]) }
          : { at, op, raw },
    );
  }
  return out;
}

// Types of the parameters of a method, as the letters of the store and load instructions.
function parameters(type) {
  const out = [];
  for (const [item] of type.slice(1, type.indexOf(')')).matchAll(/\[*(?:L[^;]*;|[BCDFIJSZ])/g))
    out.push(/^[[L]/.test(item) ? 'a' : ({ J: 'l', F: 'f', D: 'd' }[item] ?? 'i'));
  return out;
}
const STORE = { i: 54, l: 55, f: 56, d: 57, a: 58 };
const LOAD = { i: 21, l: 22, f: 23, d: 24, a: 25 };
const readable = name => name.replaceAll('/', '.');
const simple = name => readable(name).split('.').at(-1);
const shown = type => parameterNames(type).join(', ');
function parameterNames(type) {
  const names = {
    B: 'byte',
    C: 'char',
    D: 'double',
    F: 'float',
    I: 'int',
    J: 'long',
    S: 'short',
    Z: 'boolean',
  };
  return [...type.slice(1, type.indexOf(')')).matchAll(/(\[*)(?:L([^;]*);|([BCDFIJSZ]))/g)].map(
    ([, array, object, letter]) => (object ? readable(object) : names[letter]) + '[]'.repeat(array.length),
  );
}

// Statements that never act on a null reference; checking them would only slow the program down.
const NEVER_NULL = new Set(['java/io/PrintStream', SUPPORT, ...Object.values(EXTENDED)]);
const OBJECT_METHODS = new Set([
  'equals(Ljava/lang/Object;)Z',
  'hashCode()I',
  'toString()Ljava/lang/String;',
  'getClass()Ljava/lang/Class;',
]);

// The instructions that end a method with a value without meaning, by the letter of its type.
const ENDINGS = { V: [177], J: [9, 173], F: [11, 174], D: [14, 175], L: [1, 176], '[': [1, 176] };

// handlers: the table of the exceptions, [start, end, handler] in the positions of the original code.
function rewrite(pool, code, locals, isConstructor, handlers, type) {
  const list = decode(code);
  const ending = ENDINGS[type[type.indexOf(')') + 1]] ?? [3, 172];
  // A loop that never ends makes TeaVM write a function without an end: it gets a way out that is never taken.
  const endless = ({ at, op, target }) =>
    op === 167 &&
    target <= at &&
    !list.some(
      item =>
        item.at >= target &&
        item.at <= at &&
        ((item.op >= 172 && item.op <= 177) ||
          item.op === 191 ||
          [
            item.target,
            item.fallback,
            ...(item.targets ?? []),
            ...(item.pairs?.map(([, to]) => to) ?? []),
          ].some(to => to !== undefined && (to < target || to > at))),
    );
  // An exception thrown inside a try or a catch that another try encloses: TeaVM finds the way when a method throws
  // it, and not always when the instruction does. What follows the call is the end of the method, never reached.
  const enclosed = at => handlers.some(([start, end]) => at >= start && at < end);
  // Tries that begin at the same point, such as the one of a finally around the one of its catch: TeaVM opens and
  // closes them together, takes the outer one for still open when it writes the catch, and an exception thrown
  // there gets lost. A call before each one, outside it, gives each its own beginning. level: how many calls come
  // before this one at the same point; a catch begins by itself.
  const encloses = ([start, end, handler], [from, to, inner]) =>
    start <= from &&
    to <= end &&
    handler !== inner &&
    handlers.some(([a, b, same]) => same === handler && inner >= a && inner < b);
  const level = entry =>
    handlers.some(([, , handler]) => handler === entry[0])
      ? 0
      : 1 +
        new Set(
          handlers
            .filter(other => other[0] === entry[0] && encloses(other, entry))
            .map(([, , handler]) => handler),
        ).size;
  const levels = new Map(handlers.map(entry => [entry.join(), level(entry)]));
  const deepest = at =>
    Math.max(0, ...handlers.filter(([start]) => start === at).map(entry => levels.get(entry.join())));
  let extra = 0;
  const made = {};
  const u2 = i => [i >> 8, i & 255];
  const call = (name, type) => [184, ...u2(pool.method(SUPPORT, name, type))];
  const text = value => [19, ...u2(pool.string(value))]; // ldc_w
  const local = (op, slot) => (slot < 256 ? [op, slot] : [196, op, ...u2(slot)]);
  const width = kind => (kind === 'l' || kind === 'd' ? 2 : 1);
  // Sets aside the values above the reference, checks the reference and puts the values back.
  // With a second check, it comes after the first values are back in place.
  function under(kinds, check, first = kinds, second = []) {
    const slots = [];
    let next = locals;
    for (const kind of kinds) {
      slots.push(next);
      next += width(kind);
    }
    extra = Math.max(extra, next - locals);
    const back = kinds.map((k, i) => local(LOAD[k], slots[i]));
    return [
      ...kinds
        .map((k, i) => local(STORE[k], slots[i]))
        .reverse()
        .flat(),
      ...check,
      ...back.slice(0, first.length).flat(),
      ...second,
      ...back.slice(first.length).flat(),
    ];
  }
  const notNull = action => [
    89,
    ...text(action),
    ...call('notNull', '(Ljava/lang/Object;Ljava/lang/String;)V'),
  ];
  // Arrays: TeaVM reads the content of an array as soon as the reference is defined, before any check that
  // comes later. After this test the reference counts as defined again, so the read follows the test:
  // dup, ifnonnull +11, pop, message, noArray (always throws), aconst_null.
  const array = action => [
    89,
    199,
    0,
    11,
    87,
    ...text(action),
    ...call('noArray', '(Ljava/lang/String;)V'),
    1,
  ];
  const index = [92, ...call('index', '(Ljava/lang/Object;I)V')];
  const ELEMENTS = ['int', 'long', 'float', 'double', 'object', 'byte/boolean', 'char', 'short'];
  list.forEach((item, i) => {
    const { op, raw } = item;
    const previous = list[i - 1];
    const onThis = previous?.op === 42; // aload_0
    let before = null;
    if (op >= 46 && op <= 53) {
      before = [...under(['i'], array(`Cannot load from ${ELEMENTS[op - 46]} array`)), ...index];
    } else if (op >= 79 && op <= 86) {
      before = under(
        ['i', { 79: 'i', 80: 'l', 81: 'f', 82: 'd', 83: 'a', 84: 'i', 85: 'i', 86: 'i' }[op]],
        array(`Cannot store to ${ELEMENTS[op - 79]} array`),
        ['i'],
        index,
      );
    } else if (op === 190) {
      before = array('Cannot read the array length');
    } else if (op === 191) {
      before = enclosed(item.at)
        ? [89, ...call('raise', '(Ljava/lang/Throwable;)V')]
        : notNull('Cannot throw exception');
    } else if (op === 194) {
      before = notNull('Cannot enter synchronized block');
    } else if (op === 188 || op === 189) {
      before = [89, ...call('size', '(I)V')];
    } else if (op === 180 || op === 181) {
      const field = pool.member((raw[0] << 8) | raw[1]);
      if (op === 180 && !onThis) before = notNull(`Cannot read field "${field.name}"`);
      if (op === 181 && !isConstructor) {
        const kind = { J: 'l', F: 'f', D: 'd', L: 'a', '[': 'a' }[field.type[0]] ?? 'i';
        before = under([kind], notNull(`Cannot assign field "${field.name}"`));
      }
    } else if (op === 182 || op === 185) {
      const reference = (raw[0] << 8) | raw[1];
      const method = pool.member(reference);
      const own =
        METHODS.get(method.owner + '.' + method.name + method.type) ??
        (/^java\//.test(method.owner) && method.name === 'parallelStream'
          ? ['LabMore', 'parallelStream', 'java/util/Collection']
          : null);
      if (own) {
        item.op = 184;
        item.raw = Uint8Array.from(
          u2(pool.method(own[0], own[1], '(L' + (own[2] ?? method.owner) + ';' + method.type.slice(1))),
        );
      }
      // Methods of Object called through an interface: TeaVM 0.14.1 looks them up in the wrong table.
      if (op === 185 && OBJECT_METHODS.has(method.name + method.type)) {
        item.op = 182;
        item.raw = Uint8Array.from(u2(pool.method('java/lang/Object', method.name, method.type)));
      }
      const kinds = parameters(method.type);
      if (!NEVER_NULL.has(method.owner) && !(onThis && !kinds.length))
        before = under(
          kinds,
          notNull(`Cannot invoke "${simple(method.owner)}.${method.name}(${shown(method.type)})"`),
        );
    } else if (op === 184) {
      const method = pool.member((raw[0] << 8) | raw[1]);
      const own = METHODS.get('!' + method.owner + '.' + method.name + method.type);
      if (own) item.raw = Uint8Array.from(u2(pool.method(own[0], own[1], method.type)));
    } else if (op === 178) {
      const field = pool.member((raw[0] << 8) | raw[1]);
      if (field.owner === 'java/lang/System' && field.name === 'in') {
        item.op = 184;
        item.raw = Uint8Array.from(u2(pool.method(INPUT, 'get', '()Ljava/io/InputStream;')));
      }
    } else if (op === 187) {
      const name = pool.className((raw[0] << 8) | raw[1]);
      if (EXTENDED[name]) {
        item.raw = Uint8Array.from(u2(pool.class(EXTENDED[name])));
        made[name] = (made[name] ?? 0) + 1;
      }
    } else if (op === 183) {
      const method = pool.member((raw[0] << 8) | raw[1]);
      // Without a matching «new» this is the call of super() in a class that extends the one of the library.
      const cause = method.name === '<init>' && CAUSED.get(method.owner + method.type);
      if (cause) {
        before = [89, ...call('told', '(Ljava/lang/Throwable;)Ljava/lang/String;'), 95];
        item.raw = Uint8Array.from(u2(pool.method(method.owner, '<init>', `(Ljava/lang/String;${cause})V`)));
      } else if (method.name === '<init>' && made[method.owner]) {
        made[method.owner]--;
        item.raw = Uint8Array.from(u2(pool.method(EXTENDED[method.owner], '<init>', method.type)));
      }
    } else if (op === 114 || op === 115) {
      const kind = op === 114 ? 'F' : 'D';
      item.op = 184;
      item.raw = Uint8Array.from(u2(pool.method(SUPPORT, 'remainder', `(${kind}${kind})${kind}`)));
    } else if (endless(item)) {
      before = [...call('never', '()Z'), 153, 0, 3 + ending.length, ...ending];
    } else if (op === 192) {
      // instanceof on an array type fails on null in TeaVM: there null is replaced before the question.
      const type = pool.className((raw[0] << 8) | raw[1]);
      before = [
        89,
        89,
        ...(type.startsWith('[') ? call('some', '(Ljava/lang/Object;)Ljava/lang/Object;') : []),
        193,
        ...raw,
        ...text(readable(type)),
        ...call('cast', '(Ljava/lang/Object;ZLjava/lang/String;)V'),
      ];
    }
    item.before = Uint8Array.from([
      ...Array.from({ length: deepest(item.at) }, () => call('inside', '()V')).flat(),
      ...(before ?? []),
    ]);
  });
  // Positions: a jump to an instruction reaches its checks. The padding of a switch depends on where it
  // falls, so the positions are computed until they no longer change.
  const place = new Map();
  let size = 0;
  const length = (item, at) => {
    const start = at + item.before.length;
    if (item.op === 170) return item.before.length + 1 + (3 - (start % 4)) + 12 + 4 * item.targets.length;
    if (item.op === 171) return item.before.length + 1 + (3 - (start % 4)) + 8 + 8 * item.pairs.length;
    if (item.target !== undefined) return item.before.length + (item.op >= 200 ? 5 : 3);
    return item.before.length + 1 + (item.op === 196 ? 1 : 0) + item.raw.length;
  };
  for (let stable = false; !stable;) {
    stable = true;
    size = 0;
    for (const item of list) {
      if (place.get(item.at) !== size) {
        place.set(item.at, size);
        stable = false;
      }
      size += length(item, size);
    }
  }
  place.set(code.length, size);
  const writer = new Writer();
  for (const item of list) {
    writer.bytes(item.before);
    const start = place.get(item.at) + item.before.length;
    const jump = target => place.get(target) - start;
    writer.u1(item.op);
    if (item.op === 170 || item.op === 171) {
      writer.u1(...new Array(3 - (start % 4)).fill(0)).u4(jump(item.fallback));
      if (item.op === 170) {
        writer.u4(item.low, item.low + item.targets.length - 1);
        for (const target of item.targets) writer.u4(jump(target));
      } else {
        writer.u4(item.pairs.length);
        for (const [key, target] of item.pairs) writer.u4(key, jump(target));
      }
    } else if (item.target !== undefined) {
      const offset = jump(item.target);
      if (item.op >= 200) {
        writer.u4(offset);
      } else {
        if (offset < -32768 || offset > 32767) throw Error(it`Metodo troppo lungo per i controlli aggiunti.`);
        writer.u2(offset & 0xffff);
      }
    } else {
      if (item.op === 196) writer.u1(item.wide);
      writer.bytes(item.raw);
    }
  }
  if (size > 65535) throw Error(it`Metodo troppo lungo per i controlli aggiunti.`);
  return { code: writer.done(), place, extra, levels };
}

function codeAttribute(pool, bytes, isConstructor, type) {
  const reader = new Reader(bytes);
  const stack = reader.u2();
  const locals = reader.u2();
  const code = reader.take(reader.u4());
  const given = Array.from({ length: reader.u2() }, () => [
    reader.u2(),
    reader.u2(),
    reader.u2(),
    reader.u2(),
  ]);
  // javac lets the block of a finally protect its own first instruction, which cannot fail; TeaVM loses its way.
  const table = given
    .map(([start, end, handler, type]) => [
      start,
      start < handler && handler < end ? handler : end,
      handler,
      type,
    ])
    .filter(([start, , handler]) => start !== handler);
  const { code: changed, place, extra, levels } = rewrite(pool, code, locals, isConstructor, table, type);
  const writer = new Writer()
    .u2(Math.min(65535, stack + 6), locals + extra)
    .u4(changed.length)
    .bytes(changed);
  writer.u2(table.length);
  for (const entry of table) {
    const [start, end, handler, type] = entry;
    writer.u2(place.get(start) + CALL * levels.get(entry.join()), place.get(end), place.get(handler), type);
  }
  // Line numbers and names of the variables follow the code; the other tables describe the old positions
  // and TeaVM does not read them.
  const kept = [];
  for (let count = reader.u2(); count > 0; count--) {
    const name = reader.u2();
    const body = new Reader(reader.take(reader.u4()));
    const label = pool.text(name);
    if (label !== 'LineNumberTable' && label !== 'LocalVariableTable') continue;
    const table = new Writer();
    const rows = body.u2();
    table.u2(rows);
    for (let i = 0; i < rows; i++) {
      const from = body.u2();
      if (label === 'LineNumberTable') {
        table.u2(place.get(from), body.u2());
      } else {
        const to = from + body.u2();
        table.u2(place.get(from), place.get(to) - place.get(from), body.u2(), body.u2(), body.u2());
      }
    }
    kept.push([name, table.done()]);
  }
  writer.u2(kept.length);
  for (const [name, table] of kept) writer.u2(name).u4(table.length).bytes(table);
  return writer.done();
}

// The declaration of a class, without the code of its methods: enough for javac.
export function declareClass(name, parent, methods) {
  const pool = new Pool(new Reader(Uint8Array.of(0, 1)));
  const body = new Writer().u2(0x21, pool.class(name), pool.class(parent), 0, 0, methods.length);
  for (const method of methods) {
    const at = method.indexOf('(');
    body.u2(0x101, pool.utf8(method.slice(0, at)), pool.utf8(method.slice(at)), 0);
  }
  body.u2(0);
  const writer = new Writer().u4(0xcafebabe).u2(0, 52);
  pool.write(writer);
  return writer.bytes(body.done()).done();
}
// Walks a class file; change(kind, member) can replace the attributes of its methods.
export function transformClass(bytes, { instrument = true, addMethods = [] } = {}) {
  const reader = new Reader(bytes);
  const head = [reader.u4(), reader.u2(), reader.u2()];
  const pool = new Pool(reader);
  const body = new Writer();
  if (instrument) for (const [from, to] of Object.entries(REPLACED)) pool.rename(from, to);
  if (instrument) pool.references();
  body.u2(reader.u2(), reader.u2());
  // A class that extends one of those that the laboratory replaces extends the class of the laboratory.
  const parent = reader.u2();
  const above = instrument && parent ? PARENTS[pool.className(parent)] : undefined;
  if (above) pool.retarget(pool.className(parent), '<init>', above);
  body.u2(above ? pool.class(above) : parent);
  const interfaces = reader.u2();
  body.u2(interfaces);
  for (let i = 0; i < interfaces; i++) body.u2(reader.u2());
  function attributes(isMethod, name, type) {
    const count = reader.u2();
    body.u2(count);
    for (let i = 0; i < count; i++) {
      const label = reader.u2();
      const data = reader.take(reader.u4());
      const next =
        isMethod && instrument && pool.text(label) === 'Code'
          ? codeAttribute(pool, data, name === '<init>', type)
          : data;
      body.u2(label).u4(next.length).bytes(next);
    }
  }
  for (const isMethod of [false, true]) {
    const count = reader.u2();
    body.u2(count + (isMethod ? addMethods.length : 0));
    for (let i = 0; i < count; i++) {
      const access = reader.u2();
      const name = reader.u2();
      const type = reader.u2();
      body.u2(access, name, type);
      attributes(isMethod, pool.text(name), pool.text(type));
    }
    if (isMethod)
      for (const { access, name, type, generic } of addMethods) {
        body.u2(access, pool.utf8(name), pool.utf8(type), generic ? 1 : 0);
        if (generic) body.u2(pool.utf8('Signature')).u4(2).u2(pool.utf8(generic));
      }
  }
  attributes(false, '');
  const writer = new Writer().u4(head[0]).u2(head[1], head[2]);
  pool.write(writer);
  return writer.bytes(body.done()).done();
}

// The archives of TeaVM: compressed with gzip, name length, name, data length, data, one entry after the other.
const through = async (bytes, stream) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
export async function transformArchive(archive, change, added = []) {
  const bytes = await through(archive, new DecompressionStream('gzip'));
  const reader = new Reader(bytes);
  const writer = new Writer();
  while (reader.at < bytes.length) {
    const name = reader.take(reader.u2());
    const data = reader.take(reader.u4());
    const next = change(decoder.decode(name), data) ?? data;
    writer.u2(name.length).bytes(name).u4(next.length).bytes(next);
  }
  for (const [name, data] of added) {
    const label = encoder.encode(name);
    writer.u2(label.length).bytes(label).u4(data.length).bytes(data);
  }
  return through(writer.done(), new CompressionStream('gzip'));
}
