// From the text of a program to its sections: labels, data, constants and the list of its instructions. The
// instructions themselves belong to the assembler of each processor.
import { OPEN, SHUT, it } from '../../common/i18n.mjs';
import { EXPORTED, addressOf, fromDouble, fromSingle, isKnown } from './library.mjs';
import { Lines } from './lines.mjs';
import { DATA, TEXT, calculate, nearest, split, tokens } from './text.mjs';

const MAX_LINES = 20000;
const MAX_DATA = 1 << 25;
// What compilers write for the linker, the debugger and other tools: it does not change the program.
const SILENT =
  /^\.(?:cfi_\w+|type|size|file|ident|loc|weak|hidden|local|protected|internal|addrsig\w*|build_version|subsections_via_symbols|att_mnemonic|intel_mnemonic|end|line|title|psize|list|nolist|code64|option|eabi_attribute|variant_pcs|arm|thumb|func|endfunc|weakref|comment|version|print|note)$/;
const REAL = /^\.(?:float|single|double)$/;
class AssemblyError extends Error {
  constructor(message, line) {
    super(message);
    this.line = line;
  }
}

// An expression with thousands of parentheses ends the room of the browser, not that of the assembler.
const told = error =>
  error instanceof RangeError && /call stack|recursion/i.test(error.message)
    ? it`La riga è troppo complicata.`
    : error.message;
