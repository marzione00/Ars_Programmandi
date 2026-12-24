// Random instructions of AArch64 in every form that the assembler accepts, each executed once by the
// simulator from a state that depends only on its number: `node tests/native/arm.mjs SEED HOW_MANY` writes them,
// one per line, for tests/native/arm.py, which compares them with a reference assembler and emulator.
import { assemble } from '../../site/assets/lab/arm/assembler.mjs';
import { Machine } from '../../site/assets/lab/arm/machine.mjs';
import { STACK_TOP } from '../../site/assets/lab/asm/computer.mjs';

const CONDITIONS = ['eq', 'ne', 'cs', 'cc', 'mi', 'pl', 'vs', 'vc', 'hi', 'ls', 'ge', 'lt', 'gt', 'le'];
export function* instructions(seed, many) {
  const next = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0);
  const rnd = n => Math.floor((next() / 4294967296) * n);
  const pick = list => list[rnd(list.length)];
  const X = () => {
    const r = rnd(32);
    return r === 31 ? 'xzr' : 'x' + r;
  };
  const W = () => X().replace('x', 'w');
  const reg = s => (s === 8 ? X() : W());
  const real = s => (s === 8 ? 'x' : 'w') + rnd(31);
  const sp = s => (rnd(4) ? real(s) : s === 8 ? 'sp' : 'wsp');
  // A number that an instruction of the bits accepts: ones in a row, rotated and repeated.
  const mask = s => {
    const wide = pick([2, 4, 8, 16, 32, ...(s === 8 ? [64] : [])]);
    const ones = (1n << BigInt(1 + rnd(wide - 1))) - 1n;
    const turn = BigInt(rnd(wide));
    const all = (1n << BigInt(wide)) - 1n;
    const part = ((ones >> turn) | (ones << (BigInt(wide) - turn))) & all;
    let value = 0n;
    for (let k = 0; k < s * 8; k += wide) value |= part << BigInt(k);
    return '#0x' + value.toString(16);
  };
  const shift = (s, names) => (rnd(2) ? '' : `, ${pick(names)} #${rnd(s * 8)}`);
  const to = () => {
    const at = 0x401000 + 4 * (rnd(4000) - 2000);
    return '0x' + (at >= 0x400000 && at < 0x401000 ? at + 0x8000 : at).toString(16);
  }; // where the table of the library is there is no code
  const place = size => {
    const base = rnd(4) ? real(8) : 'sp';
    const log = Math.log2(size);
    return [
      () => `[${base}]`,
      () => `[${base}, #${rnd(256) * size}]`,
      () => `[${base}, #${rnd(512) - 256}]`,
      () => `[${base}, #${rnd(512) - 256}]!`,
      () => `[${base}], #${rnd(512) - 256}`,
      () => `[${base}, ${X()}${rnd(2) ? `, ${pick(['lsl', 'sxtx'])} #${pick([0, log])}` : ''}]`,
      () => `[${base}, ${W()}, ${pick(['uxtw', 'sxtw'])}${rnd(2) ? ` #${pick([0, log])}` : ''}]`,
    ][rnd(7)]();
  };
  const FORMS = [
    s => `${pick(['add', 'sub'])} ${sp(s)}, ${sp(s)}, #${rnd(4096)}${rnd(3) ? '' : ', lsl #12'}`,
    s => `${pick(['add', 'sub'])} ${sp(s)}, ${sp(s)}, #${pick([-1, 1]) * (1 + rnd(4095))}`,
    s => `${pick(['adds', 'subs'])} ${reg(s)}, ${sp(s)}, #${rnd(4096)}`,
    s => `${pick(['cmp', 'cmn'])} ${sp(s)}, #${rnd(4096)}`,
    s =>
      `${pick(['add', 'sub', 'adds', 'subs'])} ${reg(s)}, ${reg(s)}, ${reg(s)}${shift(s, ['lsl', 'lsr', 'asr'])}`,
    s => `${pick(['cmp', 'cmn', 'neg', 'negs'])} ${reg(s)}, ${reg(s)}${shift(s, ['lsl', 'lsr', 'asr'])}`,
    s =>
      `${pick(['add', 'sub'])} ${sp(s)}, ${sp(s)}, ${W()}, ${pick(['uxtb', 'uxth', 'sxtb', 'sxth', 'uxtw', 'sxtw'])} #${rnd(5)}`,
    () => `${pick(['add', 'sub'])} ${sp(8)}, ${sp(8)}, ${X()}, ${pick(['uxtx', 'sxtx'])} #${rnd(5)}`,
    () => `add sp, sp, ${X()}`,
    () => `cmp sp, ${X()}`,
    s => `${pick(['and', 'orr', 'eor'])} ${sp(s)}, ${reg(s)}, ${mask(s)}`,
    s => `ands ${reg(s)}, ${reg(s)}, ${mask(s)}`,
    s => `tst ${reg(s)}, ${mask(s)}`,
    s =>
      `${pick(['and', 'ands', 'orr', 'eor', 'bic', 'bics', 'orn', 'eon'])} ${reg(s)}, ${reg(s)}, ${reg(s)}${shift(s, ['lsl', 'lsr', 'asr', 'ror'])}`,
    s => `${pick(['tst', 'mvn'])} ${reg(s)}, ${reg(s)}${shift(s, ['lsl', 'lsr', 'asr', 'ror'])}`,
    s => `mov ${reg(s)}, ${reg(s)}`,
    () => `mov ${real(8)}, sp`,
    s => `mov ${reg(s)}, #${rnd(65536)}`,
    s => `mov ${real(s)}, #-${1 + rnd(65536)}`,
    s => `mov ${real(s)}, #0x${(rnd(65535) + 1).toString(16)}0000`,
    s => `mov ${real(s)}, ${mask(s)}`,
    s =>
      `${pick(['movz', 'movn', 'movk'])} ${reg(s)}, #${rnd(65536)}${rnd(2) ? '' : `, lsl #${16 * rnd(s / 2)}`}`,
    s =>
      `${pick(['adc', 'adcs', 'sbc', 'sbcs', 'mul', 'mneg', 'sdiv', 'udiv', 'lsl', 'lsr', 'asr', 'ror'])} ${reg(s)}, ${reg(s)}, ${reg(s)}`,
    s => `${pick(['madd', 'msub'])} ${reg(s)}, ${reg(s)}, ${reg(s)}, ${reg(s)}`,
    () => `${pick(['smull', 'umull'])} ${X()}, ${W()}, ${W()}`,
    () => `${pick(['smulh', 'umulh'])} ${X()}, ${X()}, ${X()}`,
    s => `${pick(['lsl', 'lsr', 'asr', 'ror'])} ${reg(s)}, ${reg(s)}, #${rnd(s * 8)}`,
    s => `extr ${reg(s)}, ${reg(s)}, ${reg(s)}, #${rnd(s * 8)}`,
    s => {
      const at = rnd(s * 8);
      return `${pick(['ubfx', 'sbfx', 'ubfiz', 'sbfiz', 'bfi', 'bfxil'])} ${reg(s)}, ${reg(s)}, #${at}, #${1 + rnd(s * 8 - at)}`;
    },
    s => `${pick(['sxtb', 'sxth'])} ${reg(s)}, ${W()}`,
    () => `sxtw ${X()}, ${W()}`,
    () => `${pick(['uxtb', 'uxth'])} ${W()}, ${W()}`,
    s => `${pick(['clz', 'cls', 'rbit', 'rev', 'rev16'])} ${reg(s)}, ${reg(s)}`,
    () => `rev32 ${X()}, ${X()}`,
    s => `${pick(['csel', 'csinc', 'csinv', 'csneg'])} ${reg(s)}, ${reg(s)}, ${reg(s)}, ${pick(CONDITIONS)}`,
    s => `${pick(['cset', 'csetm'])} ${reg(s)}, ${pick(CONDITIONS)}`,
    s => `${pick(['cinc', 'cinv', 'cneg'])} ${reg(s)}, ${reg(s)}, ${pick(CONDITIONS)}`,
    s =>
      `${pick(['ccmp', 'ccmn'])} ${reg(s)}, ${rnd(2) ? '#' + rnd(32) : reg(s)}, #${rnd(16)}, ${pick(CONDITIONS)}`,
    () => `${pick(['b', 'bl', ...CONDITIONS.map(name => 'b.' + name)])} ${to()}`,
    s => `${pick(['cbz', 'cbnz'])} ${reg(s)}, ${to()}`,
    s => `${pick(['tbz', 'tbnz'])} ${reg(s)}, #${rnd(s * 8)}, ${to()}`,
    () => `${pick(['br', 'blr', 'ret'])} ${X()}`,
    () => pick(['ret', 'nop']),
    () => `adr ${X()}, 0x${(0x401000 + 4 * rnd(20000)).toString(16)}`,
    s => `${pick(['ldr', 'str'])} ${reg(s)}, ${place(s)}`,
    () => `${pick(['ldrb', 'strb'])} ${W()}, ${place(1)}`,
    () => `${pick(['ldrh', 'strh'])} ${W()}, ${place(2)}`,
    s => `ldrsb ${reg(s)}, ${place(1)}`,
    s => `ldrsh ${reg(s)}, ${place(2)}`,
    () => `ldrsw ${X()}, ${place(4)}`,
    s => `${pick(['ldur', 'stur'])} ${reg(s)}, [${rnd(4) ? real(8) : 'sp'}, #${rnd(512) - 256}]`,
    s => {
      const base = rnd(4) ? real(8) : 'sp';
      const n = (rnd(128) - 64) * s;
      return `${pick(['ldp', 'stp'])} ${reg(s)}, ${reg(s)}, ${[`[${base}]`, `[${base}, #${n}]`, `[${base}, #${n}]!`, `[${base}], #${n}`][rnd(4)]}`;
    },
    () => `${pick(['smaddl', 'smsubl', 'umaddl', 'umsubl'])} ${X()}, ${W()}, ${W()}, ${X()}`,
    () => `${pick(['smnegl', 'umnegl'])} ${X()}, ${W()}, ${W()}`,
  ];
  for (let k = 0; k < many; k++) yield FORMS[k % FORMS.length](rnd(2) ? 8 : 4);
}
// The instructions on numbers with the point, in the same way.
export function* points(seed, many) {
  const next = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0);
  const rnd = n => Math.floor((next() / 4294967296) * n);
  const pick = list => list[rnd(list.length)];
  const F = s => (s === 8 ? 'd' : 's') + rnd(32);
  const R = s => {
    const r = rnd(32);
    return (s === 8 ? 'x' : 'w') + (r === 31 ? 'zr' : r);
  };
  const base = () => (rnd(4) ? 'x' + rnd(31) : 'sp');
  const FORMS = [
    ...Array(4).fill(
      s =>
        `${pick(['fadd', 'fsub', 'fmul', 'fdiv', 'fmax', 'fmin', 'fmaxnm', 'fminnm', 'fnmul'])} ${F(s)}, ${F(s)}, ${F(s)}`,
    ),
    ...Array(2).fill(
      s =>
        `${pick(['fabs', 'fneg', 'fsqrt', 'frintn', 'frintp', 'frintm', 'frintz', 'frinta', 'frintx', 'frinti'])} ${F(s)}, ${F(s)}`,
    ),
    ...Array(2).fill(
      s => `${pick(['fmadd', 'fmsub', 'fnmadd', 'fnmsub'])} ${F(s)}, ${F(s)}, ${F(s)}, ${F(s)}`,
    ),
    s => `${pick(['fcmp', 'fcmpe'])} ${F(s)}, ${F(s)}`,
    s => `${pick(['fcmp', 'fcmpe'])} ${F(s)}, #0.0`,
    () => (rnd(2) ? `fcvt ${F(8)}, ${F(4)}` : `fcvt ${F(4)}, ${F(8)}`),
    s => `fcsel ${F(s)}, ${F(s)}, ${F(s)}, ${pick(CONDITIONS)}`,
    s => `${pick(['scvtf', 'ucvtf'])} ${F(s)}, ${R(pick([4, 8]))}`,
    s => `${pick(['scvtf', 'ucvtf'])} ${F(s)}, ${F(s)}`,
    () => `movi d${rnd(32)}, #0`,
    ...Array(2).fill(
      s =>
        `${pick(['fcvtzs', 'fcvtzu', 'fcvtns', 'fcvtnu', 'fcvtas', 'fcvtau', 'fcvtps', 'fcvtpu', 'fcvtms', 'fcvtmu'])} ${R(pick([4, 8]))}, ${F(s)}`,
    ),
    s => (rnd(2) ? `fmov ${F(s)}, ${R(s)}` : `fmov ${R(s)}, ${F(s)}`),
    s => `fmov ${F(s)}, ${F(s)}`,
    s => `fmov ${F(s)}, #${(((pick([1, -1]) * (16 + rnd(16))) / 16) * 2 ** (rnd(8) - 3)).toFixed(8)}`,
    s => `${pick(['ldr', 'str'])} ${F(s)}, [${base()}, #${rnd(100) * s}]`,
    s =>
      `${pick(['ldr', 'str'])} ${F(s)}, ${pick([b => `[${b}, #${rnd(256) - 128}]!`, b => `[${b}], #${rnd(256) - 128}`, b => `[${b}]`])(base())}`,
    s => `${pick(['ldp', 'stp'])} ${F(s)}, ${F(s)}, [${base()}, #${(rnd(64) - 32) * s}]`,
  ];
  for (let k = 0; k < many; k++) yield FORMS[k % FORMS.length](rnd(3) ? 8 : 4);
}
// The state before instruction number k: registers with values of every kind, or addresses when it uses the
// memory, whose bytes follow a rule.
const SPECIAL = [
  0n,
  1n,
  2n,
  0x7fffffffn,
  0x80000000n,
  0xffffffffn,
  0x7fffffffffffffffn,
  1n << 63n,
  0xffffffffffffffffn,
  1n << 32n,
];
const mix = n => {
  n = BigInt.asUintN(64, (n ^ (n >> 30n)) * 0xbf58476d1ce4e5b9n);
  n = BigInt.asUintN(64, (n ^ (n >> 27n)) * 0x94d049bb133111ebn);
  return n ^ (n >> 31n);
};
export const MEMORY = 8192;
export const LOW = STACK_TOP - BigInt(MEMORY) * 2n;
export const byteAt = k => (k * 167 + (k >> 8) * 31 + 11) & 255;
export function before(text, k) {
  const memory = /^(?:ld|st)/.test(text);
  const index = /\[\w+, ([xw])(\d+)/.exec(text);
  const regs = Array.from({ length: 31 }, (_, r) => {
    const n = mix(BigInt(k * 64 + r + 1));
    return memory
      ? 0x405000n + (n % 256n) * 16n
      : n % 3n
        ? mix(n)
        : n % 2n
          ? SPECIAL[Number(n % 10n)]
          : n % 200n;
  });
  if (index && memory)
    regs[Number(index[2])] =
      /sxt/.test(text) && k % 2 ? BigInt.asUintN(64, -BigInt(1 + (k % 60))) : BigInt(k % 60);
  return { regs: [...regs, LOW + BigInt(MEMORY)], flags: mix(BigInt(k)) & 15n };
}
// The registers d before an instruction of points(): ordinary numbers of both precisions, limits, values that are
// not numbers.
const view = new DataView(new ArrayBuffer(8));
const d = value => {
  view.setFloat64(0, value);
  return view.getBigUint64(0);
};
const s = value => {
  view.setFloat32(0, value);
  return BigInt(view.getUint32(0));
};
export function reals(text, k) {
  if (!/^f|cvtf|\b[ds]\d/.test(text)) return Array(32).fill(0n);
  const single = (/\bs\d/.test(text) && !/^fcvt [ds]/.test(text)) || /^fcvt d/.test(text);
  const make = single ? s : d;
  return Array.from({ length: 32 }, (_, r) => {
    const n = mix(BigInt(k * 32 + r + 7));
    const kind = n % 16n;
    const x = Number(BigInt.asIntN(32, n >> 8n));
    return kind < 6n
      ? make(x / 256)
      : kind < 8n
        ? make(Number((n >> 40n) & 15n) - 7.5)
        : kind < 9n
          ? make(Number((n >> 40n) & 15n) - 7)
          : kind < 10n
            ? make(0)
            : kind < 11n
              ? make(-0)
              : kind < 12n
                ? make(n & 256n ? Infinity : -Infinity)
                : kind < 13n
                  ? single
                    ? 0x7fc00000n | ((n >> 8n) & 0xfffffn) | (n & (1n << 31n))
                    : 0x7ff8000000000000n | ((n >> 16n) & 0xffffffn) | (n & (1n << 63n))
                  : kind < 14n
                    ? single
                      ? n & 0xffffffffn
                      : n
                    : make(x * 2 ** (Number((n >> 50n) & 63n) - 20));
  });
}
// What the instruction does: the registers that change, the flags and the next address, or the fault.
export function outcome(text, k) {
  const program = assemble('.data\n.zero ' + MEMORY + '\n.text\n_start:\n' + text);
  if (program.errors.length) return { error: program.errors[0].message };
  const machine = new Machine(program);
  const { regs, flags } = before(text, k);
  const start = machine.stack.length - 2 * MEMORY;
  regs.forEach((value, r) => {
    machine.regs[r] = value;
  });
  [machine.n, machine.z, machine.c, machine.v] = [8n, 4n, 2n, 1n].map(bit => (flags & bit) !== 0n);
  for (let b = 0; b < MEMORY; b++) machine.data[b] = byteAt(b);
  for (let b = 0; b < 2 * MEMORY; b++) machine.stack[start + b] = byteAt(b);
  const points = reals(text, k);
  points.forEach((value, r) => {
    machine.regs[32 + r] = value;
  });
  machine.step(true);
  const changed = {};
  const all = [...regs, ...points];
  machine.regs.forEach((value, r) => {
    if (value !== all[r]) changed[r] = value.toString(16);
  });
  const written = (machine.last?.writes ?? []).map(([, , old, address, value]) => [
    address.toString(16),
    value.toString(16),
    old.length,
  ]);
  return {
    code: Number(program.instructions[0].code).toString(16).padStart(8, '0'),
    changed,
    flags: machine.n * 8 + machine.z * 4 + machine.c * 2 + machine.v * 1,
    pc: machine.fault ? null : machine.pc.toString(16),
    written,
  };
}
// A third word chooses the instructions on numbers with the point.
if (import.meta.url === `file://${process.argv[1]}`) {
  let k = 0;
  for (const text of (process.argv[4] === 'punto' ? points : instructions)(
    Number(process.argv[2] ?? 1),
    Number(process.argv[3] ?? 5000),
  )) {
    const { regs, flags } = before(text, k);
    const result = outcome(text, k);
    console.log(
      JSON.stringify([
        text,
        [...regs, ...reals(text, k)].map(value => value.toString(16)),
        Number(flags),
        result,
      ]),
    );
    k++;
  }
}
