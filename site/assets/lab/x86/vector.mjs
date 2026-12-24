// Numbers with the point on x86-64: the registers xmm, 16 bytes each, and the instructions that work on one number
// (scalar, ss and sd) or on all those that a register holds (packed, ps and pd, and the integer ones). Names,
// machine code, execution and story are here; the rest of the simulator only knows that they exist.
import { both, it } from '../../i18n.mjs';
import { toDouble, toSingle, fromDouble, fromSingle } from '../asm/library.mjs';
import { Fault, signed } from '../asm/computer.mjs';

export const FIRST = 16;
export const VECTORS = new Map(
  Array.from({ length: 16 }, (_, k) => [
    'xmm' + k,
    { kind: 'reg', vector: true, reg: FIRST + k, size: 16, name: 'xmm' + k },
  ]),
);
const M64 = (1n << 64n) - 1n;
const M128 = (1n << 128n) - 1n;

// prefix, operation bytes, shapes (v register xmm, w the same or memory, r register, x register or memory, m memory,
// i number), size: bytes of the operand in memory, unit: bytes of each number (0: only bits), one: a single number.
const T = {};
const add = (name, prefix, code, shape, size, unit, one, text, extra = {}) => {
  T[name] = {
    name,
    prefix,
    code: [0x0f, ...[code].flat()],
    shape,
    size,
    unit,
    one,
    text,
    family: 'vector',
    group: it`Virgola mobile`,
    ...extra,
  };
};
const KINDS = [
  ['ss', 0xf3, 4, 4, true, it`numeri a precisione singola`],
  ['sd', 0xf2, 8, 8, true, it`numeri a precisione doppia`],
  ['ps', null, 16, 4, false, it`quattro numeri a precisione singola, tutti insieme`],
  ['pd', 0x66, 16, 8, false, it`due numeri a precisione doppia, tutti insieme`],
];
for (const [name, code, verb] of [
  ['add', 0x58, it`Somma`],
  ['mul', 0x59, it`Moltiplica`],
  ['sub', 0x5c, it`Sottrae dal primo il secondo:`],
  ['min', 0x5d, it`Conserva il minore fra`],
  ['div', 0x5e, it`Divide il primo per il secondo:`],
  ['max', 0x5f, it`Conserva il maggiore fra`],
  ['sqrt', 0x51, it`Calcola la radice quadrata del secondo operando:`],
])
  for (const [end, prefix, size, unit, one, what] of KINDS)
    add(name + end, prefix, code, 'vw', size, unit, one, `${verb} ${what}.`, { does: name });
for (const [name, code, does] of [
  ['and', 0x54, 'AND'],
  ['andn', 0x55, it`AND con il primo invertito`],
  ['or', 0x56, 'OR'],
  ['xor', 0x57, 'XOR'],
])
  for (const [end, prefix] of [
    ['ps', null],
    ['pd', 0x66],
  ])
    add(
      name + end,
      prefix,
      code,
      'vw',
      16,
      0,
      false,
      it`${does} fra tutti i bit dei due registri.${name === 'xor' ? it` Un registro con sé stesso dà zero.` : ''}`,
      { does: name },
    );
for (const [name, code] of [
  ['pand', 0xdb],
  ['pandn', 0xdf],
  ['por', 0xeb],
  ['pxor', 0xef],
])
  add(
    name,
    0x66,
    code,
    'vw',
    16,
    0,
    false,
    it`${name.slice(1).toUpperCase()} fra tutti i bit dei due registri.${name === 'pxor' ? it` Un registro con sé stesso dà zero: è il modo più breve per azzerarlo.` : ''}`,
    { does: { pand: 'and', pandn: 'andn', por: 'or', pxor: 'xor' }[name] },
  );
