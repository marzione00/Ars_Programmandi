// The machine code of AArch64: every instruction is a word of 32 bits, stored with the lowest byte first. What
// does not fit in the word is refused here, with the way to write it.
import { it } from '../../i18n.mjs';
import { CONDITION, opposite } from './isa.mjs';
import { encode as encodeVector, memoryBits, FIRST } from './vector.mjs';

const wide = size => (size === 8 ? 1 : 0);
const bitsOf = size => BigInt(size * 8);
const low = (value, size) => BigInt.asUintN(size * 8, value);
const SHIFTS = { lsl: 0, lsr: 1, asr: 2, ror: 3 };
const EXTENDS = { uxtb: 0, uxth: 1, uxtw: 2, uxtx: 3, sxtb: 4, sxth: 5, sxtw: 6, sxtx: 7 };
const word = (...parts) => parts.reduce((all, [value, at]) => (all | (Number(value) << at)) >>> 0, 0) >>> 0;
export class Unfit extends Error {}
const refuse = text => {
  throw new Unfit(text);
};

// A number of the logical instructions is a group of ones, repeated and rotated: N, immr, imms, or null.
export function pattern(value, size) {
  const bits = size * 8;
  let number = low(value, size);
  if (number === 0n || number === low(-1n, size)) return null;
  let width = bits;
  for (let half = bits / 2; half >= 2; half /= 2) {
    const mask = (1n << BigInt(half)) - 1n;
    if ((number & mask) !== ((number >> BigInt(half)) & mask)) break;
    width = half;
    number &= mask;
  }
  const mask = (1n << BigInt(width)) - 1n;
  number &= mask;
  for (let turn = 0; turn < width; turn++) {
    const rotated = ((number >> BigInt(turn)) | (number << BigInt(width - turn))) & mask;
    // Ones at the bottom, zeros above: the number is this group rotated to the right by width - turn.
    if ((rotated & (rotated + 1n)) === 0n) {
      const ones = rotated.toString(2).length;
      return {
        n: width === 64 ? 1 : 0,
        immr: (width - turn) % width,
        imms: (~(width * 2 - 1) & 63) | (ones - 1),
      };
    }
  }
  return null;
}
// How mov can hold a number: movz, movn or orr, or null when it takes more than one instruction.
export function movable(value, size) {
  const number = low(value, size);
  const inverted = low(~number, size);
  const halves = size === 8 ? 4 : 2;
  for (let h = 0; h < halves; h++)
    if ((number & ~(0xffffn << BigInt(16 * h))) === 0n)
      return { name: 'movz', imm: number >> BigInt(16 * h), shift: h };
  for (let h = 0; h < halves; h++)
    if ((inverted & ~(0xffffn << BigInt(16 * h))) === 0n)
      return { name: 'movn', imm: inverted >> BigInt(16 * h), shift: h };
  return pattern(number, size) ? { name: 'orr' } : null;
}
const LOADS = {
  ldr: [8, 1],
  str: [8, 0],
  ldrb: [1, 1],
  strb: [1, 0],
  ldrh: [2, 1],
  strh: [2, 0],
  ldrsb: [1, 2],
  ldrsh: [2, 2],
  ldrsw: [4, 2],
};
export const widthOf = (name, size) =>
  name === 'ldr' || name === 'str' || name === 'ldp' || name === 'stp' ? size : LOADS[name][0];

