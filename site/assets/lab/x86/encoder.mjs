// The bytes of the instructions, as they stand in the memory of a real processor. Where x86-64 offers more
// than one way to write the same instruction, this module chooses the one of NASM. The bytes are divided in
// fields, so that the page can say what each of them is for.
import { it } from '../../i18n.mjs';
import { CONDITION } from './isa.mjs';
import { encode as encodeVector } from './vector.mjs';

const REX = { w: 8, r: 4, x: 2, b: 1 };
const ARITHMETIC = ['add', 'or', 'adc', 'sbb', 'and', 'sub', 'xor', 'cmp'];
const SHIFTS = { rol: 0, ror: 1, shl: 4, shr: 5, sar: 7 };
// The condition codes, in the order of their number.
const CODES = ['o', 'no', 'b', 'ae', 'e', 'ne', 'be', 'a', 's', 'ns', 'p', 'np', 'l', 'ge', 'le', 'g'];
// Instructions that are always the same: operation bytes and, for the first ones, the size they work on.
const FIXED = {
  cbw: [0x98, 2],
  cwde: [0x98, 4],
  cdqe: [0x98, 8],
  cwd: [0x99, 2],
  cdq: [0x99, 4],
  cqo: [0x99, 8],
  ret: [0xc3],
  leave: [0xc9],
  nop: [0x90],
  endbr64: [[0xf3, 0x0f, 0x1e, 0xfa]],
  hlt: [0xf4],
  clc: [0xf8],
  stc: [0xf9],
  cmc: [0xf5],
  cld: [0xfc],
  std: [0xfd],
  syscall: [[0x0f, 0x05]],
};
const STRINGS = { movs: 0xa4, cmps: 0xa6, stos: 0xaa, lods: 0xac, scas: 0xae };
const UNARY = {
  not: [0xf6, 2],
  neg: [0xf6, 3],
  mul: [0xf6, 4],
  imul: [0xf6, 5],
  div: [0xf6, 6],
  idiv: [0xf6, 7],
  inc: [0xfe, 0],
  dec: [0xfe, 1],
};
const PREFIXES = {
  rep: 0xf3,
  repe: 0xf3,
  repz: 0xf3,
  repne: 0xf2,
  repnz: 0xf2,
  lock: 0xf0,
  notrack: 0x3e,
  bnd: 0xf2,
};

const signed = (value, bits) => BigInt.asIntN(bits, value);
const fits = (value, bits) => signed(value, bits) === value;
const little = (value, size) =>
  Array.from({ length: size }, (_, k) => Number((BigInt.asUintN(64, value) >> BigInt(8 * k)) & 255n));
const wide = size => (size > 1 ? 1 : 0);

// The way to reach an operand: ModRM, SIB and displacement, with the bits that end up in REX.
function reach(o, field) {
  if (o.kind === 'reg') {
    const r = o.high ? o.reg + 4 : o.reg;
    return { modrm: 0xc0 | ((field & 7) << 3) | (r & 7), rex: r > 7 ? REX.b : 0, shift: [] };
  }
  const disp = signed(o.disp, 64);
  const reg = (field & 7) << 3;
  let { base, index, scale } = o;
  if (base < 0 && index < 0)
    return o.rip
      ? { modrm: reg | 5, rex: 0, shift: null }
      : { modrm: reg | 4, sib: 0x25, rex: 0, shift: little(disp, 4) };
  // Twice a register is written as the register added to itself: it saves the four bytes of a displacement.
  if (base < 0 && scale <= 2n) {
    base = index;
    if (scale === 1n) index = -1;
    scale = 1n;
  }
  const rex = (base > 7 ? REX.b : 0) | (index > 7 ? REX.x : 0);
  const power = { 1: 0, 2: 1, 4: 2, 8: 3 }[Number(scale)];
  if (base < 0)
    return { modrm: reg | 4, sib: (power << 6) | ((index & 7) << 3) | 5, rex, shift: little(disp, 4) };
  const none = !disp && !o.place && (base & 7) !== 5;
  const mode = none ? 0 : fits(disp, 8) && !o.place ? 1 : 2;
  const shift = none ? [] : little(disp, mode === 1 ? 1 : 4);
  if (index >= 0 || (base & 7) === 4)
    return {
      modrm: (mode << 6) | reg | 4,
      sib: (power << 6) | ((index >= 0 ? index & 7 : 4) << 3) | (base & 7),
      rex,
      shift,
    };
  return { modrm: (mode << 6) | reg | (base & 7), rex, shift };
}