for (const [name, code, size, does] of [
  ['paddb', 0xfc, 1, '+'],
  ['paddw', 0xfd, 2, '+'],
  ['paddd', 0xfe, 4, '+'],
  ['paddq', 0xd4, 8, '+'],
  ['psubb', 0xf8, 1, '-'],
  ['psubw', 0xf9, 2, '-'],
  ['psubd', 0xfa, 4, '-'],
  ['psubq', 0xfb, 8, '-'],
  ['pmullw', 0xd5, 2, '*'],
  ['pcmpeqb', 0x74, 1, '=='],
  ['pcmpeqw', 0x75, 2, '=='],
  ['pcmpeqd', 0x76, 4, '=='],
  ['pcmpgtb', 0x64, 1, '>'],
  ['pcmpgtw', 0x65, 2, '>'],
  ['pcmpgtd', 0x66, 4, '>'],
])
  add(
    name,
    0x66,
    code,
    'vw',
    16,
    size,
    false,
    it`${{ '+': it`Somma`, '-': it`Sottrae`, '*': it`Moltiplica`, '==': it`Confronta, uguali o no,`, '>': it`Confronta, maggiore o no,` }[does]} i ${16 / size} interi da ${size * 8} bit dei due registri.`,
    { integer: does },
  );
add(
  'pmulld',
  0x66,
  [0x38, 0x40],
  'vw',
  16,
  4,
  false,
  it`Moltiplica i quattro interi da 32 bit dei due registri.`,
  { integer: '*' },
);
for (const [end, prefix, unit] of [
  ['ss', null, 4],
  ['sd', 0x66, 8],
])
  for (const [name, code] of [
    ['ucomi', 0x2e],
    ['comi', 0x2f],
  ])
    add(
      name + end,
      prefix,
      code,
      'vw',
      unit,
      unit,
      true,
      it`Confronta due numeri e scrive l’esito nei flag, come un confronto senza segno: dopo si usano ja, jb, je.`,
      { compares: true },
    );
for (const [end, prefix, unit] of [
  ['ss', 0xf3, 4],
  ['sd', 0xf2, 8],
]) {
  add(
    'cvtsi2' + end,
    prefix,
    0x2a,
    'vx',
    0,
    unit,
    true,
    it`Trasforma un intero in un numero ${unit === 4 ? it`a precisione singola` : it`a precisione doppia`}.`,
    { from: 'int' },
  );
  add(
    'cvtt' + end + '2si',
    prefix,
    0x2c,
    'rw',
    unit,
    unit,
    true,
    it`Trasforma un numero in un intero: la parte dopo la virgola si perde.`,
    { to: 'int', round: 'trunc' },
  );
  add(
    'cvt' + end + '2si',
    prefix,
    0x2d,
    'rw',
    unit,
    unit,
    true,
    it`Trasforma un numero nell’intero più vicino.`,
    { to: 'int', round: 'near' },
  );
  add(
    'mov' + end,
    prefix,
    [0x10],
    'vw mv',
    unit,
    unit,
    true,
    it`Copia un numero ${unit === 4 ? it`a precisione singola, 4 byte` : it`a precisione doppia, 8 byte`}.`,
    { copies: true, back: 0x11 },
  );
}
add('cvtss2sd', 0xf3, 0x5a, 'vw', 4, 8, true, it`Trasforma un numero da precisione singola a doppia.`, {
  from: 'single',
});
add(
  'cvtsd2ss',
  0xf2,
  0x5a,
  'vw',
  8,
  4,
  true,
  it`Trasforma un numero da precisione doppia a singola: può perdere cifre.`,
  { from: 'double' },
);
add('cvtps2pd', null, 0x5a, 'vw', 8, 8, false, it`Trasforma due numeri da precisione singola a doppia.`, {
  lanes: 's2d',
});
add('cvtpd2ps', 0x66, 0x5a, 'vw', 16, 4, false, it`Trasforma due numeri da precisione doppia a singola.`, {
  lanes: 'd2s',
});
add(
  'cvtdq2ps',
  null,
  0x5b,
  'vw',
  16,
  4,
  false,
  it`Trasforma quattro interi in numeri a precisione singola.`,
  { lanes: 'i2s' },
);
add(
  'cvttps2dq',
  0xf3,
  0x5b,
  'vw',
  16,
  4,
  false,
  it`Trasforma quattro numeri in interi: la parte dopo la virgola si perde.`,
  { lanes: 's2i' },
);
add('cvtdq2pd', 0xf3, 0xe6, 'vw', 8, 8, false, it`Trasforma due interi in numeri a precisione doppia.`, {
  lanes: 'i2d',
});
for (const [name, prefix, code, back, unit] of [
  ['movaps', null, 0x28, 0x29, 4],
  ['movapd', 0x66, 0x28, 0x29, 8],
  ['movups', null, 0x10, 0x11, 4],
  ['movupd', 0x66, 0x10, 0x11, 8],
  ['movdqa', 0x66, 0x6f, 0x7f, 0],
  ['movdqu', 0xf3, 0x6f, 0x7f, 0],
])
  add(
    name,
    prefix,
    code,
    'vw mv',
    16,
    unit,
    false,
    it`Copia tutti i 16 byte di un registro xmm.${/^mov(?:a|dqa)/.test(name) ? it` In memoria l’indirizzo deve essere un multiplo di 16.` : ''}`,
    { copies: true, back, aligned: /^mov(?:a|dqa)/.test(name) },
  );
