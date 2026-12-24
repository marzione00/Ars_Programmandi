// The levels of the memory: what a program reads and writes goes through three caches before the RAM. The
// caches are small ones, so that a short program fills them too; the way they work is the usual one: blocks of
// 64 bytes, and when there is no room the block unused for the longest time goes out.
import { both, it } from '../../common/i18n.mjs';
import { Rows } from '../computer/dram.mjs';
import { sizeOf } from './why.mjs';

const BLOCK = 64n;
export const LEVELS = [
  { name: 'L1', rows: 8, cycles: 4 },
  { name: 'L2', rows: 32, cycles: 14 },
  { name: 'L3', rows: 96, cycles: 50 },
  { name: 'RAM', rows: Infinity, cycles: 200 },
];

class Level {
  constructor(rows) {
    this.slots = Array(rows).fill(null);
    this.places = new Map();
    this.clock = 0;
  }
  find(block, dirty) {
    const slot = this.places.get(block);
    if (slot === undefined) return -1;
    const held = this.slots[slot];
    held.used = ++this.clock;
    held.dirty ||= dirty;
    return slot;
  }
  // Takes a block in, and gives back its place and the block that has gone out.
  take(block, dirty) {
    let slot = this.places.size < this.slots.length ? this.slots.indexOf(null) : 0;
    let out = null;
    if (this.places.size === this.slots.length) {
      this.slots.forEach((held, k) => {
        if (held.used < this.slots[slot].used) slot = k;
      });
      out = this.slots[slot];
      this.places.delete(out.block);
    }
    this.slots[slot] = { block, dirty, used: ++this.clock };
    this.places.set(block, slot);
    return { slot, out };
  }
}
// access({address, size, write, code, count}): count: the readings that fall in those bytes, when they are many.
export class Hierarchy {
  constructor() {
    this.data = new Level(LEVELS[0].rows);
    this.instructions = new Level(LEVELS[0].rows);
    this.shared = [new Level(LEVELS[1].rows), new Level(LEVELS[2].rows)];
    this.found = [0, 0, 0, 0];
    this.cycles = 0;
    this.returned = 0;
    this.rows = new Rows();
  }
  get total() {
    return this.found.reduce((sum, n) => sum + n, 0);
  }
  levels(code = false) {
    return [code ? this.instructions : this.data, ...this.shared];
  }
  access({ address, size = 1, write = false, code = false, count = 0 }) {
    const at = BigInt(address);
    const from = at / BLOCK;
    const to = (at + BigInt(Math.max(1, size)) - 1n) / BLOCK;
    const levels = this.levels(code);
    const blocks = [];
    for (let block = from; block <= to; block++) {
      let level = levels.findIndex((item, k) => item.find(block, write && k === 0) >= 0);
      if (level < 0) level = 3;
      const entered = [];
      for (let k = level - 1; k >= 0; k--) {
        const { slot, out } = levels[k].take(block, write && k === 0);
        entered.push([k, slot, out?.block ?? null]);
        if (out?.dirty) this.#back(levels, k + 1, out.block);
      }
      this.found[level]++;
      this.cycles += LEVELS[level].cycles;
      blocks.push({ block, level, entered, ...(level === 3 ? { row: this.rows.open(block) } : {}) });
    }
    // The other values of the same blocks are already in the nearest cache.
    const more = Math.max(0, count - blocks.length);
    this.found[0] += more;
    this.cycles += more * LEVELS[0].cycles;
    return {
      blocks,
      level: Math.max(...blocks.map(({ level }) => level)),
      cycles: blocks.reduce((sum, { level }) => sum + LEVELS[level].cycles, 0) + more * LEVELS[0].cycles,
    };
  }
  // A block that has been modified goes back to the level below, when it leaves its own.
  #back(levels, k, block) {
    for (; k < levels.length; k++) if (levels[k].find(block, true) >= 0) return;
    this.returned++;
    this.rows.open(block);
  }
}

const align = (n, to) => BigInt(Math.ceil(Number(n) / to) * to);
const cut = (text, length) => (text.length > length ? text.slice(0, length - 1) + '…' : text);
// ---- Python, Java and R do not say where things are. Here the objects lie one after the other, in the order
// in which they are born, with the sizes they have in the usual implementations: CPython, HotSpot, GNU R.
// Functions of R that look only at the head of a vector.
const HEAD_ONLY =
  /^(?:length|nrow|ncol|NROW|NCOL|names|colnames|rownames|dim|class|typeof|levels|attr|seq_along|is\.(?!na$)\w+)$/;
