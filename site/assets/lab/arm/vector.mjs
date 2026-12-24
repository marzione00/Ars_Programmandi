// Numbers with the point on AArch64: the registers d (8 bytes) and s (4 bytes), which are the lower part of the same
// 32 registers, and the instructions that work on one number. The operations on many numbers together (v0.4s) are
// not here. Names, machine code, execution and story: the rest of the simulator only knows that they exist.
import { it } from '../../i18n.mjs';
import { toDouble, toSingle, fromDouble, fromSingle } from '../asm/library.mjs';
import { single } from '../x86/vector.mjs';
import { Fault, signed } from '../asm/computer.mjs';

export const FIRST = 32;
export const VECTORS = new Map(
  Array.from({ length: 32 }, (_, k) =>
    [
      ['d', 8],
      ['s', 4],
      ['q', 16],
    ].map(([letter, size]) => [
      letter + k,
      { kind: 'reg', vector: true, reg: FIRST + k, size, name: letter + k },
    ]),
  ).flat(),
);
const M64 = (1n << 64n) - 1n;

// Shapes: F register s or d of the size of the instruction, R register x or w, i number, z the number 0.0, c condition.
const T = {};
const add = (name, shape, form, text, extra = {}) => {
  T[name] = { name, shape, form, text, family: 'vector', group: it`Virgola mobile`, ...extra };
};
for (const [name, code, verb, sign] of [
  ['fmul', 0, it`Moltiplica i due numeri.`, '×'],
  ['fdiv', 1, it`Divide il secondo operando per il terzo.`, '/'],
  ['fadd', 2, it`Somma i due numeri.`, '+'],
  ['fsub', 3, it`Sottrae il terzo operando dal secondo.`, '−'],
  ['fmax', 4, it`Conserva il maggiore dei due.`, 'max'],
  ['fmin', 5, it`Conserva il minore dei due.`, 'min'],
  ['fmaxnm', 6, it`Conserva il maggiore dei due; un valore che non è un numero viene ignorato.`, 'max'],
  ['fminnm', 7, it`Conserva il minore dei due; un valore che non è un numero viene ignorato.`, 'min'],
  ['fnmul', 8, it`Moltiplica i due numeri e cambia il segno.`, '× −'],
])
  add(name, 'FFF', 'd0, d1, d2', verb, { two: code, sign });
for (const [name, code, text] of [
  ['fabs', 1, it`Toglie il segno.`],
  ['fneg', 2, it`Cambia il segno.`],
  ['fsqrt', 3, it`Calcola la radice quadrata.`],
  ['frintn', 8, it`Arrotonda all’intero più vicino.`],
  ['frintp', 9, it`Arrotonda verso l’alto.`],
  ['frintm', 10, it`Arrotonda verso il basso.`],
  ['frintz', 11, it`Toglie la parte dopo la virgola.`],
  ['frinta', 12, it`Arrotonda all’intero più vicino; a metà strada, lontano dallo zero.`],
  ['frintx', 14, it`Arrotonda all’intero più vicino.`],
  ['frinti', 15, it`Arrotonda all’intero più vicino.`],
])
  add(name, 'FF', 'd0, d1', text, { one: code });
for (const [name, o1, o0, text] of [
  [
    'fmadd',
    0,
    0,
    it`Moltiplica il secondo e il terzo operando e somma il quarto, arrotondando una volta sola.`,
  ],
  ['fmsub', 0, 1, it`Sottrae dal quarto operando il prodotto degli altri due, arrotondando una volta sola.`],
  ['fnmadd', 1, 0, it`Come fmadd, con il segno cambiato.`],
  ['fnmsub', 1, 1, it`Moltiplica il secondo e il terzo operando e sottrae il quarto.`],
])
  add(name, 'FFFF', 'd0, d1, d2, d3', text, { three: [o1, o0] });