add(
  'movd',
  0x66,
  0x6e,
  'vx xv',
  4,
  0,
  true,
  it`Copia 32 bit fra un registro ordinario e uno xmm, senza trasformarli.`,
  { bits: true },
);
add(
  'movq',
  0x66,
  0x6e,
  'vr rv vw mv',
  8,
  0,
  true,
  it`Copia 64 bit fra un registro ordinario, la memoria e un registro xmm, senza trasformarli.`,
  { bits: true },
);
add('unpcklps', null, 0x14, 'vw', 16, 4, false, it`Intreccia i due numeri bassi dei due registri.`, {
  weave: [0, 4, 1, 5],
});
add('unpckhps', null, 0x15, 'vw', 16, 4, false, it`Intreccia i due numeri alti dei due registri.`, {
  weave: [2, 6, 3, 7],
});
add('unpcklpd', 0x66, 0x14, 'vw', 16, 8, false, it`Mette insieme i numeri bassi dei due registri.`, {
  weave: [0, 2],
});
add('unpckhpd', 0x66, 0x15, 'vw', 16, 8, false, it`Mette insieme i numeri alti dei due registri.`, {
  weave: [1, 3],
});
add(
  'movlhps',
  null,
  0x16,
  'vv',
  16,
  8,
  false,
  it`Copia la metà bassa del secondo registro in quella alta del primo.`,
  { weave: [0, 2] },
);
add(
  'movhlps',
  null,
  0x12,
  'vv',
  16,
  8,
  false,
  it`Copia la metà alta del secondo registro in quella bassa del primo.`,
  { weave: [3, 1] },
);
for (const [name, code, unit, weave] of [
  ['punpcklbw', 0x60, 1, [0, 16, 1, 17, 2, 18, 3, 19, 4, 20, 5, 21, 6, 22, 7, 23]],
  ['punpcklwd', 0x61, 2, [0, 8, 1, 9, 2, 10, 3, 11]],
  ['punpckldq', 0x62, 4, [0, 4, 1, 5]],
  ['punpcklqdq', 0x6c, 8, [0, 2]],
  ['punpckhbw', 0x68, 1, [8, 24, 9, 25, 10, 26, 11, 27, 12, 28, 13, 29, 14, 30, 15, 31]],
  ['punpckhwd', 0x69, 2, [4, 12, 5, 13, 6, 14, 7, 15]],
  ['punpckhdq', 0x6a, 4, [2, 6, 3, 7]],
  ['punpckhqdq', 0x6d, 8, [1, 3]],
])
  add(name, 0x66, code, 'vw', 16, unit, false, it`Intreccia gli elementi dei due registri.`, {
    weave,
    whole: true,
  });
// Half of a register from and to the memory: at says which one.
for (const [name, prefix, code, at] of [
  ['movlpd', 0x66, 0x12, 0],
  ['movhpd', 0x66, 0x16, 1],
  ['movlps', null, 0x12, 0],
  ['movhps', null, 0x16, 1],
])
  add(
    name,
    prefix,
    code,
    'vm mv',
    8,
    8,
    false,
    it`Copia 8 byte fra la memoria e la metà ${at ? it`alta` : it`bassa`} di un registro xmm; l’altra metà resta com’è.`,
    { half: at, back: code + 1 },
  );