const TYPES = { byte: 1, boolean: 1, char: 2, short: 2, int: 4, float: 4, long: 8, double: 8 };
const STACK = 1n << 46n;
const NAMES = 1n << 45n;
const SMALL = 1n << 44n;
class Places {
  constructor(language) {
    this.language = language;
    this.next = 1n << 20n;
    this.objects = new Map();
    this.values = new Map();
    this.names = new Map();
  }
  take(bytes) {
    const at = this.next;
    this.next += align(Math.max(16, bytes), 16);
    return at;
  }
  // How an object is made: the bytes of its head, those of an element, and whether the elements are elsewhere.
  shape(object) {
    const { title, form } = object;
    if (this.language === 'java') {
      const type = /^(\w+)(?:\[\])+$/.exec(title)?.[1];
      return type
        ? { head: 16, wide: /\]\[\]$/.test(title) ? 4 : (TYPES[type] ?? 4), apart: false }
        : form === 'campi'
          ? { head: 16, wide: 8, apart: false }
          : form === 'chiavi'
            ? { head: 0, wide: 32, apart: true }
            : { head: 16, wide: 4, apart: true };
    }
    if (this.language === 'r')
      return { head: 48, wide: /interi|logico|integer|logical/.test(title) ? 4 : 8, apart: false };
    return form === 'chiavi'
      ? { head: 64, wide: 24, apart: true }
      : form === 'insieme'
        ? { head: 200, wide: 16, apart: true }
        : { head: form === 'campi' ? 48 : 0, wide: 8, apart: true };
  }
  index(object, k) {
    const label = object.items[k]?.label;
    return object.form === 'sequenza' && /^\d+$/.test(label)
      ? Number(label) - (this.language === 'r' ? 1 : 0)
      : k;
  }
  // Where the object is. When it grows too much it moves, as lists do.
  object(object) {
    const shape = this.shape(object);
    const size = Math.max(object.size, object.items.length);
    let known = this.objects.get(object.id);
    if (!known || size > known.room) {
      const room = known
        ? Math.ceil(size * (this.language === 'java' ? 1.5 : 1.125)) + 3
        : Math.max(
            size,
            shape.apart && (this.language === 'java' || ['chiavi', 'insieme'].includes(object.form)) ? 8 : 0,
          );
      const moved = known;
      known = { ...shape, room, at: this.take(shape.head + shape.wide * room) };
      this.objects.set(object.id, known);
      if (moved) known.from = moved;
    }
    return known;
  }
  // A number or a text that is an object by itself, in Python and in the collections of Java.
  value(text) {
    const n = /^-?\d+$/.test(text) ? Number(text) : NaN;
    if (n >= (this.language === 'java' ? -128 : -5) && n <= (this.language === 'java' ? 127 : 256))
      return { address: SMALL + BigInt(n + 128) * 32n, size: 16 };
    if (/^(?:True|False|None|true|false|null)$/.test(text))
      return { address: SMALL - BigInt(text.length) * 32n, size: 16 };
    if (!this.values.has(text)) this.values.set(text, this.take(/^["']/.test(text) ? 49 + text.length : 24));
    return { address: this.values.get(text), size: 16 };
  }
  // The place of a name: in the frame of its function, or in a table of names.
  name(state, id, label) {
    const depth = state.stack.findIndex(frame => frame.id === id);
    const frame = state.stack[depth];
    if (!frame) return null;
    if (!this.names.has(id)) this.names.set(id, new Map());
    const slots = this.names.get(id);
    if (!slots.has(label)) slots.set(label, slots.size);
    const slot = BigInt(slots.get(label));
    if (this.language === 'r') return { address: NAMES + BigInt(id % 4096) * 4096n + slot * 56n, size: 16 };
    return frame.kind === 'file'
      ? { address: NAMES + slot * 16n, size: 16 }
      : { address: STACK - BigInt(depth + 1) * 192n + slot * 8n, size: 8 };
  }
}

// What each step reads and writes: {what, address, size, write, count}. tale: the one that tells the recording,
// which knows where every value comes from. C++ gives the address of everything; for the others see Places.
class Accesses {
  constructor(recording, tale, language) {
    this.recording = recording;
    this.tale = tale;
    this.language = language;
    this.places = language === 'cpp' ? null : new Places(language);
  }
  of(n) {
    const step = this.recording.step(n);
    this.step = step;
    this.n = n;
    this.before = this.recording.state(n - 1);
    this.after = this.recording.state(n);
    this.list = [];
    this.reads(this.tale.scenes(n));
    this.writes();
    return this.list;
  }
  add(what, place, write = false, count = 0) {
    if (place?.address && place.size > 0)
      this.list.push({ what, ...place, write, ...(count ? { count } : {}) });
  }
  // ---- What is read: the names and the elements of the expressions, then what the drawing shows besides.
  reads(scenes) {
    const { tale, step, before, language } = this;
    const known = new Set();
    const read = (place, what) => {
      const [kind, id, ...rest] = (place ?? '').split(':');
      if (!known.has(place + ' ' + what)) {
        known.add(place).add(place + ' ' + what);
        this.#read(kind, Number(id), rest.join(':'), what);
      }
    };
    if (language === 'r') {
      for (const item of step.reads ?? []) read(tale.reads(item).from, item.name);
      for (const sum of step.sums ?? []) this.#vectors(sum);
    } else {
      for (const item of step.values)
        if (tale.voice.reads.includes(item.kind)) {
          const { name, from } = tale.reading(item);
          read(from, cut(name, 40));
        }
    }
    for (const scene of scenes)
      if (scene.phase === 'Legge')
        for (const place of scene.lit)
          if (!known.has(place)) {
            const [kind, id, ...rest] = place.split(':');
            if (kind === 'nome') {
              read(place, rest.join(':'));
            } else if (kind === 'parte') {
              const object = before.heap.get(Number(id));
              if (object) read(place, part(before, object, Number(rest[0])));
            }
          }
  }
  #read(kind, id, rest, what) {
    const { before, places } = this;
    if (kind === 'nome') {
      const item = before.stack.find(frame => frame.id === id)?.vars.find(({ label }) => label === rest);
      if (!item) return;
      if (!places) {
        if (!item.own && !item.head) this.#at(rest, item, false);
        return;
      }
      this.add(this.#name(rest), places.name(before, id, rest));
      if (this.language === 'python' && !item.ref && item.text !== both('funzione', 'function'))
        this.add(it`il valore di ` + rest, places.value(item.text));
    } else if (kind === 'parte') {
      const object = before.heap.get(id);
      if (object?.items[Number(rest)]) this.#part(object, Number(rest), what, false);
    } else if (kind === 'oggetto' && places) {
      const object = before.heap.get(id);
      if (object) this.add(what, { address: places.object(object).at, size: 8 });
    }
  }
  // In Python and in R a name and its value are in two different places.
  #name(label) {
    return this.language === 'java' ? label : it`il nome ` + label;
  }
  #at(what, item, write) {
    if (item.at) this.add(what, { address: item.at, size: Math.max(1, sizeOf(item, 'cpp')) }, write);
  }
  #part(object, k, what, write) {
    const { places } = this;
    const item = object.items[k];
    if (!places) {
      if (!item.own) this.#at(what, item, write);
      return;
    }
    const { at, head, wide, apart } = places.object(object);
    this.add(what, { address: at + BigInt(head + wide * places.index(object, k)), size: wide }, write);
    if (apart && !item.ref && !write) this.add(it`il valore di ` + what, places.value(item.text));
  }
  #whole(object, what, write) {
    const { at, head, wide } = this.places.object(object);
    const many = Math.max(1, object.size);
    this.add(
      what,
      { address: at + BigInt(head), size: Math.max(wide, Math.min(wide * many, 1 << 20)) },
      write,
      many,
    );
  }
  // R works on whole vectors.
  #vectors({ kind, operands, taken, name }) {
    if (HEAD_ONLY.test(name)) return;
    const { before, places } = this;
    operands.forEach(({ source }, i) => {
      const object = before.heap.get(
        [before.stack.at(-1), before.stack[0]]
          .map(frame => frame?.vars.find(({ label }) => label === source))
          .find(Boolean)?.ref,
      );
      if (!object || object.size < 2) return;
      if (kind === 'scelta' && !i) {
        const { at, head, wide } = places.object(object);
        for (const k of taken.slice(0, 64))
          if (k > 0) this.add(`${source}[${k}]`, { address: at + BigInt(head + wide * (k - 1)), size: wide });
      } else if (['vettori', 'riassunto', 'elementi', 'filtro', 'scelta'].includes(kind)) {
        this.#whole(object, both('tutto ', 'all of ') + source, false);
      }
    });
  }
  // ---- What is written: the names, the parts that change, the objects that are born.
  writes() {
    const { before, after, places, language, n } = this;
    const old = new Map(before.stack.map(frame => [frame.id, frame]));
    const same = (item, past) => past && past.text === item.text && past.ref === item.ref;
    for (const [id, object] of after.heap) {
      const past = before.heap.get(id);
      if (past?.items === object.items && past.size === object.size) continue;
      if (!past) {
        // The global data of a program are in memory before it starts.
        if (places) this.#whole(object, it`il nuovo oggetto ${called(after, id)}`, true);
        else if (n > 1)
          object.items.slice(0, 256).forEach((item, k) => {
            if (item.text !== '?') this.#part(object, k, part(after, object, k), true);
          });
        continue;
      }
      if (places) {
        const had = places.objects.get(id) ?? places.object(past);
        const now = places.object(object);
        if (now !== had && now.from === had) {
          this.#whole(object, it`${called(after, id)}, copiato in uno spazio più grande`, true);
          continue;
        }
      }
      object.items.slice(0, 256).forEach((item, k) => {
        const was = past.items[k];
        if (!(same(item, was) && was.label === item.label) && item.text !== '?')
          this.#part(object, k, part(after, object, k), true);
      });
    }
    for (const frame of after.stack) {
      const was = new Map((old.get(frame.id)?.vars ?? []).map(item => [item.label, item]));
      for (const item of frame.vars) {
        if (
          same(item, was.get(item.label)) ||
          ['…', '?'].includes(item.text) ||
          item.own ||
          item.head ||
          item.alias ||
          (language === 'java' && item.label === 'this')
        )
          continue;
        if (places) this.add(this.#name(item.label), places.name(after, frame.id, item.label), true);
        else this.#at(item.label, item, true);
      }
    }
  }
}
// How the program calls an object, and a part of it: the variable that leads there, or its type.
function called(state, id, depth = 0) {
  const name = state.stack
    .toReversed()
    .flatMap(({ vars }) => vars)
    .find(({ ref, label }) => ref === id && label !== 'this')?.label;
  if (name) return name;
  if (depth < 4)
    for (const holder of state.heap.values()) {
      const k = holder.items.findIndex(({ ref }) => ref === id);
      if (k >= 0) return part(state, holder, k, depth + 1);
    }
  return state.heap.get(id)?.title ?? it`un oggetto`;
}
function part(state, object, k, depth = 0) {
  const { label } = object.items[k] ?? {};
  const name = called(state, object.id, depth);
  return object.form === 'campi'
    ? `${name}.${label}`
    : object.size === 1 && !label
      ? '*' + name
      : `${name}[${label || k}]`;
}