export function encode(i) {
  const {
    name,
    size,
    ops: [a, b, c, d],
    ops,
    address,
  } = i;
  const sf = wide(size);
  const shift = ops.find(o => o.kind === 'shift');
  const rel = (target, bits, scale, what) => {
    const away = target - address;
    if (away & BigInt(scale - 1))
      refuse(it`La destinazione di un salto è l’indirizzo di un’istruzione, multiplo di 4.`);
    const n = away / BigInt(scale);
    const half = 1n << BigInt(bits - 1);
    if (n < -half || n >= half) refuse(what);
    return Number(BigInt.asUintN(bits, n));
  };
  const branch = bits =>
    rel(ops.at(-1).value, bits, 4, it`La destinazione del salto è troppo lontana per ` + name + '.');
  const condition = o => CONDITION.get(o.name).code;
  const data3 = (op31, o0, rn, rm, ra, rd, s = sf) =>
    word([s, 31], [0b11011, 24], [op31, 21], [rm, 16], [o0, 15], [ra, 10], [rn, 5], [rd, 0]);
  const data2 = (opcode, rn, rm, rd) =>
    word([sf, 31], [0b11010110, 21], [rm, 16], [opcode, 10], [rn, 5], [rd, 0]);
  const data1 = opcode => word([sf, 31], [1, 30], [0b11010110, 21], [opcode, 10], [b.reg, 5], [a.reg, 0]);
  const field = (opc, rn, rd, immr, imms, s = sf) =>
    word([s, 31], [opc, 29], [0b100110, 23], [s, 22], [immr, 16], [imms, 10], [rn, 5], [rd, 0]);
  const wideMove = (opc, imm, at, rd) =>
    word([sf, 31], [opc, 29], [0b100101, 23], [at, 21], [imm, 5], [rd, 0]);
  function arithmetic(op, s, rd, rn, y, more) {
    if (y.kind === 'imm') {
      let value = y.value;
      let minus = op;
      if (value < 0n && !y.low) {
        value = -value;
        minus = op ? 0 : 1;
      }
      let high = more ? (Number(more.amount) === 12 ? 1 : 0) : 0;
      if (!more && value > 4095n && !(value & 4095n)) {
        value >>= 12n;
        high = 1;
      }
      if (value > 4095n)
        refuse(
          it`Il numero ${y.value} non entra in ${name}, che accetta valori da 0 a 4095 oppure multipli di 4096 fino a 16773120. Mettilo prima in un registro con ldr registro, =${y.value}.`,
        );
      return word(
        [sf, 31],
        [minus, 30],
        [s, 29],
        [0b100010, 23],
        [high, 22],
        [value, 10],
        [rn.reg, 5],
        [rd.reg, 0],
      );
    }
    const extended = more && Object.hasOwn(EXTENDS, more.name);
    if (extended || rd.sp || rn.sp) {
      const kind = extended ? EXTENDS[more.name] : sf ? 3 : 2;
      const amount = Number(more?.amount ?? 0n);
      if (amount > 4) refuse(it`Con l’estensione di un registro lo spostamento va da 0 a 4.`);
      return word(
        [sf, 31],
        [op, 30],
        [s, 29],
        [0b01011001, 21],
        [y.reg, 16],
        [kind, 13],
        [amount, 10],
        [rn.reg, 5],
        [rd.reg, 0],
      );
    }
    if (more?.name === 'ror') refuse(name + it` non accetta ror: usa lsl, lsr o asr.`);
    return word(
      [sf, 31],
      [op, 30],
      [s, 29],
      [0b01011, 24],
      [more ? SHIFTS[more.name] : 0, 22],
      [y.reg, 16],
      [more?.amount ?? 0, 10],
      [rn.reg, 5],
      [rd.reg, 0],
    );
  }
  function logical(opc, invert, rd, rn, y, more) {
    if (y.kind === 'imm') {
      const found = pattern(invert ? ~y.value : y.value, size);
      if (!found)
        refuse(
          it`Il numero ${y.value} non si può scrivere in ${name}: le operazioni sui bit accettano gruppi di uno consecutivi, eventualmente ripetuti, come 0xff o 0xf0f0. Mettilo prima in un registro.`,
        );
      return word(
        [sf, 31],
        [opc, 29],
        [0b100100, 23],
        [found.n, 22],
        [found.immr, 16],
        [found.imms, 10],
        [rn, 5],
        [rd, 0],
      );
    }
    return word(
      [sf, 31],
      [opc, 29],
      [0b01010, 24],
      [more ? SHIFTS[more.name] : 0, 22],
      [invert ? 1 : 0, 21],
      [y.reg, 16],
      [more?.amount ?? 0, 10],
      [rn, 5],
      [rd, 0],
    );
  }
  const select = (op, o2, rn, rm, test) =>
    word(
      [sf, 31],
      [op, 30],
      [0b11010100, 21],
      [rm, 16],
      [CONDITION.get(test).code, 12],
      [o2, 10],
      [rn, 5],
      [a.reg, 0],
    );
  const last = BigInt(size * 8 - 1);
  const R = Number(size * 8);
  switch (name) {
    case 'add':
      return arithmetic(0, 0, a, b, c, shift);
    case 'adds':
      return arithmetic(0, 1, a, b, c, shift);
    case 'sub':
      return arithmetic(1, 0, a, b, c, shift);
    case 'subs':
      return arithmetic(1, 1, a, b, c, shift);
    case 'cmp':
      return arithmetic(1, 1, { reg: 31 }, a, b, shift);
    case 'cmn':
      return arithmetic(0, 1, { reg: 31 }, a, b, shift);
    case 'neg':
      return arithmetic(1, 0, a, { reg: 31 }, b, shift);
    case 'negs':
      return arithmetic(1, 1, a, { reg: 31 }, b, shift);
    case 'and':
      return logical(0, false, a.reg, b.reg, c, shift);
    case 'ands':
      return logical(3, false, a.reg, b.reg, c, shift);
    case 'tst':
      return logical(3, false, 31, a.reg, b, shift);
    case 'orr':
      return logical(1, false, a.reg, b.reg, c, shift);
    case 'eor':
      return logical(2, false, a.reg, b.reg, c, shift);
    case 'bic':
      return logical(0, true, a.reg, b.reg, c, shift);
    case 'bics':
      return logical(3, true, a.reg, b.reg, c, shift);
    case 'orn':
      return logical(1, true, a.reg, b.reg, c, shift);
    case 'eon':
      return logical(2, true, a.reg, b.reg, c, shift);
    case 'mvn':
      return logical(1, true, a.reg, 31, b, shift);
    case 'mov': {
      if (b.kind === 'reg')
        return a.sp || b.sp
          ? arithmetic(0, 0, a, b, { kind: 'imm', value: 0n })
          : logical(1, false, a.reg, 31, b);
      const way = movable(b.value, size);
      if (!way)
        refuse(
          it`Il numero ${b.value} non entra in un solo mov. Usa ldr ${a.name}, =${b.value}, oppure movz seguito da movk.`,
        );
      if (a.sp && way.name !== 'orr')
        refuse(it`Un numero non si copia direttamente in sp: passa da un registro.`);
      return way.name === 'orr'
        ? logical(1, false, a.reg, 31, b)
        : wideMove(way.name === 'movz' ? 2 : 0, way.imm, way.shift, a.reg);
    }
    case 'movz':
    case 'movn':
    case 'movk':
      return wideMove({ movz: 2, movn: 0, movk: 3 }[name], b.value, Number(shift?.amount ?? 0n) / 16, a.reg);
    case 'adc':
    case 'adcs':
    case 'sbc':
    case 'sbcs':
      return word(
        [sf, 31],
        [name.startsWith('s') ? 1 : 0, 30],
        [name.length === 4 ? 1 : 0, 29],
        [0b11010000, 21],
        [c.reg, 16],
        [b.reg, 5],
        [a.reg, 0],
      );
    case 'mul':
      return data3(0, 0, b.reg, c.reg, 31, a.reg);
    case 'mneg':
      return data3(0, 1, b.reg, c.reg, 31, a.reg);
    case 'madd':
      return data3(0, 0, b.reg, c.reg, d.reg, a.reg);
    case 'msub':
      return data3(0, 1, b.reg, c.reg, d.reg, a.reg);
    case 'smaddl':
      return data3(1, 0, b.reg, c.reg, d.reg, a.reg);
    case 'smsubl':
      return data3(1, 1, b.reg, c.reg, d.reg, a.reg);
    case 'umaddl':
      return data3(5, 0, b.reg, c.reg, d.reg, a.reg);
    case 'umsubl':
      return data3(5, 1, b.reg, c.reg, d.reg, a.reg);
    case 'smnegl':
      return data3(1, 1, b.reg, c.reg, 31, a.reg);
    case 'umnegl':
      return data3(5, 1, b.reg, c.reg, 31, a.reg);
    case 'smull':
      return data3(1, 0, b.reg, c.reg, 31, a.reg);
    case 'umull':
      return data3(5, 0, b.reg, c.reg, 31, a.reg);
    case 'smulh':
      return data3(2, 0, b.reg, c.reg, 31, a.reg);
    case 'umulh':
      return data3(6, 0, b.reg, c.reg, 31, a.reg);
    case 'udiv':
      return data2(2, b.reg, c.reg, a.reg);
    case 'sdiv':
      return data2(3, b.reg, c.reg, a.reg);
    case 'lsl':
      if (c.kind === 'reg') return data2(8, b.reg, c.reg, a.reg);
      return field(2, b.reg, a.reg, (R - Number(c.value)) % R, R - 1 - Number(c.value));
    case 'lsr':
      if (c.kind === 'reg') return data2(9, b.reg, c.reg, a.reg);
      return field(2, b.reg, a.reg, c.value, last);
    case 'asr':
      if (c.kind === 'reg') return data2(10, b.reg, c.reg, a.reg);
      return field(0, b.reg, a.reg, c.value, last);
    case 'ror':
      if (c.kind === 'reg') return data2(11, b.reg, c.reg, a.reg);
      return word([sf, 31], [0b100111, 23], [sf, 22], [b.reg, 16], [c.value, 10], [b.reg, 5], [a.reg, 0]);
    case 'extr':
      return word([sf, 31], [0b100111, 23], [sf, 22], [c.reg, 16], [d.value, 10], [b.reg, 5], [a.reg, 0]);
    case 'ubfx':
    case 'sbfx':
    case 'bfxil':
      return field({ ubfx: 2, sbfx: 0, bfxil: 1 }[name], b.reg, a.reg, c.value, c.value + d.value - 1n);
    case 'ubfiz':
    case 'sbfiz':
    case 'bfi':
      return field(
        { ubfiz: 2, sbfiz: 0, bfi: 1 }[name],
        b.reg,
        a.reg,
        (R - Number(c.value)) % R,
        d.value - 1n,
      );
    case 'sxtb':
    case 'sxth':
    case 'sxtw':
      return field(0, b.reg, a.reg, 0, { sxtb: 7, sxth: 15, sxtw: 31 }[name]);
    case 'uxtb':
    case 'uxth':
      return field(2, b.reg, a.reg, 0, { uxtb: 7, uxth: 15 }[name], 0);
    case 'rbit':
      return data1(0);
    case 'rev16':
      return data1(1);
    case 'rev32':
      return data1(2);
    case 'rev':
      return data1(sf ? 3 : 2);
    case 'clz':
      return data1(4);
    case 'cls':
      return data1(5);
    case 'csel':
      return select(0, 0, b.reg, c.reg, d.name);
    case 'csinc':
      return select(0, 1, b.reg, c.reg, d.name);
    case 'csinv':
      return select(1, 0, b.reg, c.reg, d.name);
    case 'csneg':
      return select(1, 1, b.reg, c.reg, d.name);
    case 'cset':
      return select(0, 1, 31, 31, opposite(b.name));
    case 'csetm':
      return select(1, 0, 31, 31, opposite(b.name));
    case 'cinc':
      return select(0, 1, b.reg, b.reg, opposite(c.name));
    case 'cinv':
      return select(1, 0, b.reg, b.reg, opposite(c.name));
    case 'cneg':
      return select(1, 1, b.reg, b.reg, opposite(c.name));
    case 'ccmp':
    case 'ccmn':
      return word(
        [sf, 31],
        [name === 'ccmp' ? 1 : 0, 30],
        [1, 29],
        [0b11010010, 21],
        [b.kind === 'imm' ? b.value : b.reg, 16],
        [condition(d), 12],
        [b.kind === 'imm' ? 1 : 0, 11],
        [a.reg, 5],
        [c.value, 0],
      );
    case 'b':
      return word([0b000101, 26], [branch(26), 0]);
    case 'bl':
      return word([0b100101, 26], [branch(26), 0]);
    case 'br':
      return word([0xd61f0000, 0], [a.reg, 5]);
    case 'blr':
      return word([0xd63f0000, 0], [a.reg, 5]);
    case 'ret':
      return word([0xd65f0000, 0], [a?.reg ?? 30, 5]);
    case 'cbz':
    case 'cbnz':
      return word([sf, 31], [0b011010, 25], [name === 'cbnz' ? 1 : 0, 24], [branch(19), 5], [a.reg, 0]);
    case 'tbz':
    case 'tbnz':
      return word(
        [b.value >> 5n, 31],
        [0b011011, 25],
        [name === 'tbnz' ? 1 : 0, 24],
        [b.value & 31n, 19],
        [branch(14), 5],
        [a.reg, 0],
      );
    case 'adr':
    case 'adrp': {
      const n = name === 'adr' ? b.value - address : (b.value >> 12n) - (address >> 12n);
      if (n < -(1n << 20n) || n >= 1n << 20n) refuse(it`L’etichetta è troppo lontana per ` + name + '.');
      const all = BigInt.asUintN(21, n);
      return word([name === 'adrp' ? 1 : 0, 31], [all & 3n, 29], [0b10000, 24], [all >> 2n, 5], [a.reg, 0]);
    }
    case 'nop':
      return 0xd503201f;
    case 'svc':
      return word([0xd4000001, 0], [a.value, 5]);
    case 'brk':
      return word([0xd4200000, 0], [a.value, 5]);
  }
  if (i.family === 'b') return word([0b01010100, 24], [branch(19), 5], [CONDITION.get(i.condition).code, 0]);
  if (i.family === 'vector') return encodeVector(i, word, condition);
  if (name === 'ldp' || name === 'stp') {
    const scale = size;
    const n = c.disp / BigInt(scale);
    if (c.disp % BigInt(scale)) refuse(it`La distanza di ${name} deve essere un multiplo di ${scale}.`);
    if (n < -64n || n > 63n) refuse(it`La distanza di ${name} va da ${-64 * scale} a ${63 * scale}.`);
    if (a.vector)
      return word(
        ...memoryBits(name, size, true),
        [0b101, 27],
        [{ post: 1, offset: 2, pre: 3 }[c.mode], 23],
        [name === 'ldp' ? 1 : 0, 22],
        [BigInt.asUintN(7, n), 15],
        [b.reg - FIRST, 10],
        [c.base.reg, 5],
        [a.reg - FIRST, 0],
      );
    return word(
      [size === 8 ? 2 : 0, 30],
      [0b101, 27],
      [{ post: 1, offset: 2, pre: 3 }[c.mode], 23],
      [name === 'ldp' ? 1 : 0, 22],
      [BigInt.asUintN(7, n), 15],
      [b.reg, 10],
      [c.base.reg, 5],
      [a.reg, 0],
    );
  }
  if (Object.hasOwn(LOADS, name)) {
    const [bytes, kind] = LOADS[name];
    const scale = name === 'ldr' || name === 'str' ? size : bytes;
    const sizeField = { 1: 0, 2: 1, 4: 2, 8: 3 }[scale];
    const opc = kind === 2 ? (size === 8 ? 2 : 3) : kind;
    if (b.kind === 'literal' && a.vector)
      return word(
        [{ 4: 0, 8: 1, 16: 2 }[size], 30],
        [0b011100, 24],
        [rel(b.address, 19, 4, it`La costante è troppo lontana.`), 5],
        [a.reg - FIRST, 0],
      );
    if (b.kind === 'literal')
      return word(
        [name === 'ldrsw' ? 2 : size === 8 ? 1 : 0, 30],
        [0b011000, 24],
        [rel(b.address, 19, 4, it`La costante è troppo lontana.`), 5],
        [a.reg, 0],
      );
    const base = a.vector
      ? word(
          ...memoryBits(name, size, false),
          [0b111, 27],
          [size === 16 ? opc | 2 : opc, 22],
          [b.base.reg, 5],
          [a.reg - FIRST, 0],
        )
      : word([sizeField, 30], [0b111, 27], [opc, 22], [b.base.reg, 5], [a.reg, 0]);
    if (b.index) {
      const amount = Number(b.extend?.amount ?? 0n);
      if (amount && 1 << amount !== scale)
        refuse(
          it`L’indice si può moltiplicare soltanto per la dimensione del dato: qui ${scale === 1 ? it`nessuno spostamento` : '#' + Math.log2(scale)}.`,
        );
      return word(
        [base, 0],
        [1, 21],
        [b.index.reg, 16],
        [b.extend ? EXTENDS[b.extend.name === 'lsl' ? 'uxtx' : b.extend.name] : 3, 13],
        [amount ? 1 : b.extend?.shown && scale === 1 ? 1 : 0, 12],
        [2, 10],
      );
    }
    if (b.mode !== 'offset') {
      if (b.disp < -256n || b.disp > 255n) refuse(it`Quando la base cambia, la distanza va da −256 a 255.`);
      return word([base, 0], [BigInt.asUintN(9, b.disp), 12], [b.mode === 'post' ? 1 : 3, 10]);
    }
    if (!i.unscaled && b.disp >= 0n && b.disp % BigInt(scale) === 0n && b.disp / BigInt(scale) < 4096n)
      return word([base, 0], [1, 24], [b.disp / BigInt(scale), 10]);
    if (b.disp >= -256n && b.disp <= 255n) return word([base, 0], [BigInt.asUintN(9, b.disp), 12]);
    refuse(
      it`La distanza ${b.disp} non entra in ${name}: va da −256 a 255, oppure fino a ${4095 * scale} se è un multiplo di ${scale}. Calcola prima l’indirizzo con add.`,
    );
  }
  throw Error(it`Codifica mancante: ` + name);
}
export const bytesOf = code => [code & 255, (code >>> 8) & 255, (code >>> 16) & 255, code >>> 24];
