// What the instructions of vector.mjs compute.
import { it } from '../../common/i18n.mjs';
import { Fault, signed } from '../asm/computer.mjs';
import { fromDouble, fromSingle, toDouble, toSingle } from '../asm/library.mjs';
import { single } from '../x86/vector-run.mjs';
import { FIRST } from './vector.mjs';

const M64 = (1n << 64n) - 1n;

// ---- Execution
const near = x => {
  const low = Math.floor(x);
  const rest = x - low;
  return rest < 0.5 ? low : rest > 0.5 ? low + 1 : low % 2 ? low + 1 : low;
};
const away = x => Math.sign(x) * Math.floor(Math.abs(x) + 0.5);
const HOW = { trunc: Math.trunc, near, away, ceil: Math.ceil, floor: Math.floor };
export const read = (bits, size) => (size === 4 ? toSingle(bits) : toDouble(bits));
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