// Where a block is, in words, when the addresses are those of the model.
export function areaOf(block) {
  const at = block * BLOCK;
  return at >= STACK - (1n << 30n)
    ? 'stack'
    : at >= NAMES
      ? it`tabella dei nomi`
      : at >= SMALL - (1n << 20n)
        ? it`numeri piccoli e costanti`
        : it`heap, blocco ${(at >> 6n) - (1n << 14n)}`;
}

// The hierarchy after a step, with what the step has done to it. The counts start again when the program goes
// back or when another one takes its place.
export class MemoryWork {
  #reset(key, first) {
    this.key = key;
    this.first = this.at = first;
    this.memory = new Hierarchy();
    this.fetches = 0;
    this.step = [];
  }
  // add(k): the accesses of the step k.
  #until(key, first, last, add) {
    if (this.key !== key || last < this.at || (first > this.first && this.at < first))
      this.#reset(key, first);
    for (; this.at < last;)
      this.step = add(++this.at).map(item => ({ ...item, ...this.memory.access(item) }));
    return this;
  }
  program(recording, tale, language, n) {
    if (this.key !== recording || n < this.at) this.accesses = new Accesses(recording, tale, language);
    return this.#until(recording, recording.first, n, k => this.accesses.of(k));
  }
  // name(address): how the program calls a place.
  machine(machine, name) {
    const { history, steps, program } = machine;
    const first = steps - history.length;
    return this.#until(program, first, steps, k => {
      const { instruction: i, reads, writes } = history[k - first - 1];
      return [
        { what: it`istruzione`, address: i.address, size: Number(i.next - i.address), code: true },
        ...reads.map(({ address, size }) => ({ what: name(address), address, size, write: false })),
        ...writes.map(([, , old, address]) => ({
          what: name(address),
          address,
          size: old.length,
          write: true,
        })),
      ];
    });
  }
}
