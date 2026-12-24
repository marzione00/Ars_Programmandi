// What the instructions of vector.mjs compute.
import { it } from '../../common/i18n.mjs';
import { Fault, signed } from '../asm/computer.mjs';
import { fromDouble, fromSingle, toDouble, toSingle } from '../asm/library.mjs';
import { FIRST } from './vector.mjs';

const M64 = (1n << 64n) - 1n;
const M128 = (1n << 128n) - 1n;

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