add('haddps', 0xf2, 0x7c, 'vw', 16, 4, false, it`Somma a due a due i numeri vicini di ciascun registro.`, {
  pairs: true,
});
add('haddpd', 0x66, 0x7c, 'vw', 16, 8, false, it`Somma i due numeri di ciascun registro.`, { pairs: true });
add(
  'shufps',
  null,
  0xc6,
  'vwi',
  16,
  4,
  false,
  it`Sceglie quattro numeri fra quelli dei due registri, secondo i bit dell’ultimo operando.`,
  { pick: true },
);
add(
  'pshufd',
  0x66,
  0x70,
  'vwi',
  16,
  4,
  false,
  it`Copia quattro numeri nell’ordine scelto dall’ultimo operando.`,
  { pick: true },
);
add(
  'roundsd',
  0x66,
  [0x3a, 0x0b],
  'vwi',
  8,
  8,
  true,
  it`Arrotonda: 0 al più vicino, 1 verso il basso, 2 verso l’alto, 3 verso lo zero.`,
  { rounds: true },
);
add(
  'roundss',
  0x66,
  [0x3a, 0x0a],
  'vwi',
  4,
  4,
  true,
  it`Arrotonda: 0 al più vicino, 1 verso il basso, 2 verso l’alto, 3 verso lo zero.`,
  { rounds: true },
);

export const NAMES = Object.keys(T);
// movsd without operands is an instruction on strings.
export const vector = (name, operands) =>
  Object.hasOwn(T, name) && (operands || name !== 'movsd') ? T[name] : null;

// ---- Operands
const letters = {
  v: o => o.vector,
  w: o => o.vector || o.kind === 'mem',
  m: o => o.kind === 'mem',
  r: o => o.kind === 'reg' && !o.vector && o.size >= 4 && !o.high,
  x: o => o.kind === 'mem' || (o.kind === 'reg' && !o.vector && o.size >= 4 && !o.high),
  i: o => o.kind === 'imm',
};
export function check(known, ops, fail) {
  const shape = known.shape
    .split(' ')
    .find(form => form.length === ops.length && [...form].every((letter, k) => letters[letter](ops[k])));
  if (!shape) {
    if (ops.some(o => o.kind === 'imm') && !known.shape.includes('i'))
      fail(
        it`${known.name} non accetta un numero scritto nell’istruzione: mettilo nella sezione .data, per esempio x dq 1.5, e poi ${known.name} ${ops[0]?.name ?? 'xmm0'}, [x].`,
      );
    if (ops.filter(o => o.kind === 'mem').length > 1)
      fail(it`Due operandi in memoria nella stessa istruzione non sono ammessi: passa da un registro.`);
    fail(
      it`${known.name} si usa con i registri xmm. Per passare da un registro ordinario a uno xmm servono movq, movd o cvtsi2sd.`,
    );
  }
  const whole = ops.find(o => o.kind === 'reg' && !o.vector);
  const place = ops.find(o => o.kind === 'mem');
  // The size of the ordinary register, or the one written in front of the address.
  const size =
    known.name === 'movd'
      ? whole?.size === 8
        ? 8
        : 4
      : known.name === 'movq'
        ? 8
        : known.from === 'int'
          ? (whole?.size ?? place?.size ?? 0)
          : known.size;
  if (!size) fail(it`Dimensione ambigua: scrivi dword o qword davanti all’indirizzo.`);
  if (place) {
    if (place.size && place.size !== size && !(known.size === 16))
      fail(it`${known.name} legge o scrive ${size} byte in memoria, non ${place.size}.`);
    place.size = size;
  }
  return { size, shape };
}

