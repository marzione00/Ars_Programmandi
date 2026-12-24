// An x86-64 processor with memory, stack and the few Linux services a first program needs. It executes
// the instructions of assembler.mjs; nothing here touches the page or the network.
import { it } from '../../common/i18n.mjs';
import { Computer, EXIT, Fault, M64, MASK, SIGN, STACK_TOP, hex, signed } from '../asm/computer.mjs';
import { functionAt } from '../asm/library.mjs';
import { REGISTER_NAMES, RSP } from './isa.mjs';
import { execute as executeVector } from './vector-run.mjs';

const RAX = 0;
const RCX = 1;
const RDX = 2;
const RBX = 3;
const RBP = 5;
const RSI = 6;
const RDI = 7;
const ARCH = {
  registers: 32,
  floats: 16,
  given: [RDI, RSI, RDX, RCX, 8, 9],
  spare: [RAX, RCX, RDX, RSI, RDI, 8, 9, 10, 11],
  stack: 'rsp',
  sp: RSP,
  result: RAX,
  overrun: it`ci sono più pop che push`,
  said: 'syscall',
  services: {
    0: 'read',
    1: 'write',
    2: 'open',
    3: 'close',
    8: 'lseek',
    9: 'mmap',
    11: 'munmap',
    12: 'brk',
    16: 'ioctl',
    35: 'nanosleep',
    39: 'getpid',
    60: 'exit',
    85: 'creat',
    87: 'unlink',
    96: 'gettimeofday',
    201: 'time',
    228: 'clock_gettime',
    230: 'clock_nanosleep',
    231: 'exit_group',
    257: 'openat',
    318: 'getrandom',
  },
  call: [RAX, RDI, RSI, RDX, 10, 8, 9, RAX],
  names: ['rax', 'rdi', 'rsi', 'rdx', 'r10', 'r8', 'r9'],
  offered: it`fra gli altri 0 (read), 1 (write), 2 (open), 12 (brk) e 60 (exit)`,
};
// The services of 32-bit programs, which 64-bit Linux still answers: other numbers, other registers.
const OLD = {
  said: 'int 0x80',
  width: 4,
  services: {
    1: 'exit',
    3: 'read',
    4: 'write',
    5: 'open',
    6: 'close',
    8: 'creat',
    10: 'unlink',
    13: 'time',
    19: 'lseek',
    20: 'getpid',
    45: 'brk',
    54: 'ioctl',
    78: 'gettimeofday',
    91: 'munmap',
    162: 'nanosleep',
    252: 'exit_group',
    265: 'clock_gettime',
    355: 'getrandom',
  },
  call: [RAX, RBX, RCX, RDX, RSI, RDI, RBP, RAX],
  names: ['eax', 'ebx', 'ecx', 'edx', 'esi', 'edi', 'ebp'],
  offered: it`fra gli altri 1 (exit), 3 (read), 4 (write) e 45 (brk)`,
};

export class Machine extends Computer {
  constructor(program, options = {}) {
    super(program, options, ARCH);
    this.cf = this.pf = this.af = this.zf = this.sf = this.of = this.df = false;
    if (this.called) this.push(EXIT, 8);
    else this.start();
    if (!options.call && this.called) [this.regs[RDI], this.regs[RSI]] = this.given();
    for (const [register, value] of Object.entries(options.registers ?? {}))
      this.regs[REGISTER_NAMES.indexOf(register)] = BigInt.asUintN(64, BigInt(value));
    this.instruction = this.at(this.pc);
  }
  flags() {
    const { cf, pf, af, zf, sf, of, df } = this;
    return { cf, pf, af, zf, sf, of, df };
  }
  // Why there is no instruction where the program has arrived.
  lost() {
    if (
      this.executed?.name === 'ret' &&
      this.program.hasStart &&
      this.program.symbols.has('_start') &&
      this.regs[RSP] === STACK_TOP - 56n
    )
      return it`Il programma comincia da _start, che nessuno ha chiamato: ret non trova un punto a cui tornare. Per terminare serve la syscall exit: mov rax, 60, poi il codice in rdi, poi syscall.`;
    return this.pc === this.program.end
      ? it`L’esecuzione ha superato l’ultima istruzione. Un programma termina con la syscall exit (rax = 60), una funzione con ret.`
      : (this.amongData() ??
          it`L’esecuzione è saltata a ${hex(this.pc)}, che non è l’indirizzo di un’istruzione. Se è successo con ret, lo stack non era nello stato di partenza: ogni push deve avere la sua pop.`);
  }
  push(value, size = 8) {
    const address = BigInt.asUintN(64, this.regs[RSP] - BigInt(size));
    this.store(address, size, value);
    this.regs[RSP] = address;
  }
  pop(size = 8) {
    const value = this.load(this.regs[RSP], size);
    this.regs[RSP] += BigInt(size);
    return value;
  }

