// The story of an instruction of x86-64: see asm/tale.mjs for the phases.
import { it } from '../../common/i18n.mjs';
import { begin } from '../asm/tale.mjs';
import { brief, hex, bytesText as shownBytes } from '../asm/values.mjs';
import { CONDITION, REGISTER_NAMES, RSP } from './isa.mjs';
import { tell } from './vector-story.mjs';

const RAX = 0;
const RCX = 1;
const RDX = 2;
const RBP = 5;
const RSI = 6;
const RDI = 7;
const signed = (value, size) => BigInt.asIntN(size * 8, value);
const OPERATORS = {
  add: '+',
  adc: '+',
  sub: '−',
  sbb: '−',
  cmp: '−',
  and: 'AND',
  or: 'OR',
  xor: 'XOR',
  test: 'AND',
  imul: '×',
  shl: '<<',
  shr: '>>',
  sar: '>>',
  rol: 'rol',
  ror: 'ror',
};
const WORDS = {
  names: REGISTER_NAMES,
  flags: { cf: 'CF', pf: 'PF', zf: 'ZF', sf: 'SF', of: 'OF' },
  pc: 'rip',
};
// The flags each condition looks at.
const TESTS = {
  e: ['zf'],
  ne: ['zf'],
  l: ['sf', 'of'],
  ge: ['sf', 'of'],
  le: ['zf', 'sf', 'of'],
  g: ['zf', 'sf', 'of'],
  b: ['cf'],
  ae: ['cf'],
  be: ['cf', 'zf'],
  a: ['cf', 'zf'],
  s: ['sf'],
  ns: ['sf'],
  o: ['of'],
  no: ['of'],
  p: ['pf'],
  np: ['pf'],
};

// The state of the registers that an instruction names or uses without naming them.
const register = (regs, o) => {
  const mask = (1n << BigInt(o.size * 8)) - 1n;
  return (o.high ? regs[o.reg] >> 8n : regs[o.reg]) & mask;
};