// The fields of an instruction: [name, bytes] in the order in which they are written. far: a jump that
// needs a distance of four bytes.
export function encode(i, far = false) {
  const {
    name,
    size,
    ops,
    ops: [a, b, c],
  } = i;
  const out = [];
  const field = (kind, bytes) => {
    if (bytes.length) out.push([kind, bytes]);
  };
  // opcode, with the operand x reached through ModRM, the register or the number written in its field, and an
  // immediate. narrow: the size does not ask for REX.W, as for push.
  function write(
    opcode,
    { x, reg = 0, registers = [], size: n = size, before = [], value = [], narrow = false, plus } = {},
  ) {
    const way = x ? reach(x, reg) : null;
    const low = ops.some(o => o.kind === 'reg' && o.size === 1 && !o.high && o.reg > 3 && o.reg < 8);
    const rex =
      (n === 8 && !narrow ? REX.w : 0) | (way?.rex ?? 0) | (reg > 7 ? REX.r : 0) | (plus > 7 ? REX.b : 0);
    field('prefisso', [
      ...(PREFIXES[i.prefix] ? [PREFIXES[i.prefix]] : []),
      ...(n === 2 ? [0x66] : []),
      ...before,
    ]);
    if (rex || low) field('rex', [0x40 | rex]);
    const codes = [opcode].flat();
    if (plus !== undefined) codes[codes.length - 1] |= plus & 7;
    field('opcode', codes);
    if (way) {
      field('modrm', [way.modrm]);
      if (way.sib !== undefined) field('sib', [way.sib]);
      // From the end of the instruction, which is known only now.
      if (way.shift === null) {
        const length = out.reduce((sum, [, bytes]) => sum + bytes.length, 0) + 4 + value.length;
        field('spostamento', little(x.disp - i.address - BigInt(length), 4));
      } else {
        field('spostamento', way.shift);
      }
    }
    field('immediato', value);
    return out;
  }
  const number = r => (r.high ? r.reg + 4 : r.reg);
  const immediate = (value, n) => little(value, Math.min(4, n));
  // A register beside a register or a memory place, with the byte operation at `code` and the others after it.
  const pair = (code, x, r) => write(code | wide(size), { x, reg: number(r) });

  if (i.family === 'vector') return encodeVector(i, write, little);
  if (FIXED[name]) return write(FIXED[name][0], { size: FIXED[name][1] ?? 0 });
  if (i.string) return write(STRINGS[name.slice(0, -1)] | wide(i.string), { size: i.string });
  if (i.family === 'j' || (['jmp', 'call', 'loop', 'jrcxz'].includes(name) && a.kind === 'imm')) {
    const code = i.family === 'j' ? CODES.indexOf(CONDITION.get(name.slice(1)).test) : 0;
    const short = (name !== 'call' && !far) || name === 'loop' || name === 'jrcxz';
    const opcode =
      i.family === 'j'
        ? short
          ? [0x70 | code]
          : [0x0f, 0x80 | code]
        : { jmp: [short ? 0xeb : 0xe9], call: [0xe8], loop: [0xe2], jrcxz: [0xe3] }[name];
    const length = opcode.length + (short ? 1 : 4);
    field('opcode', opcode);
    field('spostamento', little(a.value - i.address - BigInt(length), short ? 1 : 4));
    return out;
  }
  if (i.family === 'set')
    return write([0x0f, 0x90 | CODES.indexOf(CONDITION.get(name.slice(3)).test)], { x: a });
  if (i.family === 'cmov')
    return write([0x0f, 0x40 | CODES.indexOf(CONDITION.get(name.slice(4)).test)], { x: b, reg: a.reg });
  if (name === 'int')
    return write(a.value === 3n ? 0xcc : 0xcd, { size: 4, value: a.value === 3n ? [] : little(a.value, 1) });
  if (name === 'jmp' || name === 'call')
    return write(0xff, { x: a, reg: name === 'jmp' ? 4 : 2, narrow: true });
  if (name === 'push' || name === 'pop') {
    if (a.kind === 'reg') return write(name === 'push' ? 0x50 : 0x58, { plus: a.reg, narrow: true });
    if (a.kind === 'mem')
      return write(name === 'push' ? 0xff : 0x8f, { x: a, reg: name === 'push' ? 6 : 0, narrow: true });
    const value = signed(a.value, size * 8);
    const small = fits(value, 8) && !a.place;
    return write(small ? 0x6a : 0x68, {
      narrow: true,
      value: small ? little(value, 1) : immediate(value, size),
    });
  }
  if (name === 'mov') {
    if (b.kind !== 'imm') return a.kind === 'mem' || b.kind === 'reg' ? pair(0x88, a, b) : pair(0x8a, b, a);
    const value = BigInt.asUintN(size * 8, b.value);
    if (a.kind === 'mem') return write(0xc6 | wide(size), { x: a, value: immediate(value, size) });
    if (size === 1) return write(0xb0, { plus: number(a), value: little(value, 1) });
    if (size === 8 && !b.place && value < 1n << 32n)
      return write(0xb8, { plus: a.reg, size: 4, value: little(value, 4) });
    if (size === 8 && !b.place && fits(signed(value, 64), 32))
      return write(0xc7, { x: a, value: little(value, 4) });
    return write(0xb8, { plus: a.reg, value: little(value, size) });
  }
  if (name === 'movzx' || name === 'movsx')
    return write([0x0f, (name === 'movzx' ? 0xb6 : 0xbe) | wide(b.size)], { x: b, reg: a.reg });
  if (name === 'movsxd') return write(0x63, { x: b, reg: a.reg });
  if (name === 'lea') return write(0x8d, { x: b, reg: a.reg });
  if (name === 'xchg') {
    const other =
      a.kind === 'reg' && b.kind === 'reg' && size > 1 ? (a.reg === 0 ? b : b.reg === 0 ? a : null) : null;
    if (other && !(size === 4 && other.reg === 0)) return write(0x90, { plus: other.reg });
    return a.kind === 'mem' ? pair(0x86, a, b) : pair(0x86, b, a);
  }
  if (ARITHMETIC.includes(name)) {
    const code = ARITHMETIC.indexOf(name) << 3;
    if (b.kind !== 'imm')
      return a.kind === 'mem' || b.kind === 'reg' ? pair(code, a, b) : pair(code | 2, b, a);
    const value = signed(b.value, size * 8);
    const small = size > 1 && fits(value, 8) && !b.place;
    if (!small && a.kind === 'reg' && a.reg === 0 && !a.high)
      return write(code | 4 | wide(size), { value: immediate(value, size) });
    return write(small ? 0x83 : 0x80 | wide(size), {
      x: a,
      reg: code >> 3,
      value: small ? little(value, 1) : immediate(value, size),
    });
  }
  if (name === 'test') {
    if (b.kind !== 'imm') return a.kind === 'mem' || b.kind === 'reg' ? pair(0x84, a, b) : pair(0x84, b, a);
    if (a.kind === 'reg' && a.reg === 0 && !a.high)
      return write(0xa8 | wide(size), { value: immediate(b.value, size) });
    return write(0xf6 | wide(size), { x: a, value: immediate(b.value, size) });
  }
  if (name === 'imul' && b) {
    const [x, value] = c ? [b, c] : b.kind === 'imm' ? [a, b] : [b, null];
    if (!value) return write([0x0f, 0xaf], { x, reg: a.reg });
    const given = signed(value.value, size * 8);
    const small = fits(given, 8) && !value.place;
    return write(small ? 0x6b : 0x69, {
      x,
      reg: a.reg,
      value: small ? little(given, 1) : immediate(given, size),
    });
  }
  if (UNARY[name]) {
    const [code, reg] = UNARY[name];
    return write(code | wide(size), { x: a, reg });
  }
  if (Object.hasOwn(SHIFTS, name)) {
    const reg = SHIFTS[name];
    if (b?.kind === 'reg') return write(0xd2 | wide(size), { x: a, reg });
    return !b || b.value === 1n
      ? write(0xd0 | wide(size), { x: a, reg })
      : write(0xc0 | wide(size), { x: a, reg, value: little(b.value, 1) });
  }
  if (name === 'bt')
    return b.kind === 'reg'
      ? write([0x0f, 0xa3], { x: a, reg: b.reg })
      : write([0x0f, 0xba], { x: a, reg: 4, value: little(b.value, 1) });
  if (name === 'bsf' || name === 'bsr')
    return write([0x0f, name === 'bsf' ? 0xbc : 0xbd], { x: b, reg: a.reg });
  if (name === 'popcnt') return write([0x0f, 0xb8], { x: b, reg: a.reg, before: [0xf3] });
  if (name === 'bswap') return write([0x0f, 0xc8], { plus: a.reg });
  throw Error(it`Codifica mancante: ` + name);
}
export const lengthOf = fields => fields.reduce((sum, [, bytes]) => sum + bytes.length, 0);

// Whether a jump to a place reaches it with a distance of one byte.
export function near(i, length) {
  return (
    ['call', 'loop', 'jrcxz'].includes(i.name) ||
    i.ops[0]?.kind !== 'imm' ||
    fits(i.ops[0].value - i.address - BigInt(length), 8)
  );
}