add('movi', 'Fi', 'd0, #0', it`Azzera un registro d.`, { zero: true });
add('fcvt', 'GG', 'd0, s1', it`Passa dalla precisione singola alla doppia o viceversa.`, {});
add(
  'fmov',
  'FF FR RF Fi',
  'd0, d1',
  it`Copia un numero fra registri, oppure i bit fra un registro d e uno x senza trasformarli.`,
  {},
);
add(
  'fcmp',
  'FF Fz',
  'd0, d1',
  it`Confronta due numeri e scrive l’esito nei flag. Dopo si usano b.gt, b.mi, b.eq.`,
  { compares: 0 },
);
add(
  'fcmpe',
  'FF Fz',
  'd0, d1',
  it`Come fcmp; se un operando non è un numero segnala un’eccezione, che di solito viene ignorata.`,
  { compares: 1 },
);
add('fcsel', 'FFFc', 'd0, d1, d2, gt', it`Copia uno dei due numeri secondo la condizione.`, {});
for (const [name, code, text] of [
  ['scvtf', [0, 2], it`Trasforma un intero con segno in un numero con la virgola.`],
  ['ucvtf', [0, 3], it`Trasforma un intero senza segno in un numero con la virgola.`],
])
  add(name, 'FR FF', 'd0, x1', text, { from: code });
for (const [name, code, how, sign] of [
  ['fcvtzs', [3, 0], 'trunc', true],
  ['fcvtzu', [3, 1], 'trunc', false],
  ['fcvtns', [0, 0], 'near', true],
  ['fcvtnu', [0, 1], 'near', false],
  ['fcvtas', [0, 4], 'away', true],
  ['fcvtau', [0, 5], 'away', false],
  ['fcvtps', [1, 0], 'ceil', true],
  ['fcvtpu', [1, 1], 'ceil', false],
  ['fcvtms', [2, 0], 'floor', true],
  ['fcvtmu', [2, 1], 'floor', false],
])
  add(
    name,
    'RF FF',
    'x0, d1',
    it`Trasforma un numero in un intero ${sign ? it`con segno` : it`senza segno`}: ${{ trunc: it`la parte dopo la virgola si perde`, near: it`il più vicino`, away: it`il più vicino; a metà strada, il più lontano dallo zero`, ceil: it`arrotonda verso l’alto`, floor: it`arrotonda verso il basso` }[how]}.`,
    { to: code, how, sign },
  );
export const NAMES = Object.keys(T);
export const vector = name => (Object.hasOwn(T, name) ? T[name] : null);
// The instructions on memory also accept these registers.
export const LOADS = /^(?:ldr|str|ldp|stp|ldur|stur)$/;

// ---- Operands. Returns {size, shape}.
export function check(known, ops, fail) {
  const { name } = known;
  const isF = o => o.vector && o.size < 16;
  const fits = (letter, o) =>
    ({
      F: isF(o),
      G: isF(o),
      R: o.kind === 'reg' && !o.vector && !o.sp,
      i: o.kind === 'real' || o.kind === 'imm',
      z: (o.kind === 'real' || o.kind === 'imm') && Number(o.value) === 0,
      c: o.kind === 'cond',
    })[letter];
  const shape = known.shape
    .split(' ')
    .find(form => form.length === ops.length && [...form].every((letter, k) => fits(letter, ops[k])));
  if (!shape)
    fail(
      it`${name} lavora con i registri d (precisione doppia) e s (singola). Si scrive, per esempio, ${name} ${known.form}.`,
    );
  const points = ops.filter(o => o.vector);
  const size = points[0].size;
  if (shape === 'GG') {
    if (ops[0].size === ops[1].size) fail(it`fcvt cambia la precisione: serve un registro d e uno s.`);
  } else if (points.some(o => o.size !== size)) {
    fail(
      it`Gli operandi hanno precisioni diverse: ${points.map(o => o.name).join(', ')}. Per passare da una all’altra si usa fcvt.`,
    );
  }
  if (name === 'fmov' && /^(?:FR|RF)$/.test(shape)) {
    const whole = ops.find(o => !o.vector);
    if (whole.size !== size)
      fail(it`fmov copia i bit fra registri della stessa dimensione: d con x, s con w.`);
  }
  if (name === 'movi') {
    if (ops[0].size !== 8 || Number(ops[1].value) !== 0)
      fail(it`Di movi il simulatore conosce soltanto la forma che azzera un registro: movi d0, #0.`);
    return { size, shape };
  }
  if (shape === 'Fi' && immediate(Number(ops[1].value)) === null)
    fail(
      it`Il numero ${ops[1].value} non si può scrivere in fmov, che accetta soltanto valori come 0.5, 1.0, 3.25, 10.0. Mettilo nei dati con .double e leggilo con ldr.${Number(ops[1].value) === 0 ? it` Per lo zero: fmov d0, xzr.` : ''}`,
    );
  return { size, shape };
}
// The 256 numbers that fmov can hold: (16 to 31)/16 multiplied by a power of two from 1/8 to 16.
function immediate(value) {
  for (let k = 0; k < 256; k++) if (spread(k) === value) return k;
  return null;
}
const spread = k => (((k & 128 ? -1 : 1) * (16 + (k & 15))) / 16) * 2 ** ((((k >> 4) & 7) ^ 4) - 3);