  // Operands
  address(o) {
    let value = o.disp;
    if (o.base >= 0) value += this.regs[o.base];
    if (o.index >= 0) value += this.regs[o.index] * o.scale;
    return value & M64;
  }
  getReg(r, size, high = false) {
    return high ? (this.regs[r] >> 8n) & 0xffn : this.regs[r] & MASK[size];
  }
  setReg(r, size, value, high = false) {
    if (size === 8) this.regs[r] = value;
    else if (size === 4)
      this.regs[r] = value & 0xffffffffn; // A 32-bit write clears the upper half.
    else if (high) this.regs[r] = (this.regs[r] & ~0xff00n) | ((value & 0xffn) << 8n);
    else this.regs[r] = (this.regs[r] & ~MASK[size] & M64) | (value & MASK[size]);
  }
  read(o, size = o.size) {
    if (o.kind === 'imm') return o.value & MASK[size];
    if (o.kind === 'reg') return this.getReg(o.reg, o.size, o.high);
    return this.load(this.address(o), size);
  }
  write(o, value, size = o.size) {
    if (o.kind === 'reg') this.setReg(o.reg, o.size, value, o.high);
    else this.store(this.address(o), size, value & MASK[size]);
  }

  // Flags
  result(value, size) {
    this.zf = value === 0n;
    this.sf = (value & SIGN[size]) !== 0n;
    let bits = Number(value & 0xffn);
    bits ^= bits >> 4;
    bits ^= bits >> 2;
    bits ^= bits >> 1;
    this.pf = (bits & 1) === 0;
  }
  add(a, b, size, carry = 0n) {
    const wide = a + b + carry;
    const value = wide & MASK[size];
    this.cf = wide > MASK[size];
    this.of = ((a ^ value) & (b ^ value) & SIGN[size]) !== 0n;
    this.af = ((a ^ b ^ value) & 16n) !== 0n;
    this.result(value, size);
    return value;
  }
  sub(a, b, size, borrow = 0n) {
    const value = (a - b - borrow) & MASK[size];
    this.cf = a < b + borrow;
    this.of = ((a ^ b) & (a ^ value) & SIGN[size]) !== 0n;
    this.af = ((a ^ b ^ value) & 16n) !== 0n;
    this.result(value, size);
    return value;
  }
  logic(value, size) {
    this.cf = this.of = this.af = false;
    this.result(value, size);
    return value;
  }
  condition(name) {
    switch (name) {
      case 'e':
        return this.zf;
      case 'ne':
        return !this.zf;
      case 'l':
        return this.sf !== this.of;
      case 'ge':
        return this.sf === this.of;
      case 'le':
        return this.zf || this.sf !== this.of;
      case 'g':
        return !this.zf && this.sf === this.of;
      case 'b':
        return this.cf;
      case 'ae':
        return !this.cf;
      case 'be':
        return this.cf || this.zf;
      case 'a':
        return !this.cf && !this.zf;
      case 's':
        return this.sf;
      case 'ns':
        return !this.sf;
      case 'o':
        return this.of;
      case 'no':
        return !this.of;
      case 'p':
        return this.pf;
      case 'np':
        return !this.pf;
    }
  }
  flagsWord() {
    return BigInt(
      2 |
        this.cf |
        (this.pf << 2) |
        (this.af << 4) |
        (this.zf << 6) |
        (this.sf << 7) |
        (1 << 9) |
        (this.df << 10) |
        (this.of << 11),
    );
  }

