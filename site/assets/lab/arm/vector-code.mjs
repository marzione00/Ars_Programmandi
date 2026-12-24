// The operands and the machine code of the instructions of vector.mjs.
import { it } from '../../common/i18n.mjs';
import { FIRST } from './vector.mjs';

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