// ---- Machine code. word and condition: see encoder.mjs.
export function encode(i, word, codeOf) {
  const {
    known,
    ops: [a, b, c, d],
    size,
    shape,
  } = i;
  const type = size === 8 ? 1 : 0;
  const R = o => (o.vector ? o.reg - FIRST : o.reg);
  const base = (...parts) => word([0b11110, 24], [type, 22], [1, 21], ...parts);
  if (known.zero) return word([0x2f00e400, 0], [R(a), 0]);
  if (known.two !== undefined) return base([R(c), 16], [known.two, 12], [2, 10], [R(b), 5], [R(a), 0]);
  if (known.one !== undefined) return base([known.one, 15], [0b10000, 10], [R(b), 5], [R(a), 0]);
  if (known.three)
    return word(
      [0b11111, 24],
      [type, 22],
      [known.three[0], 21],
      [R(c), 16],
      [known.three[1], 15],
      [R(d), 10],
      [R(b), 5],
      [R(a), 0],
    );
  if (i.name === 'fcvt')
    return word(
      [0b11110, 24],
      [b.size === 8 ? 1 : 0, 22],
      [1, 21],
      [a.size === 8 ? 5 : 4, 15],
      [0b10000, 10],
      [R(b), 5],
      [R(a), 0],
    );
  if (known.compares !== undefined)
    return base(
      [shape === 'Fz' ? 0 : R(b), 16],
      [8, 10],
      [R(a), 5],
      [(known.compares << 4) | (shape === 'Fz' ? 8 : 0), 0],
    );
  if (i.name === 'fcsel') return base([R(c), 16], [codeOf(d), 12], [3, 10], [R(b), 5], [R(a), 0]);
  // Between two registers with the point: the integer stays there too.
  if (known.from && b.vector)
    return word(
      [name => (name === 'scvtf' ? 0x5e21d800 : 0x7e21d800), 0].map((part, k) => (k ? part : part(i.name))),
      [type, 22],
      [R(b), 5],
      [R(a), 0],
    );
  if (known.to && a.vector) {
    const [mode, opcode] = known.to;
    return word(
      [0x5e210800, 0],
      [opcode & 1, 29],
      [mode & 1, 23],
      [type, 22],
      [opcode > 3 ? 28 : 26 + (mode >> 1), 12],
      [R(b), 5],
      [R(a), 0],
    );
  }
  const whole = ([mode, opcode], s, to, from) =>
    word(
      [s === 8 ? 1 : 0, 31],
      [0b11110, 24],
      [type, 22],
      [1, 21],
      [mode, 19],
      [opcode, 16],
      [R(from), 5],
      [R(to), 0],
    );
  if (known.from) return whole(known.from, b.size, a, b);
  if (known.to) return whole(known.to, a.size, a, b);
  if (shape === 'FF') return base([0, 15], [0b10000, 10], [R(b), 5], [R(a), 0]);
  if (shape === 'Fi') return base([immediate(Number(b.value)), 13], [4, 10], [R(a), 0]);
  return shape === 'FR' ? whole([0, 7], b.size, a, b) : whole([0, 6], a.size, a, b);
}
// Loads and stores of these registers: the same word as for the others, with one bit more.
export const memoryBits = (name, size, pair) =>
  pair
    ? [
        [{ 4: 0, 8: 1, 16: 2 }[size], 30],
        [1, 26],
      ]
    : [
        [{ 4: 2, 8: 3, 16: 0 }[size], 30],
        [1, 26],
      ];

