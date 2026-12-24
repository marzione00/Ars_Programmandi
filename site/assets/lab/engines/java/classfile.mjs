// The format of a compiled Java class: reading and writing it, its table of constants, the instructions of a method.
import { it } from '../../../common/i18n.mjs';

// the length of the call to a static method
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
export class Writer {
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
  // A method named without calling it, as in String::charAt: the same change as for the calls. changes: METHODS of
  // transform.mjs.
  references(changes) {
    for (const entry of [...this.entries]) {
      if (entry?.tag === HANDLE && /[5-9]/.test(entry.data[0])) {
        const { owner, name, type } = this.member(this.index(this.entries.indexOf(entry), 1));
        const fixed = entry.data[0] === 6;
        const own = changes.get((fixed ? '!' : '') + owner + '.' + name + type);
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
function range(a, b) {
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}
for (const [length, codes] of [
  [1, [16, 18, ...range(21, 25), ...range(54, 58), 169, 188]],
  [2, [17, 19, 20, 132, ...range(153, 168), ...range(178, 184), 187, 189, 192, 193, 198, 199]],
  [3, [197]],
  [4, [185, 186, 200, 201]],
])
  for (const c of codes) LENGTHS[c] = length;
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
export function parameters(type) {
  const out = [];
  for (const [item] of type.slice(1, type.indexOf(')')).matchAll(/\[*(?:L[^;]*;|[BCDFIJSZ])/g))
    out.push(/^[[L]/.test(item) ? 'a' : ({ J: 'l', F: 'f', D: 'd' }[item] ?? 'i'));
  return out;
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