// ---- Machine code. write: see encoder.mjs.
export function encode(i, write, little) {
  const {
    known,
    ops: [a, b, c],
    shape,
    size,
  } = i;
  const before = known.prefix === null ? [] : [known.prefix];
  const R = o => (o.vector ? { ...o, reg: o.reg - FIRST } : o);
  const go = (code, x, reg, wide, first = before) =>
    write(code, {
      x: R(x),
      reg: R(reg).reg,
      size: wide ? 8 : 4,
      before: first,
      value: c ? little(c.value, 1) : [],
    });
  if (known.name === 'movq') {
    if (shape === 'vr') return go([0x0f, 0x6e], b, a, true);
    if (shape === 'rv') return go([0x0f, 0x7e], a, b, true);
    return shape === 'vw' ? go([0x0f, 0x7e], b, a, false, [0xf3]) : go([0x0f, 0xd6], a, b, false);
  }
  if (known.name === 'movd')
    return shape === 'vx' ? go([0x0f, 0x6e], b, a, size === 8) : go([0x0f, 0x7e], a, b, size === 8);
  if (shape === 'mv') return go([0x0f, known.back], a, b, false);
  return go(known.code, b, a, known.from === 'int' ? size === 8 : known.to === 'int' && a.size === 8);
}

// ---- Execution
const near = x => {
  const low = Math.floor(x);
  const rest = x - low;
  return rest < 0.5 ? low : rest > 0.5 ? low + 1 : low % 2 ? low + 1 : low;
};
const ROUND = [near, Math.floor, Math.ceil, Math.trunc];
const COMPUTE = {
  add: (x, y) => x + y,
  sub: (x, y) => x - y,
  mul: (x, y) => x * y,
  div: (x, y) => x / y,
  sqrt: (x, y) => Math.sqrt(y),
  // The second operand wins when the two are equal or one is not a number.
  min: (x, y) => (x < y ? x : y),
  max: (x, y) => (x > y ? x : y),
};
const split = (value, unit) =>
  Array.from(
    { length: 16 / unit },
    (_, k) => (value >> BigInt(8 * unit * k)) & ((1n << BigInt(8 * unit)) - 1n),
  );