// ---- Execution
const near = x => {
  const low = Math.floor(x);
  const rest = x - low;
  return rest < 0.5 ? low : rest > 0.5 ? low + 1 : low % 2 ? low + 1 : low;
};
const away = x => Math.sign(x) * Math.floor(Math.abs(x) + 0.5);
const HOW = { trunc: Math.trunc, near, away, ceil: Math.ceil, floor: Math.floor };
const read = (bits, size) => (size === 4 ? toSingle(bits) : toDouble(bits));
const write = (value, size) => (size === 4 ? fromSingle(value) : fromDouble(value));
const quiet = (bits, size) => bits | (size === 4 ? 1n << 22n : 1n << 51n);
const lost = size => (size === 4 ? 0x7fc00000n : 0x7ff8000000000000n);
const minus = (bits, size) => bits ^ (1n << BigInt(size * 8 - 1));
// a·b + c with a single rounding: the numbers become whole numbers multiplied by a power of two.
function fused(a, b, c, size) {
  const plain = a * b + c;
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) return plain;
  if (size === 4) {
    const exact = whole([a, b], c);
    return exact ?? Math.fround(plain);
  }
  return whole([a, b], c) ?? plain;
  function whole([x, y], z) {
    const part = value => {
      const bits = fromDouble(value);
      const power = Number((bits >> 52n) & 2047n);
      const low = bits & ((1n << 52n) - 1n);
      return [(bits >> 63n ? -1n : 1n) * (power ? low | (1n << 52n) : low), Math.max(power, 1) - 1075];
    };
    const [m, e] = part(x);
    const [n, f] = part(y);
    const [o, g] = part(z);
    const product = [m * n, e + f];
    const least = Math.min(product[1], g);
    const sum = (product[0] << BigInt(product[1] - least)) + (o << BigInt(g - least));
    if (!sum) return plain;
    // Rounding to the nearest, to even when it is halfway: fraction of 53 or 24 digits.
    const negative = sum < 0n;
    const size1 = negative ? -sum : sum;
    const digits = size1.toString(2).length;
    const keep = size === 4 ? 24 : 53;
    const lowest = size === 4 ? -149 : -1074;
    const drop = Math.max(digits - keep, lowest - least);
    if (drop <= 0) return (negative ? -1 : 1) * scaled(size1, least);
    const kept = size1 >> BigInt(drop);
    const rest = size1 & ((1n << BigInt(drop)) - 1n);
    const half = 1n << BigInt(drop - 1);
    const up = rest > half || (rest === half && kept & 1n);
    const value = (negative ? -1 : 1) * scaled(kept + (up ? 1n : 0n), least + drop);
    return size === 4 && Math.abs(value) >= 2 ** 128 ? Math.sign(value) * Infinity : value;
  }
  function scaled(value, power) {
    let out = Number(value);
    let left = power;
    while (left > 1000) {
      out *= 2 ** 1000;
      left -= 1000;
    }
    while (left < -1000) {
      out *= 2 ** -1000;
      left += 1000;
    }
    return out * 2 ** left;
  }
}
export function execute(m, i) {
  const {
    known,
    name,
    ops: [a, b, c, d],
    size,
    shape,
  } = i;
  const mask = n => (1n << BigInt(8 * n)) - 1n;
  const bits = o => m.regs[o.reg] & mask(o.size);
  const set = (o, value) => m.vector(o.reg - FIRST, value & M64, o.size);
  if (known.two !== undefined) {
    const x = bits(b);
    const y = bits(c);
    const p = read(x, size);
    const q = read(y, size);
    const most = /^f(?:max|min)/.test(name);
    if (Number.isNaN(p) || Number.isNaN(q)) {
      const signals = part => Number.isNaN(read(part, size)) && quiet(part, size) !== part;
      if (name.endsWith('nm') && Number.isNaN(p) !== Number.isNaN(q) && !signals(x) && !signals(y)) {
        set(a, Number.isNaN(p) ? y : x);
        return;
      }
      set(a, quiet(signals(x) || (!signals(y) && Number.isNaN(p)) ? x : y, size));
      if (name === 'fnmul') set(a, minus(bits(a), size));
      return;
    }
    if (most) {
      const greater = name.startsWith('fmax');
      set(a, p === q ? (p === 0 ? (greater ? x & y : x | y) : x) : p > q === greater ? x : y);
      return;
    }
    const value = { fmul: p * q, fnmul: p * q, fdiv: p / q, fadd: p + q, fsub: p - q }[name];
    const out = Number.isNaN(value) ? lost(size) : write(value, size);
    set(a, name === 'fnmul' ? minus(out, size) : out);
    return;
  }
  if (known.one !== undefined) {
    const x = bits(b);
    const p = read(x, size);
    if (name === 'fabs') {
      set(a, x & (mask(size) >> 1n));
      return;
    }
    if (name === 'fneg') {
      set(a, minus(x, size));
      return;
    }
    if (Number.isNaN(p)) {
      set(a, quiet(x, size));
      return;
    }
    if (name === 'fsqrt') {
      const value = Math.sqrt(p);
      set(a, Number.isNaN(value) ? lost(size) : write(value, size));
      return;
    }
    const rounded = { frintp: Math.ceil, frintm: Math.floor, frintz: Math.trunc, frinta: away }[name] ?? near;
    const value = rounded(p);
    set(a, value === 0 ? x & (1n << BigInt(size * 8 - 1)) : write(value, size));
    return;
  }
  if (known.three) {
    const flip = { fmadd: [1, 1], fmsub: [-1, 1], fnmadd: [-1, -1], fnmsub: [1, -1] }[name];
    const [x, y, z] = [b, c, d].map(bits);
    const [p, q, r] = [x, y, z].map(part => read(part, size));
    // A signalling NaN comes before a quiet one; infinity by zero with a quiet NaN gives the ordinary NaN.
    const three = [
      [z, r, flip[1]],
      [x, p, flip[0]],
      [y, q, 1],
    ].filter(([, value]) => Number.isNaN(value));
    const bad = three.find(([part]) => quiet(part, size) !== part) ?? three[0];
    if (bad) {
      const calm = quiet(z, size) === z;
      const zero = (p === 0 && Math.abs(q) === Infinity) || (q === 0 && Math.abs(p) === Infinity);
      set(
        a,
        bad[0] === z && calm && zero && Number.isNaN(r)
          ? lost(size)
          : bad[2] < 0
            ? minus(quiet(bad[0], size), size)
            : quiet(bad[0], size),
      );
      return;
    }
    const value = fused(flip[0] * p, q, flip[1] * r, size);
    set(a, Number.isNaN(value) ? lost(size) : write(value, size));
    return;
  }
  if (name === 'fcvt') {
    const x = bits(b);
    const p = read(x, b.size);
    if (Number.isNaN(p)) {
      const sign = x >> BigInt(b.size * 8 - 1);
      set(
        a,
        a.size === 8
          ? (sign << 63n) | 0x7ff8000000000000n | ((x & 0x3fffffn) << 29n)
          : (sign << 31n) | 0x7fc00000n | ((x >> 29n) & 0x3fffffn),
      );
      return;
    }
    set(a, write(p, a.size));
    return;
  }
  if (known.compares !== undefined) {
    const p = read(bits(a), size);
    const q = shape === 'Fz' ? 0 : read(bits(b), size);
    const none = Number.isNaN(p) || Number.isNaN(q);
    m.n = !none && p < q;
    m.z = !none && p === q;
    m.c = none || p >= q;
    m.v = none;
    return;
  }
  if (name === 'fcsel') {
    set(a, bits(m.condition(d.name) ? b : c));
    return;
  }
  if (known.from) {
    const value = b.zero ? 0n : m.regs[b.reg] & mask(b.size);
    const number = name === 'scvtf' ? signed(value, b.size) : value;
    set(a, write(size === 4 ? single(number) : Number(number), size));
    return;
  }
  if (known.to) {
    const p = read(bits(b), size);
    const width = BigInt(a.size * 8);
    const high = known.sign ? (1n << (width - 1n)) - 1n : (1n << width) - 1n;
    const least = known.sign ? -(1n << (width - 1n)) : 0n;
    let value = 0n;
    if (!Number.isNaN(p)) {
      const rounded = HOW[known.how](p);
      value = !Number.isFinite(rounded) ? (rounded > 0 ? high : least) : BigInt(rounded);
      value = value > high ? high : value < least ? least : value;
    }
    if (a.vector) set(a, BigInt.asUintN(a.size * 8, value));
    else m.set(a, value);
    return;
  }
  if (known.zero) {
    set(a, 0n);
    return;
  }
  if (name === 'fmov') {
    if (shape === 'RF') m.set(a, bits(b));
    else if (shape === 'FR') set(a, b.zero ? 0n : m.regs[b.reg] & mask(b.size));
    else set(a, shape === 'Fi' ? write(Number(b.value), size) : bits(b));
    return;
  }
  throw new Fault('illegal', it`Istruzione non disponibile nel simulatore: ` + name + '.');
}