  execute(i) {
    const {
      ops: [a, b, c],
      size,
    } = i;
    if (i.family === 'j') {
      if (this.condition(i.condition)) this.jump(a.value);
      return;
    }
    if (i.family === 'set') {
      this.write(a, this.condition(i.condition) ? 1n : 0n, 1);
      return;
    }
    if (i.family === 'cmov') {
      const value = this.read(b);
      this.write(a, this.condition(i.condition) ? value : this.read(a));
      return;
    }
    if (i.string) {
      this.string(i);
      return;
    }
    if (i.family === 'vector') {
      executeVector(this, i);
      return;
    }
    switch (i.name) {
      case 'mov':
        this.write(a, b.kind === 'imm' ? b.value & MASK[size] : this.read(b));
        break;
      case 'movzx':
        this.write(a, this.read(b));
        break;
      case 'movsx':
      case 'movsxd':
        this.write(a, BigInt.asUintN(size * 8, signed(this.read(b), b.size)));
        break;
      case 'lea':
        this.write(a, this.address(b) & MASK[size]);
        break;
      case 'xchg': {
        const x = this.read(a);
        const y = this.read(b);
        this.write(a, y);
        this.write(b, x);
        break;
      }
      case 'push':
        this.push(a.kind === 'imm' ? a.value & M64 : this.read(a), size);
        break;
      case 'pop': {
        const value = this.pop(size);
        this.write(a, value);
        break;
      }
      case 'add':
        this.write(a, this.add(this.read(a), this.read(b, size), size));
        break;
      case 'adc':
        this.write(a, this.add(this.read(a), this.read(b, size), size, BigInt(this.cf)));
        break;
      case 'sub':
        this.write(a, this.sub(this.read(a), this.read(b, size), size));
        break;
      case 'sbb':
        this.write(a, this.sub(this.read(a), this.read(b, size), size, BigInt(this.cf)));
        break;
      case 'cmp':
        this.sub(this.read(a), this.read(b, size), size);
        break;
      case 'inc': {
        const { cf } = this;
        this.write(a, this.add(this.read(a), 1n, size));
        this.cf = cf;
        break;
      }
      case 'dec': {
        const { cf } = this;
        this.write(a, this.sub(this.read(a), 1n, size));
        this.cf = cf;
        break;
      }
      case 'neg':
        this.write(a, this.sub(0n, this.read(a), size));
        break;
      case 'and':
        this.write(a, this.logic(this.read(a) & this.read(b, size), size));
        break;
      case 'or':
        this.write(a, this.logic(this.read(a) | this.read(b, size), size));
        break;
      case 'xor':
        this.write(a, this.logic(this.read(a) ^ this.read(b, size), size));
        break;
      case 'test':
        this.logic(this.read(a) & this.read(b, size), size);
        break;
      case 'not':
        this.write(a, ~this.read(a) & MASK[size]);
        break;
      case 'mul':
        this.multiply(this.read(a), size, false);
        break;
      case 'imul':
        if (!b) {
          this.multiply(this.read(a), size, true);
        } else {
          const [x, y] = c ? [b, c] : b.kind === 'imm' ? [a, b] : [a, b];
          const product = signed(this.read(x, size), size) * signed(this.read(y, size), size);
          const value = BigInt.asUintN(size * 8, product);
          this.write(a, value);
          this.cf = this.of = signed(value, size) !== product;
        }
        break;
      case 'div':
      case 'idiv':
        this.divide(this.read(a), size, i.name === 'idiv');
        break;
      case 'cbw':
        this.setReg(RAX, 2, BigInt.asUintN(16, signed(this.getReg(RAX, 1), 1)));
        break;
      case 'cwde':
        this.setReg(RAX, 4, BigInt.asUintN(32, signed(this.getReg(RAX, 2), 2)));
        break;
      case 'cdqe':
        this.setReg(RAX, 8, BigInt.asUintN(64, signed(this.getReg(RAX, 4), 4)));
        break;
      case 'cwd':
        this.setReg(RDX, 2, this.getReg(RAX, 2) & SIGN[2] ? 0xffffn : 0n);
        break;
      case 'cdq':
        this.setReg(RDX, 4, this.getReg(RAX, 4) & SIGN[4] ? 0xffffffffn : 0n);
        break;
      case 'cqo':
        this.setReg(RDX, 8, this.regs[RAX] & SIGN[8] ? M64 : 0n);
        break;
      case 'shl':
      case 'shr':
      case 'sar':
      case 'rol':
      case 'ror':
        this.shift(i.name, a, b ? this.read(b, 1) : 1n, size);
        break;
      case 'bt': {
        const index = this.read(b, b.kind === 'imm' ? 1 : size);
        const bits = BigInt(size * 8);
        if (a.kind === 'mem' && b.kind === 'reg') {
          const at = signed(index, size);
          this.cf = ((this.load((this.address(a) + (at >> 3n)) & M64, 1) >> (at & 7n)) & 1n) === 1n;
        } else {
          this.cf = ((this.read(a) >> (index % bits)) & 1n) === 1n;
        }
        break;
      }
      case 'bsf':
      case 'bsr': {
        const value = this.read(b);
        this.zf = value === 0n;
        if (value) {
          let n = 0n;
          if (i.name === 'bsf') while (!((value >> n) & 1n)) n++;
          else n = BigInt(value.toString(2).length - 1);
          this.write(a, n);
        } else if (size === 4) {
          this.write(a, this.read(a));
        }
        break;
      }
      case 'popcnt': {
        const value = this.read(b);
        let n = 0n;
        for (let v = value; v; v &= v - 1n) n++;
        this.write(a, n);
        this.cf = this.of = this.sf = this.af = this.pf = false;
        this.zf = value === 0n;
        break;
      }
      case 'bswap': {
        let value = this.read(a);
        let out = 0n;
        for (let k = 0; k < size; k++) {
          out = (out << 8n) | (value & 0xffn);
          value >>= 8n;
        }
        this.write(a, out);
        break;
      }
      case 'jmp': {
        const target = this.target(a);
        if (!functionAt(target)) this.jump(target);
        else if (this.external(target, 1) && this.status === 'pronto') this.jump(this.pop());
        break;
      }
      case 'call': {
        const target = this.target(a);
        if (functionAt(target)) {
          this.external(target);
        } else {
          this.push(this.pc);
          this.jump(target);
        }
        break;
      }
      case 'ret':
        this.jump(this.pop());
        break;
      case 'leave':
        this.regs[RSP] = this.regs[RBP];
        this.regs[RBP] = this.pop();
        break;
      case 'loop':
        this.regs[RCX] -= 1n;
        if (this.regs[RCX]) this.jump(a.value);
        break;
      case 'jrcxz':
        if (!this.regs[RCX]) this.jump(a.value);
        break;
      case 'clc':
        this.cf = false;
        break;
      case 'stc':
        this.cf = true;
        break;
      case 'cmc':
        this.cf = !this.cf;
        break;
      case 'cld':
        this.df = false;
        break;
      case 'std':
        this.df = true;
        break;
      case 'nop':
      case 'endbr64':
        break;
      case 'hlt':
        this.finish(0);
        break;
      case 'int':
        if (a.value === 3n)
          throw new Fault(
            'trap',
            it`int 3 ferma il programma: Linux invia al processo il segnale SIGTRAP. Senza un debugger il programma termina.`,
          );
        if (a.value !== 0x80n)
          throw new Fault(
            'segfault',
            it`int ${hex(a.value)} non è permesso a un programma: su Linux esiste soltanto int 0x80.`,
          );
        this.serve(OLD);
        break;
      case 'syscall':
        if (this.serve() !== null) {
          this.regs[RCX] = this.pc;
          this.regs[11] = this.flagsWord();
        }
        break;
      default:
        throw new Fault('illegal', it`Istruzione non disponibile nel simulatore: ` + i.name + '.');
    }
  }
  // Where a jump leads. A place of the table of the library stands for its function.
  target(a) {
    if (a.kind === 'imm') return a.value;
    const at = a.kind === 'mem' ? this.address(a) : 0n;
    return functionAt(at) ? at : this.read(a);
  }
  multiply(factor, size, withSign) {
    const a = this.getReg(RAX, size);
    const bits = BigInt(size * 8);
    const product = withSign ? signed(a, size) * signed(factor, size) : a * factor;
    const wide = BigInt.asUintN(size * 16, product);
    const low = wide & MASK[size];
    const high = wide >> bits;
    if (size === 1) {
      this.setReg(RAX, 2, wide);
    } else {
      this.setReg(RAX, size, low);
      this.setReg(RDX, size, high);
    }
    this.cf = this.of = withSign ? signed(low, size) !== product : high !== 0n;
  }
  divide(divisor, size, withSign) {
    const bits = BigInt(size * 8);
    if (divisor === 0n) throw new Fault('divide', it`Divisione per zero.`);
    let dividend =
      size === 1 ? this.getReg(RAX, 2) : (this.getReg(RDX, size) << bits) | this.getReg(RAX, size);
    let by = divisor;
    if (withSign) {
      dividend = BigInt.asIntN(size * 16, dividend);
      by = signed(divisor, size);
    }
    const quotient = dividend / by;
    const rest = dividend % by;
    const fits = withSign ? quotient >= -SIGN[size] && quotient < SIGN[size] : quotient <= MASK[size];
    if (!fits)
      throw new Fault(
        'divide',
        it`Il quoziente non entra nel registro. ` +
          (withSign
            ? it`Prima di idiv usa cqo (o cdq a 32 bit) per preparare rdx.`
            : it`Prima di div azzera rdx, per esempio con xor edx, edx.`),
      );
    const q = quotient & MASK[size];
    const r = rest & MASK[size];
    if (size === 1) {
      this.setReg(RAX, 2, (r << 8n) | q);
    } else {
      this.setReg(RAX, size, q);
      this.setReg(RDX, size, r);
    }
  }
  shift(name, target, places, size) {
    const bits = size * 8;
    const count = Number(places & (size === 8 ? 63n : 31n));
    const value = this.read(target);
    if (!count) {
      if (size === 4) this.write(target, value);
      return;
    }
    const n = BigInt(count);
    const top = SIGN[size];
    if (name === 'rol' || name === 'ror') {
      const turn = BigInt(count % bits);
      const out = turn
        ? (name === 'rol'
            ? (value << turn) | (value >> (BigInt(bits) - turn))
            : (value >> turn) | (value << (BigInt(bits) - turn))) & MASK[size]
        : value;
      this.write(target, out);
      this.cf = name === 'rol' ? (out & 1n) === 1n : (out & top) !== 0n;
      this.of =
        name === 'rol'
          ? ((out & top) !== 0n) !== this.cf
          : ((out & top) !== 0n) !== ((out & (top >> 1n)) !== 0n);
      return;
    }
    let out;
    if (name === 'shl') {
      out = (value << n) & MASK[size];
      this.cf = count <= bits && ((value >> BigInt(bits - count)) & 1n) === 1n;
      this.of = ((out & top) !== 0n) !== this.cf;
    } else if (name === 'shr') {
      out = value >> n;
      this.cf = ((value >> (n - 1n)) & 1n) === 1n;
      this.of = (value & top) !== 0n;
    } else {
      const s = signed(value, size);
      out = (s >> n) & MASK[size];
      this.cf = ((s >> (n - 1n)) & 1n) === 1n;
      this.of = false;
    }
    this.write(target, out);
    this.af = false;
    this.result(out, size);
  }
  string(i) {
    const { string: size } = i;
    const kind = i.name.slice(0, -1);
    const repeat = i.prefix && i.prefix !== 'lock';
    const move = r => {
      this.regs[r] = this.regs[r] + (this.df ? -BigInt(size) : BigInt(size));
    };
    while (!repeat || this.regs[RCX]) {
      if (kind === 'movs') {
        this.store(this.regs[RDI], size, this.load(this.regs[RSI], size));
        move(RSI);
        move(RDI);
      } else if (kind === 'stos') {
        this.store(this.regs[RDI], size, this.getReg(RAX, size));
        move(RDI);
      } else if (kind === 'lods') {
        this.setReg(RAX, size, this.load(this.regs[RSI], size));
        move(RSI);
      } else if (kind === 'scas') {
        this.sub(this.getReg(RAX, size), this.load(this.regs[RDI], size), size);
        move(RDI);
      } else {
        this.sub(this.load(this.regs[RSI], size), this.load(this.regs[RDI], size), size);
        move(RSI);
        move(RDI);
      }
      if (!repeat) return;
      this.regs[RCX] -= 1n;
      if ((kind === 'scas' || kind === 'cmps') && this.zf !== !i.prefix.startsWith('repn')) return;
    }
  }
}