const join = (parts, unit) => parts.reduceRight((sum, part) => (sum << BigInt(8 * unit)) | part, 0n);
export const read = (bits, unit) => (unit === 4 ? toSingle(bits) : toDouble(bits));
const bitsOf = (value, unit) => (unit === 4 ? fromSingle(value) : fromDouble(value));
// A result that is not a number has the bits that the processor gives it, unless an operand already was one.
function numbers(does, x, y, unit) {
  const a = read(x, unit);
  const b = read(y, unit);
  const quiet = unit === 4 ? 1n << 22n : 1n << 51n;
  if (does !== 'min' && does !== 'max') {
    if (does !== 'sqrt' && Number.isNaN(a)) return x | quiet;
    if (Number.isNaN(b)) return y | quiet;
  }
  if (does === 'min') return a < b ? x : y;
  if (does === 'max') return a > b ? x : y;
  const value = COMPUTE[does](a, b);
  return Number.isNaN(value) ? (unit === 4 ? 0xffc00000n : 0xfff8000000000000n) : bitsOf(value, unit);
}
export function execute(m, i) {
  const {
    known,
    ops: [a, b, c],
    size,
    shape,
  } = i;
  const { unit } = known;
  const whole = o => m.regs[o.reg] | (m.high[o.reg - FIRST] << 64n);
  const align = at => {
    if ((known.aligned || (!known.one && !known.copies)) && size === 16 && at & 15n)
      throw new Fault(
        'segfault',
        it`${i.name} richiede in memoria un indirizzo multiplo di 16, e 0x${at.toString(16)} non lo è. Con dati non allineati si usa movups.`,
      );
    return at;
  };
  const from = o => {
    if (o.vector) return whole(o);
    const at = align(m.address(o));
    return size === 16 ? m.load(at, 8) | (m.load(at + 8n, 8) << 64n) : m.load(at, size);
  };
  const set = (o, value, kind) => m.vector(o.reg - FIRST, value & M64, kind, (value >> 64n) & M64);
  // Only the lower number changes; the rest of the register stays as it was.
  const lower = (value, kind = unit) => {
    const mask = (1n << BigInt(8 * kind)) - 1n;
    set(a, (whole(a) & ~mask & M128) | value, kind);
  };
  if (known.name === 'movq' || known.name === 'movd') {
    if (a.vector) {
      set(
        a,
        b.vector
          ? whole(b) & M64
          : b.kind === 'mem'
            ? m.load(m.address(b), size)
            : m.regs[b.reg] & (size === 8 ? M64 : 0xffffffffn),
        size,
      );
    } else {
      const value = whole(b) & (size === 8 ? M64 : 0xffffffffn);
      if (a.kind === 'mem') m.store(m.address(a), size, value);
      else m.setReg(a.reg, size, value);
    }
    return;
  }
  if (known.half !== undefined) {
    const at = m.address(a.vector ? b : a);
    const value = whole(a.vector ? a : b);
    if (a.vector) {
      const read8 = m.load(at, 8);
      set(a, known.half ? (value & M64) | (read8 << 64n) : ((value >> 64n) << 64n) | read8, 16);
    } else {
      m.store(at, 8, known.half ? value >> 64n : value & M64);
    }
    return;
  }
  if (known.copies) {
    if (shape === 'mv') {
      const value = whole(a.vector ? a : b);
      const at = align(m.address(a));
      if (size === 16) {
        m.store(at, 8, value & M64);
        m.store(at + 8n, 8, value >> 64n);
      } else {
        m.store(at, size, value & ((1n << BigInt(8 * size)) - 1n));
      }
      return;
    }
    const value = from(b);
    if (known.one && b.vector) lower(value & ((1n << BigInt(8 * unit)) - 1n));
    else set(a, value, known.one ? unit : b.vector ? m.wide[b.reg - FIRST] : 16);
    return;
  }
  if (known.compares) {
    const x = read(whole(a), unit);
    const y = read(from(b), unit);
    const lost = Number.isNaN(x) || Number.isNaN(y);
    m.zf = lost || x === y;
    m.pf = lost;
    m.cf = lost || x < y;
    m.of = m.sf = m.af = false;
    return;
  }
  if (known.from === 'int') {
    const value = signed(b.kind === 'mem' ? m.load(m.address(b), size) : m.getReg(b.reg, size), size);
    lower(bitsOf(unit === 4 ? single(value) : Number(value), unit));
    return;
  }
  if (known.to === 'int') {
    const x = (known.round === 'trunc' ? Math.trunc : near)(read(from(b), unit));
    const limit = 2 ** (a.size * 8 - 1);
    m.setReg(
      a.reg,
      a.size,
      Number.isFinite(x) && x >= -limit && x < limit
        ? BigInt.asUintN(a.size * 8, BigInt(x))
        : 1n << BigInt(a.size * 8 - 1),
    );
    return;
  }
  if (known.from) {
    const y = from(b);
    lower(known.from === 'single' ? widen(y & 0xffffffffn) : narrow(y & M64));
    return;
  }
  if (known.rounds) {
    lower(bitsOf(ROUND[Number(c.value & 3n)](read(from(b), unit)), unit));
    return;
  }
  if (known.does && !unit) {
    const x = whole(a);
    const y = from(b);
    set(
      a,
      { and: x & y, or: x | y, xor: x ^ y, andn: ~x & M128 & y }[known.does],
      /pd$/.test(i.name)
        ? 8
        : /ps$/.test(i.name)
          ? m.wide[a.reg - FIRST] === 16
            ? 16
            : 4
          : x === y && known.does === 'xor'
            ? 8
            : 16,
    );
    return;
  }
  if (known.does) {
    const y = from(b);
    if (known.one) {
      lower(
        numbers(
          known.does,
          whole(a) & ((1n << BigInt(8 * unit)) - 1n),
          y & ((1n << BigInt(8 * unit)) - 1n),
          unit,
        ),
      );
      return;
    }
    const x = split(whole(a), unit);
    const parts = split(y, unit);
    set(
      a,
      join(
        x.map((part, k) => numbers(known.does, part, parts[k], unit)),
        unit,
      ),
      16,
    );
    return;
  }
  const x = whole(a);
  const y = from(b);
  const X = split(x, unit || 4);
  const Y = split(y, unit || 4);
  const bits = unit * 8;
  if (known.integer) {
    const does = {
      '+': (p, q) => p + q,
      '-': (p, q) => p - q,
      '*': (p, q) => p * q,
      '==': (p, q) => (p === q ? -1n : 0n),
      '>': (p, q) => (BigInt.asIntN(bits, p) > BigInt.asIntN(bits, q) ? -1n : 0n),
    }[known.integer];
    set(
      a,
      join(
        X.map((part, k) => BigInt.asUintN(bits, does(part, Y[k]))),
        unit,
      ),
      16,
    );
    return;
  }
  if (known.weave) {
    const all = [...X, ...Y];
    set(
      a,
      join(
        known.weave.map(k => all[k]),
        unit,
      ),
      16,
    );
    return;
  }
  if (known.pairs) {
    set(
      a,
      join(
        [...X, ...Y].flatMap((part, k, all) => (k % 2 ? [] : [numbers('add', part, all[k + 1], unit)])),
        unit,
      ),
      16,
    );
    return;
  }
  if (known.pick) {
    const n = Number(c.value);
    set(
      a,
      join(
        [0, 1, 2, 3].map(k => (i.name === 'shufps' && k < 2 ? X : Y)[(n >> (2 * k)) & 3]),
        4,
      ),
      16,
    );
    return;
  }
  if (known.lanes) {
    const four = split(y, 4);
    const two = split(y, 8);
    const wholes = four.map(part => Number(BigInt.asIntN(32, part)));
    set(
      a,
      known.lanes === 's2d'
        ? join(four.slice(0, 2).map(widen), 8)
        : known.lanes === 'd2s'
          ? join(two.map(narrow), 4)
          : known.lanes === 'i2s'
            ? join(
                wholes.map(value => fromSingle(value)),
                4,
              )
            : known.lanes === 'i2d'
              ? join(wholes.slice(0, 2).map(fromDouble), 8)
              : join(
                  four.map(part => {
                    const value = Math.trunc(toSingle(part));
                    return BigInt.asUintN(
                      32,
                      Number.isFinite(value) && value >= -(2 ** 31) && value < 2 ** 31
                        ? BigInt(value)
                        : -(2n ** 31n),
                    );
                  }),
                  4,
                ),
      16,
    );
    return;
  }
  throw new Fault('illegal', it`Istruzione non disponibile nel simulatore: ` + i.name + '.');
}
// Between the two precisions; a number that is not one keeps its bits.
const widen = bits => {
  const value = toSingle(bits);
  return Number.isNaN(value)
    ? (((bits >> 31n) & 1n) << 63n) | 0x7ff8000000000000n | ((bits & 0x3fffffn) << 29n)
    : fromDouble(value);
};
const narrow = bits => {
  const value = toDouble(bits);
  return Number.isNaN(value)
    ? (((bits >> 63n) & 1n) << 31n) | 0x7fc00000n | ((bits >> 29n) & 0x3fffffn)
    : fromSingle(value);
};
// An integer of 64 bits goes to single precision with one rounding only.
export function single(value) {
  const size = value < 0n ? -value : value;
  if (size < 1n << 53n) return Math.fround(Number(value));
  const extra = BigInt(size.toString(2).length - 26);
  const kept = (size >> extra) | (size & ((1n << extra) - 1n) ? 1n : 0n);
  const out = Math.fround(Number(kept)) * 2 ** Number(extra);
  return value < 0n ? -out : out;
}