export function story(machine, describe = () => '') {
  const tale = begin(machine, WORDS);
  if (!tale) return [];
  const {
    i,
    regs,
    after,
    flags,
    now,
    reads,
    writes,
    service,
    outside,
    S,
    L,
    reg,
    called,
    changed,
    scene,
    fetchData,
    storeData,
    writeBack,
    compute,
  } = tale;
  const {
    name,
    size,
    ops,
    ops: [a, b, c],
  } = i;
  const mem = ops.find(o => o.kind === 'mem');
  const valueOf = (o, n = o.size || size) =>
    o.kind === 'reg'
      ? register(regs, o)
      : o.kind === 'imm'
        ? o.value & ((1n << BigInt(n * 8)) - 1n)
        : (reads[0]?.value ?? 0n);
  const addressOf = o =>
    (o.disp + (o.base >= 0 ? regs[o.base] : 0n) + (o.index >= 0 ? regs[o.index] * o.scale : 0n)) &
    0xffffffffffffffffn;

  tale.fetch();

  // Decode: the registers that will be read, with the value they hold now.
  const reading = new Map();
  const need = (r, n = 8, shown = called(r)) => {
    if (r >= 0 && !reading.has(r))
      reading.set(r, { shown, value: n === 8 ? regs[r] : regs[r] & ((1n << BigInt(n * 8)) - 1n), n });
  };
  const operand = o => {
    if (o?.vector) {
      reading.set(o.reg, {
        shown: o.name,
        value: regs[o.reg],
        n: 8,
        text: tale.worth(o.reg, tale.before ?? machine),
      });
    } else if (o?.kind === 'reg') {
      need(o.reg, o.high ? 8 : o.size, o.high ? called(o.reg) : o.name);
    } else if (o?.kind === 'mem') {
      need(o.base);
      need(o.index);
    }
  };
  const COPIES = ['mov', 'movzx', 'movsx', 'movsxd', 'lea', 'pop', 'bsf', 'bsr', 'popcnt'];
  const target =
    COPIES.includes(name) ||
    i.known?.copies ||
    i.known?.bits ||
    i.known?.from ||
    i.known?.to ||
    i.known?.does === 'sqrt' ||
    i.family === 'set' ||
    (c && name === 'imul');
  ops.forEach((o, k) => {
    if (o.kind === 'mem' || k || !target) operand(o);
  });
  if (['push', 'pop', 'call', 'ret'].includes(name)) need(RSP);
  if (name === 'leave') need(RBP);
  if (['mul', 'div', 'idiv'].includes(name) || (name === 'imul' && !b))
    need(RAX, size, { 1: 'al', 2: 'ax', 4: 'eax', 8: 'rax' }[size]);
  if (['div', 'idiv'].includes(name) && size > 1) need(RDX, size, { 2: 'dx', 4: 'edx', 8: 'rdx' }[size]);
  if (name === 'loop' || name === 'jrcxz') need(RCX);
  if (['cbw', 'cwde', 'cdqe', 'cwd', 'cdq', 'cqo'].includes(name)) need(RAX);
  if (service) {
    const { call } = service.way;
    const n = ['read', 'write'].includes(service.kind) ? 4 : 2;
    call.slice(0, n).forEach(r => need(r, service.way.width ?? 8, service.way.names[call.indexOf(r)]));
  }
  if (outside) reading.delete(RSP);
  if (i.string) {
    const kind = name.slice(0, -1);
    if (kind !== 'stos' && kind !== 'scas') need(RSI);
    if (kind !== 'lods') need(RDI);
    if (kind === 'stos' || kind === 'scas')
      need(RAX, i.string, { 1: 'al', 2: 'ax', 4: 'eax', 8: 'rax' }[i.string]);
    if (i.prefix) need(RCX);
  }
  tale.decode(reading, describe(name, ops.length > 0));

  // Execute: first the address, when the instruction computes one.
  const where = mem && addressOf(mem);
  const calculated = mem && (mem.base >= 0 || mem.index >= 0);
  if (calculated) {
    const parts = [];
    if (mem.base >= 0) parts.push(S(regs[mem.base]));
    if (mem.index >= 0) parts.push(S(regs[mem.index]) + (mem.scale > 1n ? ` · ${mem.scale}` : ''));
    const shift = signed(mem.disp, 8);
    let formula = parts.join(' + ');
    if (shift) formula += shift < 0n ? ` − ${-shift}` : ` + ${S(mem.disp)}`;
    if (parts.length > 1 || shift || mem.scale > 1n) {
      scene(
        'Execute',
        name === 'lea'
          ? it`Calcola ${formula} = ${L(where)}. La memoria non viene letta.`
          : it`Calcola l’indirizzo fra parentesi: ${formula} = ${L(where)}.`,
        {
          moves: [mem.base, mem.index]
            .filter(r => r >= 0)
            .map((r, k) => ({
              from: reg(r),
              to: k ? 'alu.b' : 'alu.a',
              tag: S(regs[r]),
              kind: 'address',
              at: [0, 0.6],
            })),
          lit: ['alu'],
          alu: `${formula} = ${S(where)}`,
        },
      );
    }
  }

  if (tale.failed)
    return tale.failure(
      machine.fault.kind === 'divide'
        ? 'alu'
        : machine.fault.kind === 'segfault' &&
            (mem || ['push', 'pop', 'call', 'ret', 'leave'].includes(name) || i.string)
          ? 'ram'
          : 'controllo',
    );

  const source = o => (o.kind === 'reg' ? reg(o.reg) : o.kind === 'imm' ? 'controllo' : 'porta');
  const input = (o, n = size) => ({ from: source(o), tag: S(valueOf(o, n), n) });
  const condition = alias => {
    const { test, text } = CONDITION.get(alias);
    return tale.condition(text, TESTS[test], machine.condition(test));
  };
  const destination = (o, from, value) => {
    if (o.kind === 'reg') writeBack([{ r: o.reg, from, tag: value }]);
    else storeData(writes.at(-1), from);
  };
  const loaded = () => {
    if (mem && reads.length && name !== 'lea') fetchData(reads[0]);
  };

  if (outside) {
    tale.external(name);
  } else if (i.family === 'vector') {
    tell(tale, machine, i);
  } else if (name === 'mov') {
    loaded();
    if (a.kind === 'mem') storeData(writes[0], source(b));
    else writeBack([{ r: a.reg, from: source(b), tag: S(valueOf(b, size), size) }]);
  } else if (['movzx', 'movsx', 'movsxd'].includes(name)) {
    loaded();
    const value = register(after, a);
    compute(
      `${S(valueOf(b), b.size)} → ${S(value, a.size)}`,
      [input(b, b.size)],
      it`Il valore passa da ${b.size * 8} a ${a.size * 8} bit e ${name === 'movzx' ? it`i bit aggiunti valgono 0` : it`i bit aggiunti ripetono il segno`}: ${S(value, a.size)}.`,
      { withFlags: false },
    );
    writeBack([{ r: a.reg, from: 'alu.r' }]);
  } else if (name === 'lea') {
    writeBack([{ r: a.reg, from: calculated ? 'alu.r' : 'controllo' }]);
  } else if (name === 'xchg') {
    loaded();
    const registers = ops.filter(o => o.kind === 'reg');
    if (mem) {
      storeData(writes.at(-1), reg(registers[0].reg));
      writeBack([{ r: registers[0].reg, from: 'porta' }]);
    } else {
      writeBack([
        { r: a.reg, from: reg(b.reg) },
        { r: b.reg, from: reg(a.reg) },
      ]);
    }
  } else if (name === 'push' || name === 'call') {
    if (mem && reads.length) loaded();
    const top = after[RSP];
    const by = regs[RSP] - top;
    compute(
      `rsp − ${by} = ${brief(top)}`,
      [{ from: reg(RSP), tag: hex(regs[RSP]) }],
      it`Lo stack cresce verso indirizzi più bassi: rsp − ${by} = ${hex(top)}.`,
      { withFlags: false },
    );
    storeData(
      writes.at(-1),
      name === 'call' ? 'controllo' : source(a),
      name === 'call'
        ? it`Scrive in cima allo stack l’indirizzo di ritorno ${L(writes.at(-1).value)}: ret lo userà per tornare qui.`
        : '',
    );
    writeBack([{ r: RSP, from: 'alu.r' }]);
  } else if (name === 'pop' || name === 'ret') {
    fetchData(
      reads[0],
      name === 'ret' ? it`Legge in cima allo stack l’indirizzo di ritorno: ${L(reads[0].value)}.` : '',
    );
    const top = regs[RSP] + BigInt(reads[0].size);
    compute(
      `rsp + ${reads[0].size} = ${brief(top)}`,
      [{ from: reg(RSP), tag: hex(regs[RSP]) }],
      it`Il valore letto esce dallo stack: rsp + ${reads[0].size} = ${hex(top)}. I byte restano nella RAM, sotto la cima.`,
      { withFlags: false },
    );
    if (name === 'pop' && a.kind === 'mem') {
      storeData(writes.at(-1), 'porta');
      writeBack([{ r: RSP, from: 'alu.r' }]);
    } else {
      writeBack([
        ...(name === 'pop' && a.reg !== RSP
          ? [{ r: a.reg, from: 'porta', tag: S(reads[0].value, a.size) }]
          : []),
        { r: RSP, from: name === 'pop' && a.reg === RSP ? 'porta' : 'alu.r' },
      ]);
    }
  } else if (name === 'leave') {
    fetchData(
      reads[0],
      it`Legge dallo stack, all’indirizzo contenuto in rbp, il valore precedente di rbp: ${L(reads[0].value)}.`,
    );
    writeBack([
      { r: RBP, from: 'porta' },
      { r: RSP, from: reg(RBP) },
    ]);
  } else if (OPERATORS[name] && b) {
    loaded();
    const shifts = ['shl', 'shr', 'sar', 'rol', 'ror'].includes(name);
    const [x, y] = c ? [b, c] : [a, b];
    const n = shifts ? 1 : size;
    const left = valueOf(x, size);
    const right = valueOf(y, n);
    const operator = OPERATORS[name];
    const borrow = name === 'adc' || name === 'sbb' ? ` ${operator} CF (${Number(flags.cf)})` : '';
    const result =
      name === 'cmp'
        ? (left - right) & ((1n << BigInt(size * 8)) - 1n)
        : name === 'test'
          ? left & right
          : a.kind === 'reg'
            ? register(after, a)
            : writes.at(-1).value;
    const formula = `${S(left, size)} ${operator} ${S(right, n)}${borrow} = ${S(result, size)}`;
    compute(
      formula,
      [input(x, size), { from: source(y), tag: S(right, n) }],
      `${name === 'cmp' || name === 'test' ? it`La ALU calcola` : it`La ALU esegue`} ${formula}.${name === 'cmp' || name === 'test' ? it` Il risultato non viene conservato: servono i flag.` : ''}`,
    );
    if (name !== 'cmp' && name !== 'test') destination(a, 'alu.r', S(result, size));
  } else if (
    [
      'shl',
      'shr',
      'sar',
      'rol',
      'ror',
      'inc',
      'dec',
      'neg',
      'not',
      'bswap',
      'popcnt',
      'bsf',
      'bsr',
      'bt',
    ].includes(name)
  ) {
    loaded();
    const from = ['popcnt', 'bsf', 'bsr'].includes(name) ? b : a;
    const x = S(valueOf(from, size), size);
    const result = name === 'bt' ? 0n : a.kind === 'reg' ? register(after, a) : writes.at(-1).value;
    const r = S(result, size);
    const formula =
      {
        inc: `${x} + 1 = ${r}`,
        dec: `${x} − 1 = ${r}`,
        neg: `0 − ${x} = ${r}`,
        not: `NOT ${x} = ${r}`,
        bswap: it`byte invertiti: ${r}`,
        popcnt: it`bit a 1 in ${x}: ${r}`,
        bsf: it`primo bit a 1 di ${x}: ${r}`,
        bsr: it`ultimo bit a 1 di ${x}: ${r}`,
        bt: name === 'bt' ? it`bit ${S(valueOf(b, 1), 1)} di ${x} = ${Number(now.cf)}` : '',
      }[name] ?? `${x} ${OPERATORS[name]} 1 = ${r}`;
    compute(formula, [input(from, size)], it`La ALU esegue ${formula}.`, {
      withFlags: !['not', 'bswap'].includes(name),
    });
    if (name !== 'bt') destination(a, 'alu.r', r);
  } else if (name === 'mul' || name === 'imul') {
    loaded();
    const high = size > 1 && register(after, { reg: RDX, size });
    const low = register(after, { reg: RAX, size: size === 1 ? 2 : size });
    const sign = name === 'imul';
    const product = sign
      ? signed(register(regs, { reg: RAX, size }), size) * signed(valueOf(a, size), size)
      : register(regs, { reg: RAX, size }) * valueOf(a, size);
    const formula = `${S(register(regs, { reg: RAX, size }), size)} × ${S(valueOf(a, size), size)} = ${product.toString().length < 14 ? product.toString().replace('-', '−') : hex(product)}`;
    compute(
      formula,
      [{ from: reg(RAX), tag: S(register(regs, { reg: RAX, size }), size) }, input(a, size)],
      it`La ALU esegue ${formula}.`,
    );
    writeBack([
      { r: RAX, from: 'alu.r', tag: S(low, size === 1 ? 2 : size) },
      ...(size > 1 ? [{ r: RDX, from: 'alu.r', tag: S(high, size) }] : []),
    ]);
  } else if (name === 'div' || name === 'idiv') {
    loaded();
    const sign = name === 'idiv';
    const bits = BigInt(size * 8);
    let dividend =
      size === 1
        ? register(regs, { reg: RAX, size: 2 })
        : (register(regs, { reg: RDX, size }) << bits) | register(regs, { reg: RAX, size });
    if (sign) dividend = BigInt.asIntN(size * 16, dividend);
    const by = sign ? signed(valueOf(a, size), size) : valueOf(a, size);
    const text = v => {
      const t = v.toString();
      return t.length < 14 ? t.replace('-', '−') : hex(v);
    };
    compute(
      it`${text(dividend)} ÷ ${text(by)} = ${text(dividend / by)}, resto ${text(dividend % by)}`,
      [{ from: reg(RAX), tag: text(dividend) }, input(a, size)],
      it`${size > 1 ? it`rdx e rax insieme contengono il dividendo. ` : ''}La ALU divide ${text(dividend)} per ${text(by)}: quoziente ${text(dividend / by)}, resto ${text(dividend % by)}.`,
      { withFlags: false },
    );
    writeBack([
      { r: RAX, from: 'alu.r', tag: text(dividend / by) },
      ...(size > 1 ? [{ r: RDX, from: 'alu.r', tag: text(dividend % by) }] : []),
    ]);
  } else if (['cbw', 'cwde', 'cdqe', 'cwd', 'cdq', 'cqo'].includes(name)) {
    const into = (name.startsWith('cw') && name !== 'cwde') || name === 'cdq' || name === 'cqo' ? RDX : RAX;
    compute(
      it`bit del segno ripetuto`,
      [{ from: reg(RAX), tag: S(regs[RAX]) }],
      it`Ripete il bit del segno per occupare lo spazio più grande.`,
      { withFlags: false },
    );
    writeBack([{ r: into, from: 'alu.r' }]);
  } else if (i.family === 'set') {
    const holds = condition(name.slice(3));
    destination(a, 'controllo', holds ? '1' : '0');
  } else if (i.family === 'cmov') {
    loaded();
    const holds = condition(name.slice(4));
    writeBack([{ r: a.reg, from: holds ? source(b) : null }]);
  } else if (i.family === 'j') {
    condition(name.slice(1));
  } else if (name === 'loop') {
    compute(
      `${S(regs[RCX])} − 1 = ${S(after[RCX])}`,
      [{ from: reg(RCX), tag: S(regs[RCX]) }],
      it`rcx conta i giri che mancano: ${S(regs[RCX])} − 1 = ${S(after[RCX])}.${after[RCX] ? it` Non è zero: il ciclo continua.` : it` È zero: il ciclo termina.`}`,
      { withFlags: false },
    );
    writeBack([{ r: RCX, from: 'alu.r' }]);
  } else if (name === 'jrcxz') {
    scene(
      'Execute',
      it`Il controllo guarda rcx: ${regs[RCX] ? it`non è zero, il salto non avviene.` : it`è zero, il salto avviene.`}`,
      {
        moves: [{ from: reg(RCX), to: 'controllo', tag: S(regs[RCX]), kind: 'value', at: [0, 0.7] }],
        lit: [reg(RCX)],
      },
    );
  } else if (name === 'jmp') {
    loaded();
  } else if (i.string) {
    const count = Math.max(reads.length, writes.length);
    const many = i.prefix && regs[RCX] - after[RCX];
    if (i.prefix && !count) {
      scene('Execute', it`rcx vale 0: non c’è nulla da ripetere.`, { lit: [reg(RCX)] });
    } else {
      if (reads.length)
        fetchData(
          reads[0],
          many
            ? it`Con ${i.prefix} l’operazione si ripete ${many} ${many === 1n ? it`volta` : it`volte`}, una per elemento. La prima lettura è all’indirizzo ${L(reads[0].address)}.`
            : '',
        );
      if (writes.length)
        storeData(
          writes[0],
          reads.length ? 'porta' : reg(RAX),
          many > 1n
            ? it`Scrive ${many} elementi da ${shownBytes(writes[0].size)}, a partire da ${L(writes[0].address)}.`
            : '',
        );
      if (['scas', 'cmps'].includes(name.slice(0, -1)))
        compute(
          it`confronto`,
          [{ from: 'porta', tag: S(reads[0].value, reads[0].size) }],
          it`La ALU confronta i valori e conserva soltanto i flag.`,
        );
    }
    const moved = [RSI, RDI, RCX, RAX].filter(r => regs[r] !== after[r]);
    if (moved.length) writeBack(moved.map(r => ({ r, from: r === RAX ? 'porta' : 'alu.r' })));
  } else if (service) {
    if (tale.system({ number: service.way.names[0], reading, code: service.way.call[1] }))
      writeBack([
        { r: RAX, from: 'controllo' },
        ...(name === 'syscall'
          ? [
              { r: RCX, from: 'controllo' },
              { r: 11, from: 'controllo' },
            ]
          : []),
      ]);
  } else if (name === 'nop' || name === 'endbr64') {
    scene('Execute', it`Nessuna unità lavora: l’istruzione occupa soltanto tempo.`);
  } else if (changed.length || ['clc', 'stc', 'cmc', 'cld', 'std'].includes(name)) {
    scene('Execute', it`Il controllo modifica il flag.` + (changed.length ? tale.flagText() : ''), {
      lit: tale.lights(),
      done: ['flags'],
    });
  }

  return tale.end({
    may: i.family === 'j' || name === 'jrcxz' || name === 'loop',
    jumps: i.family === 'j' || ['jmp', 'call', 'ret', 'loop', 'jrcxz'].includes(name),
  });
}