// ---- The story. tale: see asm/tale.mjs.
export function tell(tale, machine, i, condition) {
  const {
    known,
    name,
    ops: [a, b, c, d],
    size,
    shape,
  } = i;
  const { regs, after, S, reg, scene, writeBack, compute } = tale;
  const mask = n => (1n << BigInt(8 * n)) - 1n;
  const text = (bits, n) => {
    const value = read(bits & mask(n), n);
    return String(n === 4 ? Number(value.toPrecision(8)) : value).replace('-', '−');
  };
  const held = o =>
    o.vector && known.from
      ? S(regs[o.reg] & mask(o.size), o.size)
      : o.vector
        ? text(regs[o.reg], o.size)
        : o.kind === 'reg'
          ? o.zero
            ? '0'
            : S(regs[o.reg] & mask(o.size), o.size)
          : String(o.value);
  const from = o => (o.kind === 'reg' && !o.zero ? reg(o.reg) : 'controllo');
  const input = o => ({ from: from(o), tag: held(o) });
  const out = () =>
    a.vector && known.to
      ? S(after[a.reg] & mask(a.size), a.size)
      : a.vector
        ? text(after[a.reg], a.size)
        : S(after[a.reg] & mask(a.size), a.size);
  const done = way => {
    if (a.zero)
      scene(
        'Write back',
        it`La destinazione è ${a.name}, il registro che vale sempre zero: il risultato va perduto.`,
      );
    else writeBack([{ r: a.reg, from: way }]);
  };
  if (known.two !== undefined) {
    const formula =
      known.sign.length > 1 && known.sign !== '× −'
        ? `${known.sign}(${held(b)}, ${held(c)})`
        : known.sign === '× −'
          ? `−(${held(b)} × ${held(c)})`
          : `${held(b)} ${known.sign} ${held(c)}`;
    compute(
      `${formula} = ${out()}`,
      [input(b), input(c)],
      it`L’unità per i numeri con la virgola calcola ${formula} = ${out()}. I flag non cambiano.`,
      { withFlags: false },
    );
    done('alu.r');
    return;
  }
  if (known.three) {
    const product = `${held(b)} × ${held(c)}`;
    const last = held(d);
    const formula = {
      fmadd: `${product} + ${last}`,
      fmsub: `${last} − ${product}`,
      fnmadd: `−(${product}) − ${last}`,
      fnmsub: `${product} − ${last}`,
    }[name];
    compute(
      `${formula} = ${out()}`,
      [input(b), input(c)],
      it`Il prodotto e la somma si calcolano insieme, con un solo arrotondamento: ${formula} = ${out()}.`,
      { withFlags: false },
    );
    done('alu.r');
    return;
  }
  if (known.compares !== undefined) {
    const other = shape === 'Fz' ? '0' : held(b);
    compute(
      it`${held(a)} con ${other}`,
      [input(a), ...(shape === 'Fz' ? [] : [input(b)])],
      it`L’unità per i numeri con la virgola confronta ${held(a)} e ${other} e scrive l’esito nei flag.`,
    );
    return;
  }
  if (name === 'fcsel') {
    const { text: words, looked } = condition(d);
    const holds = machine.constructor.holds(tale.flags, d.name);
    tale.condition(words, looked, holds);
    done(from(holds ? b : c));
    return;
  }
  if (name === 'fmov' || known.zero) {
    done(from(b));
    return;
  }
  const what = known.from
    ? it`L’intero ${held(b)} diventa un numero con la virgola: cambia la disposizione dei bit, non il valore.`
    : known.to
      ? it`Il numero ${held(b)} diventa l’intero ${out()}.`
      : name === 'fcvt'
        ? it`Il numero passa da ${b.size * 8} a ${a.size * 8} bit: ${out()}.`
        : name === 'fsqrt'
          ? it`L’unità per i numeri con la virgola calcola la radice di ${held(b)}: ${out()}.`
          : it`L’unità per i numeri con la virgola trasforma ${held(b)} in ${out()}.`;
  compute(`${name === 'fsqrt' ? '√' : ''}${held(b)} → ${out()}`, [input(b)], what, { withFlags: false });
  void size;
  done('alu.r');
}