// ---- The story. tale: see asm/tale.mjs.
const SIGN = { add: '+', sub: '−', mul: '×', div: '/', min: 'min', max: 'max' };
export function tell(tale, machine, i) {
  const {
    known,
    ops: [a, b],
    size,
    shape,
  } = i;
  const { unit, name } = known;
  const {
    regs,
    after,
    flags,
    before,
    reads,
    writes,
    S,
    L,
    reg,
    scene,
    storeData,
    fetchData,
    writeBack,
    compute,
  } = tale;
  const was = before ?? machine;
  const text = (bits, n = unit) => {
    const value = read(bits, n);
    return String(n === 4 ? Number(value.toPrecision(8)) : value).replace('-', '−');
  };
  const held = o =>
    o.vector
      ? text(regs[o.reg] & ((1n << BigInt(8 * unit)) - 1n))
      : o.kind === 'reg'
        ? S(regs[o.reg], o.size)
        : '';
  const got = () =>
    reads[0] &&
    (unit && known.from !== 'int' && size <= 8
      ? text(reads[0].value, size)
      : S(reads[0].value, reads[0].size));
  const value = o => (o.kind === 'mem' ? got() : held(o));
  const from = o => (o.kind === 'mem' ? 'porta' : reg(o.reg));
  void flags;
  void was;
  if (reads.length)
    fetchData(
      reads[0],
      size === 16
        ? it`La RAM riceve l’indirizzo ${L(reads[0].address)} e risponde con 16 byte.`
        : it`La RAM riceve l’indirizzo ${L(reads[0].address)} e risponde con ${size} byte: ${got()}.`,
    );
  if (shape === 'mv' || (known.bits && a.kind === 'mem')) {
    storeData(
      writes[0],
      reg(b.reg),
      size === 16
        ? it`Scrive 16 byte nella RAM a partire da ${L(writes[0].address)}.`
        : it`Scrive ${held(b)} nella RAM all’indirizzo ${L(writes[0].address)}, ${size} byte.`,
    );
    return;
  }
  const done = () =>
    writeBack([
      { r: a.reg, from: known.copies || known.bits || known.half !== undefined ? from(b) : 'alu.r' },
    ]);
  if (known.copies || known.bits || known.half !== undefined) {
    done();
    return;
  }
  if (known.compares) {
    compute(
      it`${held(a)} con ${value(b)}`,
      [
        { from: reg(a.reg), tag: held(a) },
        { from: from(b), tag: value(b) },
      ],
      it`L’unità per i numeri con la virgola confronta ${held(a)} e ${value(b)} e scrive l’esito nei flag, come se fossero senza segno.`,
    );
    return;
  }
  if (known.from === 'int' || known.to === 'int' || known.from) {
    const given =
      known.from === 'single'
        ? text(b.kind === 'mem' ? reads[0].value : regs[b.reg] & 0xffffffffn, 4)
        : known.from === 'double'
          ? text(b.kind === 'mem' ? reads[0].value : regs[b.reg], 8)
          : value(b);
    const out = a.vector ? text(after[a.reg] & ((1n << BigInt(8 * unit)) - 1n)) : S(after[a.reg], a.size);
    compute(
      `${given} → ${out}`,
      [{ from: from(b), tag: given }],
      known.to === 'int'
        ? it`Il numero ${given} diventa l’intero ${out}${known.round === 'trunc' ? it`: la parte dopo la virgola si perde` : it`, il più vicino`}.`
        : known.from === 'int'
          ? it`L’intero ${given} diventa un numero con la virgola: cambia la disposizione dei bit, non il valore.`
          : it`Il numero passa da ${known.from === 'single' ? both('32 a 64', '32 to 64') : both('64 a 32', '64 to 32')} bit: ${out}.`,
      { withFlags: false },
    );
    done();
    return;
  }
  if (known.does && unit && known.one) {
    const out = text(after[a.reg] & ((1n << BigInt(8 * unit)) - 1n));
    const formula =
      known.does === 'sqrt'
        ? `√${value(b)}`
        : SIGN[known.does].length > 1
          ? `${SIGN[known.does]}(${held(a)}, ${value(b)})`
          : `${held(a)} ${SIGN[known.does]} ${value(b)}`;
    compute(
      `${formula} = ${out}`,
      known.does === 'sqrt'
        ? [{ from: from(b), tag: value(b) }]
        : [
            { from: reg(a.reg), tag: held(a) },
            { from: from(b), tag: value(b) },
          ],
      it`L’unità per i numeri con la virgola calcola ${formula} = ${out}. I flag non cambiano.`,
      { withFlags: false },
    );
    done();
    return;
  }
  compute(
    known.does === 'xor' && a === b ? it`tutti i bit a 0` : name,
    [
      { from: reg(a.reg), tag: a.name },
      ...(b.kind === 'mem' ? [{ from: 'porta', tag: it`16 byte` }] : [{ from: reg(b.reg), tag: b.name }]),
    ],
    /^p?xor/.test(name) && a.reg === b.reg
      ? it`${a.name} con sé stesso: ogni bit diventa 0, e il registro contiene il numero 0.`
      : unit && !known.one
        ? it`Una sola istruzione lavora su ${16 / unit} numeri affiancati, ciascuno per conto proprio.`
        : it`I bit dei due operandi si combinano posto per posto.`,
    { withFlags: false },
  );
  done();
}