// The program read once. places: the distance of each piece of the section .text from the first one, when it is
// known. files: the other files of the project, by path.
// dialect: {style, isRegister, define: {directive: bytes}, reserve, alignPower, zeros, mark, make(tools)}; make returns
// {directive(word,rest), statement(word,rest,list), build(item)} for the instructions of one processor.
export function readSource(source, places, dialect, files) {
  const first = readOnce(source, places, dialect, files);
  // Pieces of .data after a .bss: the linker puts together those of the same section, and .bss after the others.
  return first.grouped ? readOnce(source, places, dialect, files, first.grouped) : first;
}
function readOnce(source, places, dialect, files, bases = null) {
  if (source.split('\n').length > MAX_LINES)
    return { errors: [{ line: MAX_LINES, message: it`Programma troppo lungo.` }] };
  const { style, isRegister, define: DEFINE, reserve: RESERVE } = dialect;
  const gnu = style !== 'nasm';
  const symbols = new Map();
  const numeric = [];
  const pending = [];
  // Where each kind of data begins, as a distance from the first byte, and how much of it has been written.
  const kinds = new Map();
  const chunks = [];
  const total = () => [...kinds.values()].reduce((sum, { size }) => sum + size, 0);
  const store = () => {
    if (!kinds.has(kind)) kinds.set(kind, { base: bases?.get(kind) ?? total(), size: 0 });
    return kinds.get(kind);
  };
  const reach = () => store().base + store().size;
  // Sections: text, data (kind says which one), offsets of a structure, and those that the program does not load.
  let section = 'text';
  let parent = '';
  let line = 0;
  let row = '';
  let order = 0;
  let reached = 0;
  let offset = 0n;
  let structure = null;
  const errors = [];
  const wanted = new Map();
  const globals = new Set();
  const constants = new Map();
  const cells = new Map();
  const points = new Map();
  const readonly = [];
  let kind = 'data';
  const evaluate = (list, find) => calculate(list, find, dialect);
  const fail = message => {
    throw new AssemblyError(message, line);
  };
  const scoped = name => (name.startsWith('.') && !name.startsWith('..') && !gnu ? parent + name : name);
  const here = () =>
    section === 'text'
      ? TEXT + BigInt(places?.[pending.length] ?? reached)
      : section === 'struttura'
        ? offset
        : DATA + BigInt(reach());
  // moving: the names that are addresses, and not numbers. An expression is an address when it moves with them.
  const moving = new Set();
  let drift = 0n;
  const moves = (list, find) => {
    const before = evaluate(list, find);
    drift = 1n;
    try {
      return evaluate(list, find) !== before;
    } finally {
      drift = 0n;
    }
  };
  function lookup(name, at) {
    if (name === '$' || (gnu && name === '.')) return at + drift;
    if (name === '$$') return (at < DATA ? TEXT : DATA + BigInt(store().base)) + drift;
    const local = /^(\d+)([bf])$/.exec(name);
    if (local) {
      const found = numeric.filter(
        l => l.name === local[1] && (local[2] === 'b' ? l.order <= order : l.order > order),
      );
      if (!found.length) fail(it`Etichetta ` + name + it` non trovata.`);
      return (local[2] === 'b' ? found.at(-1) : found[0]).value + drift;
    }
    const key = scoped(name);
    for (const known of [key, name])
      if (symbols.has(known)) return symbols.get(known) + (moving.has(known) ? drift : 0n);
    const outside = addressOf(name.replace(/@(?:PLT|GOTPCREL|GOT)$/i, ''));
    if (outside !== null) return outside;
    const similar = nearest(name, [...symbols.keys(), ...EXPORTED]);
    fail(
      OPEN +
        name +
        it`» non è definito.` +
        (similar ? it` Intendevi «` + similar + SHUT + '?' : it` Manca un’etichetta con questo nome.`),
    );
  }
  function define(name, value, isAddress = true, again = false) {
    const key = scoped(name);
    if (isRegister(name.toLowerCase()))
      fail(OPEN + name + it`» è il nome di un registro e non può essere un’etichetta.`);
    if (symbols.has(key) && !again) fail(it`L’etichetta «` + name + it`» è definita due volte.`);
    if (!name.startsWith('.') || gnu) parent = name;
    symbols.set(key, value);
    if (isAddress && section !== 'struttura') moving.add(key);
    else if (again) moving.delete(key);
  }
  function emit(size, write) {
    if (section === 'struttura') {
      offset += BigInt(size);
      return;
    }
    // Data among the instructions: an assembler puts them where they are written.
    if (section === 'text') {
      if (size > MAX_DATA) fail(it`I dati superano 32 MiB.`);
      if (size) {
        pending.push({ line, order, parent, address: here(), data: size, write });
        reached += size;
      }
      return;
    }
    const at = reach();
    if (total() + size > MAX_DATA) fail(it`I dati superano 32 MiB.`);
    if (write) chunks.push({ at, line, order, parent, write, zero: kind === 'bss' });
    if (kind === 'rodata' && size) readonly.push([at, at + size]);
    store().size += size;
  }
  function dataDirective(word, rest) {
    if (word === '.fill') {
      const [count, size, value] = split(rest).map(part => evaluate(part, name => lookup(name, here())));
      const wide = Math.min(8, Number(size ?? 1n));
      if (!(count >= 0n && wide >= 0 && count * BigInt(wide) <= BigInt(MAX_DATA)))
        fail(it`Dimensione non valida.`);
      const one = Array.from({ length: wide }, (_, k) =>
        k < 4 ? Number((BigInt.asUintN(64, value ?? 0n) >> BigInt(8 * k)) & 255n) : 0,
      );
      emit(Number(count) * wide, () =>
        Uint8Array.from({ length: Number(count) * wide }, (_, k) => one[k % wide]),
      );
      return true;
    }
    if (word === 'times' || word === '.rept') {
      const at = rest.findIndex(
        t => Object.hasOwn(DEFINE, t.t?.toLowerCase()) || Object.hasOwn(RESERVE, t.t?.toLowerCase()),
      );
      if (at < 1) fail(it`times richiede un numero e una direttiva, per esempio: times 10 db 0`);
      const count = Number(evaluate(rest.slice(0, at), name => lookup(name, here())));
      if (!(count >= 0 && count <= MAX_DATA)) fail(it`Numero di ripetizioni non valido.`);
      for (let i = 0; i < count; i++) dataDirective(rest[at].t.toLowerCase(), rest.slice(at + 1));
      return true;
    }
    if (Object.hasOwn(DEFINE, word)) {
      const size = DEFINE[word];
      const parts = split(rest);
      if (!parts.length) fail(word + it` richiede almeno un valore.`);
      if (section === 'data') cells.set(reach(), size);
      for (const part of parts) {
        const text =
          part.length === 1 && part[0].t === '"' && !(gnu && part[0].quote === "'") ? part[0].bytes : null;
        if (text && (size === 1 || text.length > size)) {
          const padded = Math.ceil(text.length / size) * size;
          emit(padded, () => Uint8Array.from({ length: padded }, (_, i) => text[i] ?? 0));
        } else if (REAL.test(word) || part.some(token => token.real !== undefined)) {
          const sign = part[0]?.t === '-' ? -1 : 1;
          const [token, ...more] = part.slice(/^[+-]$/.test(part[0]?.t) ? 1 : 0);
          const number =
            token?.real ??
            { inf: Infinity, infinity: Infinity, nan: NaN, __infinity__: Infinity, __qnan__: NaN }[
              token?.t.toLowerCase()
            ] ??
            Number(token?.t);
          if (more.length || !token || (size !== 4 && size !== 8))
            fail(
              it`Un numero con la virgola occupa 4 o 8 byte: ` +
                (gnu ? it`.float o .double` : it`dd o dq`) +
                '.',
            );
          const bits = size === 4 ? fromSingle(sign * number) : fromDouble(sign * number);
          if (section === 'data') points.set(reach(), size);
          emit(size, () =>
            Uint8Array.from({ length: size }, (_, i) => Number((bits >> BigInt(8 * i)) & 255n)),
          );
        } else {
          emit(size, at => {
            const value = evaluate(part, name => lookup(name, at));
            const bits = BigInt(size * 8);
            if (value >= 1n << bits || value < -(1n << (bits - 1n)))
              fail(it`Il valore ` + value + it` non entra in ` + size + it` byte.`);
            return Uint8Array.from({ length: size }, (_, i) =>
              Number((BigInt.asUintN(64, value) >> BigInt(8 * i)) & 255n),
            );
          });
        }
      }
      return true;
    }
    if (Object.hasOwn(RESERVE, word) || ['.zero', '.skip', '.space'].includes(word)) {
      const [length, filled] = split(rest);
      const count = Number(evaluate(length ?? [], name => lookup(name, here()))) * (RESERVE[word] ?? 1);
      if (!(count >= 0 && count <= MAX_DATA)) fail(it`Dimensione non valida.`);
      const byte = filled ? Number(evaluate(filled, name => lookup(name, here())) & 255n) : 0;
      if (byte) {
        emit(count, () => new Uint8Array(count).fill(byte));
        return true;
      }
      if (section === 'data' && RESERVE[word] > 1) cells.set(reach(), RESERVE[word]);
      emit(count);
      return true;
    }
    if (['.ascii', '.asciz', '.string'].includes(word)) {
      const parts = split(rest);
      if (!parts.length || parts.some(p => p.length !== 1 || p[0].t !== '"'))
        fail(word + it` richiede un testo fra virgolette.`);
      for (const [text] of parts) {
        const bytes = Uint8Array.from(word === '.ascii' ? text.bytes : [...text.bytes, 0]);
        emit(bytes.length, () => bytes);
      }
      return true;
    }
    return false;
  }
  function statement(list) {
    while (list.length > 1 && list[1].t === ':' && list[0].t !== '"') {
      const name = list[0].t;
      if (!gnu && list[2]?.t?.toLowerCase() === 'equ') {
        list = [list[0], ...list.slice(2)];
        break;
      }
      if (/^\d+$/.test(name)) numeric.push({ name, order, value: here() });
      else define(name, here());
      list = list.slice(2);
    }
    if (!list.length) return;
    // «printf wrt ..plt»: how the linker reaches a name, which makes no difference here.
    for (let k; (k = list.findIndex((token, n) => n && token.t.toLowerCase?.() === 'wrt')) > 0;)
      list = list.toSpliced(k, 2);
    const word = list[0].t.toLowerCase();
    const rest = list.slice(1);
    const second = rest[0]?.t?.toLowerCase();
    if (rest[0]?.t === '.req') {
      if (!isRegister(rest[1]?.t?.toLowerCase()))
        fail(it`.req dà un altro nome a un registro, per esempio: conta .req x19`);
      constants.set(list[0].t, [rest[1]]);
      return;
    }
    if (second === 'equ' || second === '=') {
      const find = name => lookup(name, here());
      const value = rest.slice(1);
      define(list[0].t, evaluate(value, find), moves(value, find), second === '=' || gnu);
      return;
    }
    if (word === '.equ' || word === '.set') {
      const [name, value] = split(rest);
      if (!value) fail(word + it` richiede un nome e un valore.`);
      const find = n => lookup(n, here());
      define(name[0].t, evaluate(value, find), moves(value, find), true);
      return;
    }
    if (word === 'section' || word === '.section' || word === 'segment') {
      const name =
        rest[0]?.t === '"' ? new TextDecoder().decode(Uint8Array.from(rest[0].bytes)) : (second ?? '');
      const found = /^\.?(data|bss|rodata)/.exec(name);
      if (/^(?:\.text|text|\.code|code$|\.init$)/.test(name)) {
        section = 'text';
      } else if (found) {
        section = 'data';
        kind = found[1];
      }
      // Notes for the linker and the debugger never reach the memory of the program.
      else if (
        /^\.(?:note|debug|comment|eh_frame|gnu|symtab|strtab|stab|llvm|arm\.attributes|drectve)/.test(name)
      ) {
        section = 'nota';
      } else {
        fail(it`Sezione sconosciuta: ` + (rest[0]?.t ?? '') + it`. Usa .text, .data o .bss.`);
      }
      return;
    }
    if (word === '.text') {
      section = 'text';
      return;
    }
    if (['.data', '.bss', '.rodata'].includes(word)) {
      section = 'data';
      kind = word.slice(1);
      return;
    }
    // Offsets of the fields of a structure.
    if (word === '.struct' || word === 'absolute' || word === 'struc') {
      structure = { section, kind, name: word === 'struc' ? rest[0]?.t : null };
      offset = word === 'struc' ? 0n : evaluate(rest, name => lookup(name, here()));
      section = 'struttura';
      if (structure.name) define(structure.name, 0n, false);
      return;
    }
    if (word === 'endstruc' || word === 'ends') {
      if (!structure) fail(word + it` senza struc.`);
      if (structure.name) define(structure.name + '_size', offset, false);
      ({ section, kind } = structure);
      structure = null;
      return;
    }
    if (word === 'istruc') {
      structure = { from: here(), filling: true };
      return;
    }
    if ((word === 'at' && structure?.filling) || word === 'iend') {
      const [field, ...more] = split(rest);
      const size = word === 'iend' ? null : evaluate(field, name => lookup(name, here()));
      if (size !== null) {
        const gap = Number(structure.from + size - here());
        if (gap < 0) fail(it`I campi di istruc vanno nell’ordine della struttura.`);
        emit(gap);
        const list = more.flatMap((part, k) => (k ? [{ t: ',' }, ...part] : part));
        if (!dataDirective(list[0]?.t?.toLowerCase() ?? '', list.slice(1)))
          fail(it`Dopo il nome del campo serve una direttiva come dd o db.`);
      } else {
        structure = null;
      }
      return;
    }
    if (word === '.comm' || word === '.lcomm' || word === 'common') {
      const [name, length, edge] = word === 'common' ? [[rest[0]], [rest[1]]] : split(rest);
      if (!name?.[0] || !length?.[0]) fail(word + it` richiede un nome e una dimensione.`);
      const back = [section, kind];
      section = 'data';
      kind = 'bss';
      const n = edge ? Number(evaluate(edge, key => lookup(key, here()))) : 8;
      emit((n - (reach() % n)) % n);
      define(name[0].t, here());
      emit(Number(evaluate(length, key => lookup(key, here()))));
      [section, kind] = back;
      return;
    }
    if (section === 'nota' && (word.startsWith('.') || Object.hasOwn(DEFINE, word))) return;
    if (['global', '.global', '.globl'].includes(word)) {
      for (const part of split(rest)) if (part[0]) globals.add(part[0].t);
      return;
    }
    if (word === 'extern' || word === '.extern') {
      const lost = split(rest)
        .map(part => part[0]?.t)
        .find(name => name && !isKnown(name));
      if (lost && !wanted.has(lost)) wanted.set(lost, line);
      return;
    }
    if (SILENT.test(word) || language.directive(word, rest)) return;
    if (['align', '.align', '.balign', '.p2align', 'alignb'].includes(word)) {
      const given = Number(evaluate(split(rest)[0] ?? [], name => lookup(name, here())));
      const n = word === '.p2align' || (word === '.align' && dialect.alignPower) ? 2 ** given : given;
      if (!(n > 0 && n <= 4096)) fail(it`Allineamento non valido.`);
      if (section === 'struttura') {
        offset += (BigInt(n) - (offset % BigInt(n))) % BigInt(n);
      } else if (section === 'data') {
        emit((n - (reach() % n)) % n);
      } else if (section === 'text') {
        const gap = Number((BigInt(n) - (here() % BigInt(n))) % BigInt(n));
        if (gap) {
          emit(gap, at => dialect.padding(gap, at));
          pending.at(-1).padding = true;
        }
      }
      return;
    }
    if (dataDirective(word, rest)) return;
    // NASM accepts a label without a colon in front of data: conta dq 0
    if (second && (Object.hasOwn(DEFINE, second) || Object.hasOwn(RESERVE, second) || second === 'times')) {
      define(list[0].t, here());
      dataDirective(second, rest.slice(1));
      return;
    }
    if (word.startsWith('.') && !language.knows(word)) fail(it`Direttiva sconosciuta: ` + word);
    if (section !== 'text')
      fail(
        it`Le istruzioni vanno nella sezione .text. Scrivi «` +
          (gnu ? '.text' : 'section .text') +
          it`» prima di questa riga.`,
      );
    pending.push({ line, order, parent, row, address: here(), ...language.statement(word, rest, list) });
    reached += 4;
  }
  // %define and %assign give a name to a value; the other words of the macros belong to lines.mjs.
  function macros(list) {
    if (list[1]?.t === '.req') return list;
    if (list[0]?.t === '.unreq') {
      constants.delete(list[1]?.t);
      return [];
    }
    const word = gnu ? '' : (list[0]?.t?.toLowerCase() ?? '').replace(/^%[ix]+(?=define|assign)/, '%');
    if (word === '%define' || word === '%assign') {
      const name = list[1]?.t;
      if (!name || !/^[a-z_.?@\u00c0-\u024f]/i.test(name))
        fail(word + it` richiede un nome, per esempio ` + word + it` LIMITE 10`);
      constants.set(
        name,
        word === '%assign'
          ? [{ t: String(evaluate(expand(list.slice(2)), n => lookup(n, here()))) }]
          : expand(list.slice(2)),
      );
      return [];
    }
    if (word === '%undef') {
      constants.delete(list[1]?.t);
      return [];
    }
    if (/^%[a-z]/.test(word)) fail(it`La direttiva ` + word + it` di NASM non è disponibile nel simulatore.`);
    return expand(list);
  }
  const expand = list =>
    constants.size
      ? list.flatMap(token => (constants.get(token.t) ? [...constants.get(token.t)] : [token]))
      : list;
  let pendingAddress = 0n;
  // What the language of the processor needs to read an operand: names have the value they have at the
  // instruction that is being built.
  const find = name => lookup(name, pendingAddress);
  const language = dialect.make({
    gnu,
    att: dialect.att,
    symbols,
    fail,
    split,
    value: list => evaluate(list, find),
    moves: list => moves(list, find),
    at: () => pendingAddress,
    end: () => TEXT + BigInt(reached),
  });
  const named = name => symbols.has(scoped(name)) || constants.has(name);
  const near = path => path.split('/').at(-1);
  const reader = new Lines(source, {
    gnu,
    mark: dialect.mark,
    fail: message => {
      line = reader.line;
      fail(message);
    },
    known: named,
    value: text => evaluate(expand(tokens(text, style)), name => lookup(name, here())),
    file: name => {
      const found =
        files?.[name.replace(/^(?:\.\.?\/)+/, '')] ??
        Object.entries(files ?? {}).find(([path]) => near(path) === near(name))?.[1];
      return found;
    },
  });
  for (;;) {
    try {
      const item = reader.next();
      if (!item) break;
      ({ line } = item);
      row = item.text;
      order++;
      let list = macros(tokens(row, style));
      while (list.length) {
        const stop = list.findIndex(t => t.t === ';');
        const one = stop < 0 ? list : list.slice(0, stop);
        list = stop < 0 ? [] : list.slice(stop + 1);
        statement(one);
      }
    } catch (e) {
      if (!(e instanceof Error) || e instanceof TypeError) throw e;
      errors.push({ line: e.line ?? line, message: told(e) });
      if (errors.length >= 20) break;
    }
  }

  const inOrder = [...kinds].sort(([a], [b]) => (a === 'bss') - (b === 'bss'));
  const grouped = new Map();
  let from = 0;
  for (const [name, { size }] of inOrder) {
    grouped.set(name, from);
    from += size;
  }
  if (!errors.length && !bases && inOrder.some(([name, { base }]) => base !== grouped.get(name)))
    return { errors, grouped };
  for (const [name, at] of wanted)
    if (!symbols.has(name))
      errors.push({
        line: at,
        message: it`«${name}» non è fra le funzioni della libreria C che il simulatore conosce. Ci sono, fra le altre, printf, puts, scanf, malloc, free, strlen, atoi, exit.`,
      });
  const instructions = [];
  const items = [];
  const among = [];
  for (const item of pending) {
    ({ line, order, parent } = item);
    pendingAddress = item.address;
    if (item.data !== undefined) {
      items.push({ address: item.address, size: item.data, padding: item.padding });
      among.push(item);
      continue;
    }
    try {
      const made = { line, address: item.address, source: item.row.trim(), ...language.build(item) };
      instructions.push(made);
      items.push(made);
    } catch (e) {
      errors.push({ line, message: told(e) });
      if (errors.length >= 20) break;
    }
  }
  // The section .text as it is in memory; the assembler of the processor adds the bytes of the instructions.
  const written = [];
  for (const item of among) {
    const { address, data: size, write } = item;
    ({ line, order, parent } = item);
    try {
      written.push([address, write ? write(address) : new Uint8Array(size)]);
    } catch (e) {
      errors.push({ line, message: told(e) });
      if (errors.length >= 20) break;
    }
  }
  const data = new Uint8Array(total());
  for (const chunk of chunks) {
    ({ line, order, parent } = chunk);
    try {
      const bytes = chunk.write(DATA + BigInt(chunk.at));
      if (chunk.zero && bytes.some(Boolean))
        fail(
          it`La sezione .bss contiene soltanto spazio a zero, da riservare con ` +
            dialect.zeros +
            it`. I valori iniziali vanno nella sezione .data.`,
        );
      data.set(bytes, chunk.at);
    } catch (e) {
      errors.push({ line, message: told(e) });
      if (errors.length >= 20) break;
    }
  }
  if (errors.length) return { errors: errors.sort((a, b) => a.line - b.line) };
  if (!instructions.length)
    return { errors: [{ line: 1, message: it`Il programma non contiene istruzioni.` }] };
  const entry = symbols.get('_start') ?? symbols.get('main') ?? TEXT;
  const skips = new Map(
    items.filter(item => item.padding).map(({ address, size }) => [address, address + BigInt(size)]),
  );
  return {
    errors: [],
    text: source,
    skips,
    instructions,
    items,
    written,
    floating: instructions.some(i => i.family === 'vector' || i.ops?.some(o => o.vector)),
    data,
    symbols,
    cells,
    points,
    readonly,
    entry,
    gnu,
    hasStart: symbols.has('_start') || symbols.has('main'),
    ...language.finish?.(),
  };
}
// The bytes of the section .text: instructions, the data written among them, and the constants after them.
export function image({ instructions, written, pool, poolAt }, end, bytesOf) {
  const size = Number((pool?.length ? poolAt + BigInt(pool.length) : end) - TEXT);
  const bytes = new Uint8Array(Math.max(4096, Math.ceil(size / 4096) * 4096));
  for (const [address, data] of written) bytes.set(data, Number(address - TEXT));
  for (const item of instructions) bytes.set(bytesOf(item), Number(item.address - TEXT));
  if (pool?.length) bytes.set(pool, Number(poolAt - TEXT));
  return bytes;
}
