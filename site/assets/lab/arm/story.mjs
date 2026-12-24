// The story of an instruction of AArch64: see asm/tale.mjs for the phases.
import { both, it } from '../../common/i18n.mjs';
import { begin } from '../asm/tale.mjs';
import { brief, hex, real } from '../asm/values.mjs';
import { CONDITION, LR, REGISTER_NAMES, SP } from './isa.mjs';
import { tell } from './vector-story.mjs';

const signed = (value, size) => BigInt.asIntN(size * 8, value);
const WORDS = { names: REGISTER_NAMES, flags: { n: 'N', z: 'Z', c: 'C', v: 'V' }, pc: 'pc' };
const SUMS = {
  add: '+',
  adds: '+',
  cmn: '+',
  adc: '+',
  adcs: '+',
  sub: '−',
  subs: '−',
  cmp: '−',
  sbc: '−',
  sbcs: '−',
};
const BITS = {
  and: 'AND',
  ands: 'AND',
  tst: 'AND',
  orr: 'OR',
  eor: 'XOR',
  bic: 'AND NOT',
  bics: 'AND NOT',
  orn: 'OR NOT',
  eon: 'XOR NOT',
};
const OPERATORS = {
  ...SUMS,
  ...BITS,
  mul: '×',
  mneg: '×',
  smnegl: '×',
  umnegl: '×',
  smull: '×',
  umull: '×',
  smulh: '×',
  umulh: '×',
  lsl: '<<',
  lsr: '>>',
  asr: '>>',
  ror: 'ror',
};
const WITH_FLAGS = new Set([
  'adds',
  'subs',
  'adcs',
  'sbcs',
  'negs',
  'ands',
  'bics',
  'cmp',
  'cmn',
  'tst',
  'ccmp',
  'ccmn',
]);
const READS_FIRST = new Set([
  'str',
  'strb',
  'strh',
  'stp',
  'cmp',
  'cmn',
  'tst',
  'ccmp',
  'ccmn',
  'cbz',
  'cbnz',
  'tbz',
  'tbnz',
  'br',
  'blr',
  'ret',
  'movk',
  'bfi',
  'bfxil',
]);
const EXTENDED = { b: it`un byte`, h: it`due byte`, w: it`quattro byte`, x: it`otto byte` };

export function story(machine, describe = () => '') {
  const tale = begin(machine, WORDS);
  if (!tale) return [];
  const {
    i,
    regs,
    after,
    flags,
    reads,
    writes,
    service,
    outside,
    S,
    L,
    reg,
    called,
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
    ops: [a, b, c, d],
  } = i;
  const mask = n => (1n << BigInt(n * 8)) - 1n;
  const valueOf = (o, n = o.size || size) =>
    o.kind === 'reg' ? (o.zero ? 0n : regs[o.reg] & mask(n)) : o.value & mask(n);
  const result = o => after[o.reg] & mask(o.size);
  const mem = ops.find(o => o.kind === 'mem');
  const more = ops.find(o => o.kind === 'shift');
  const literal = ops.find(o => o.kind === 'literal');
  const withFlags = WITH_FLAGS.has(name);
  const stores = /^st/.test(name);
  const pair = /^(?:ldp|stp)$/.test(name);
  const source = o => (o.kind === 'reg' && !o.zero ? reg(o.reg) : 'controllo');
  const input = (o, n = o.size || size) => ({ from: source(o), tag: S(valueOf(o, n), n) });

  tale.fetch();

  // Decode: the registers that will be read, with the value they hold now.
  const reading = new Map();
  const need = (r, n = 8, shown = called(r)) => {
    if (!reading.has(r)) reading.set(r, { shown, value: regs[r] & mask(n), n });
  };
  ops.forEach((o, k) => {
    if (o.vector) {
      if ((k && !(k === 1 && name === 'ldp')) || /^(?:fcmpe?|str|stp)$/.test(name))
        reading.set(o.reg, {
          shown: o.name,
          value: regs[o.reg],
          n: 8,
          text: real(regs[o.reg] & mask(Math.min(8, o.size)), o.size === 4 ? 4 : 8),
        });
    } else if (
      o.kind === 'reg' &&
      !o.zero &&
      ((k && !(k === 1 && name === 'ldp')) || READS_FIRST.has(name))
    ) {
      need(o.reg, o.size, o.name);
    }
    if (o.kind === 'mem') {
      need(o.base.reg);
      if (o.index && !o.index.zero) need(o.index.reg, o.index.size, o.index.name);
    }
  });
  if (name === 'ret' && !a) need(LR);
  if (name === 'svc') {
    need(8);
    need(0);
    if (['read', 'write'].includes(service?.kind)) {
      need(1);
      need(2);
    } else if (service?.name === 'openat') {
      need(1);
    }
  }
  tale.decode(reading, describe(name));

  // Execute: first the address, when the instruction computes one.
  let where = 0n;
  let moved = 0n;
  if (mem) {
    const base = regs[mem.base.reg];
    const { index, extend } = mem;
    const amount = extend?.amount ?? 0n;
    const wide =
      index &&
      (index.zero
        ? 0n
        : /^sxt/.test(extend?.name ?? '')
          ? signed(regs[index.reg], index.size)
          : regs[index.reg] & mask(index.size));
    where = BigInt.asUintN(
      64,
      mem.mode === 'post' ? base : index ? base + (wide << amount) : base + mem.disp,
    );
    moved = BigInt.asUintN(64, base + mem.disp);
    if (index || (mem.disp && mem.mode !== 'post')) {
      const formula = index
        ? `${S(base)} + ${S(BigInt.asUintN(64, wide))}${amount ? ` · ${1n << amount}` : ''}`
        : `${S(base)} ${mem.disp < 0n ? '−' : '+'} ${mem.disp < 0n ? -mem.disp : mem.disp}`;
      scene('Execute', it`Calcola l’indirizzo fra parentesi: ${formula} = ${L(where)}.`, {
        moves: [
          { from: reg(mem.base.reg), to: 'alu.a', tag: S(base), kind: 'address', at: [0, 0.6] },
          ...(index
            ? [
                {
                  from: source(index),
                  to: 'alu.b',
                  tag: S(wide & mask(index.size), index.size),
                  kind: 'address',
                  at: [0, 0.6],
                },
              ]
            : []),
        ],
        lit: ['alu'],
        alu: `${formula} = ${S(where)}`,
      });
    }
  }
  if (tale.failed)
    return tale.failure(
      ['segfault', 'align'].includes(machine.fault.kind) && (mem || literal) ? 'ram' : 'controllo',
    );

  // The result goes in the first register, unless it is the one that is always zero.
  const keep = (o, from, tag) => {
    if (o.zero)
      scene(
        'Write back',
        it`La destinazione è ${o.name}, il registro che vale sempre zero: il risultato va perduto.`,
      );
    else writeBack([{ r: o.reg, from, tag: tag ?? S(result(o), o.size) }]);
  };
  // The last operand, with the shift or the extension that comes before the ALU.
  const second = o => {
    const value = S(valueOf(o), o.size || size);
    return !more || (o.kind === 'imm' && !more.amount)
      ? value
      : /xt/.test(more.name)
        ? `${value} (${more.name}${more.amount ? ' ' + more.amount : ''})`
        : `(${value} ${OPERATORS[more.name]} ${more.amount})`;
  };
  const before = o =>
    !more || o.kind === 'imm'
      ? ''
      : /xt/.test(more.name)
        ? it` Prima ${o.name} viene esteso da ${EXTENDED[more.name[3]]} a ${size * 8} bit${more.amount ? it` e spostato a sinistra di ${more.amount}` : ''}.`
        : more.amount
          ? it` Prima ${o.name} viene spostato di ${more.amount === 1n ? it`un posto` : more.amount + it` posti`}, nella stessa istruzione.`
          : '';
  const run = (formula, inputs, text = '') =>
    compute(
      formula,
      inputs,
      `${withFlags && /^(?:cmp|cmn|tst)$/.test(name) ? it`La ALU calcola` : it`La ALU esegue`} ${formula}.${text}`,
      { withFlags },
    );

  if (outside) {
    tale.external(name);
  } else if (i.family === 'vector') {
    tell(tale, machine, i, o => CONDITION.get(o.shown));
  } else if (literal?.near) {
    fetchData(
      reads[0],
      it`L’istruzione contiene la distanza fra il pc e l’etichetta ${literal.name}. La RAM riceve l’indirizzo ${hex(reads[0].address)} e risponde con ${L(reads[0].value, reads[0].size)}.`,
    );
    keep(a, 'porta');
  } else if (literal) {
    fetchData(
      reads[0],
      it`La costante è troppo grande per stare nell’istruzione: l’assemblatore l’ha messa dopo le istruzioni. La RAM riceve l’indirizzo ${hex(reads[0].address)} e risponde con ${L(reads[0].value, reads[0].size)}.`,
    );
    keep(a, 'porta');
  } else if (mem) {
    const base = mem.base.reg;
    const changes = mem.mode === 'offset' ? [] : [{ r: base, from: 'alu.r' }];
    const after16 = both(`${a.name} e ${b?.name}`, `${a.name} and ${b?.name}`);
    if (stores) {
      if (pair)
        storeData(
          writes[0],
          source(a),
          it`Scrive ${after16}, cioè ${L(writes[0].value, size)} e ${L(writes[1].value, size)}, nella RAM a partire dall’indirizzo ${L(where)}: ${2 * size} byte.`,
        );
      else storeData(writes[0], source(a));
    } else if (pair) {
      fetchData(
        reads[0],
        it`La RAM riceve l’indirizzo ${L(where)} e risponde con ${2 * size} byte: ${L(reads[0].value, size)} per ${a.name} e ${L(reads[1].value, size)} per ${b.name}.`,
      );
    } else {
      fetchData(reads[0]);
    }
    if (mem.mode === 'post')
      compute(
        `${called(base)} ${mem.disp < 0n ? '−' : '+'} ${mem.disp < 0n ? -mem.disp : mem.disp} = ${brief(moved)}`,
        [{ from: reg(base), tag: S(regs[base]) }],
        it`Dopo l’accesso l’indirizzo in ${called(base)} avanza di ${mem.disp}: diventa ${L(moved)}.${base === SP ? it` I byte restano nella RAM, sotto la cima dello stack.` : ''}`,
        { withFlags: false },
      );
    const loaded = stores
      ? []
      : (pair ? [a, b] : [a])
          .filter(o => !o.zero)
          .map(o => ({ r: o.reg, from: 'porta', tag: S(result(o), o.size) }));
    if (!stores && !loaded.length)
      scene(
        'Write back',
        it`La destinazione è il registro che vale sempre zero: il valore letto va perduto.`,
      );
    if (loaded.length || changes.length)
      writeBack([...loaded, ...changes.filter(({ r }) => !loaded.some(item => item.r === r))]);
  } else if (name === 'mov') {
    keep(a, source(b));
  } else if (name === 'movz' || name === 'movn') {
    keep(a, 'controllo');
  } else if (name === 'movk') {
    compute(
      it`bit ${more?.amount ?? 0n}–${(more?.amount ?? 0n) + 15n} ← ${b.value}`,
      [input(a), { from: 'controllo', tag: String(b.value) }],
      it`Il numero ${b.value} prende il posto dei bit da ${more?.amount ?? 0n} a ${(more?.amount ?? 0n) + 15n}; gli altri restano.`,
      { withFlags: false },
    );
    keep(a, 'alu.r');
  } else if (name === 'adr' || name === 'adrp') {
    compute(
      `pc ${b.value < i.address ? '−' : '+'} ${b.value < i.address ? i.address - b.value : b.value - i.address} = ${S(after[a.reg])}`,
      [{ from: 'controllo', tag: 'pc' }],
      it`L’istruzione contiene la distanza fra sé stessa e l’etichetta. Sommata al pc dà ${L(after[a.reg])}.`,
      { withFlags: false },
    );
    keep(a, 'alu.r');
  } else if (SUMS[name] || BITS[name]) {
    const only = ['cmp', 'cmn', 'tst'].includes(name);
    const [x, y] = only ? [a, b] : [b, c];
    const n = y.kind === 'reg' ? y.size : size;
    const carry = /^(?:adc|sbc)/.test(name)
      ? name.startsWith('adc')
        ? ` + C (${Number(flags.c)})`
        : ` − ${Number(!flags.c)}`
      : '';
    const left = valueOf(x);
    const value =
      only && !more
        ? (name === 'cmp'
            ? left - valueOf(y, size)
            : name === 'cmn'
              ? left + valueOf(y, size)
              : left & valueOf(y, size)) & mask(size)
        : only || a.zero
          ? null
          : result(a);
    const formula = `${S(left, size)} ${OPERATORS[name]} ${second(y)}${carry}${value === null ? '' : ` = ${S(value, size)}`}`;
    run(
      formula,
      [input(x), { from: source(y), tag: S(valueOf(y), n) }],
      before(y) + (only ? it` Il risultato non viene conservato: servono i flag.` : ''),
    );
    if (!only) keep(a, 'alu.r');
  } else if (name === 'mvn' || name === 'neg' || name === 'negs') {
    run(
      `${name === 'mvn' ? 'NOT ' : '0 − '}${second(b)}${a.zero ? '' : ' = ' + S(result(a), size)}`,
      [input(b)],
      before(b),
    );
    keep(a, 'alu.r');
  } else if (OPERATORS[name]) {
    const n = c.kind === 'imm' ? 8 : c.size;
    const amount = c.kind === 'imm' ? c.value : valueOf(c) % BigInt(size * 8);
    const shift = ['lsl', 'lsr', 'asr', 'ror'].includes(name);
    const [x, y] = /^u/.test(name)
      ? [String(valueOf(b)), String(valueOf(c))].map((t, k) =>
          t.length < 14 ? t : S(valueOf(k ? c : b), k ? c.size : b.size),
        )
      : [S(valueOf(b), b.size), S(shift ? amount : valueOf(c), shift ? 8 : n)];
    run(
      /mnegl?$/.test(name)
        ? `−(${x} × ${y})${a.zero ? '' : ' = ' + S(result(a), size)}`
        : `${x} ${OPERATORS[name]} ${y}${a.zero ? '' : ` ${/h$/.test(name) ? '→' : '='} ${S(result(a), a.size)}`}`,
      [input(b), { from: source(c), tag: y }],
      /h$/.test(name)
        ? it` Il prodotto occupa 128 bit: qui si conservano i 64 più alti.`
        : shift && c.kind === 'reg' && valueOf(c) !== amount
          ? it` Conta soltanto il resto della divisione per ${size * 8}: ${amount}.`
          : '',
    );
    keep(a, 'alu.r');
  } else if (/^[su]?m(?:add|sub)l?$/.test(name)) {
    const n = o => S(valueOf(o), o.size);
    run(
      `${n(d)} ${name.includes('add') ? '+' : '−'} ${n(b)} × ${n(c)}${a.zero ? '' : ' = ' + S(result(a), size)}`,
      [input(b), input(c)],
      it` Moltiplicazione e somma avvengono in una sola istruzione.`,
    );
    keep(a, 'alu.r');
  } else if (name === 'sdiv' || name === 'udiv') {
    const text = o =>
      name === 'sdiv' ? S(valueOf(o), size) : valueOf(o) < 10n ** 12n ? String(valueOf(o)) : hex(valueOf(o));
    const by = valueOf(c);
    run(
      `${text(b)} ÷ ${text(c)}${a.zero ? '' : ' = ' + S(result(a), size)}`,
      [input(b), input(c)],
      by
        ? it` Il resto non viene calcolato: si ottiene con msub.`
        : it` Dividere per zero su ARM non produce un errore: il risultato è 0.`,
    );
    keep(a, 'alu.r');
  } else if (/^(?:ubfx|sbfx|ubfiz|sbfiz|bfi|bfxil|extr)$/.test(name)) {
    const at = name === 'extr' ? d.value : c.value;
    const wide = name === 'extr' ? 0n : d.value;
    const x = S(valueOf(b), size);
    const r = a.zero ? '' : ' = ' + S(result(a), size);
    const [formula, text] = {
      ubfx: [
        it`bit ${at}–${at + wide - 1n} di ${x}${r}`,
        it`I bit scelti scendono in fondo al registro, gli altri diventano zero.`,
      ],
      sbfx: [
        it`bit ${at}–${at + wide - 1n} di ${x}${r}`,
        it`I bit scelti scendono in fondo al registro e il loro segno riempie gli altri.`,
      ],
      ubfiz: [
        it`${wide} bit di ${x} << ${at}${r}`,
        it`I bit bassi salgono alla posizione indicata, con zeri intorno.`,
      ],
      sbfiz: [
        it`${wide} bit di ${x} << ${at}${r}`,
        it`I bit bassi salgono alla posizione indicata e il loro segno riempie quelli più alti.`,
      ],
      bfi: [
        it`bit ${at}–${at + wide - 1n} ← ${x}`,
        it`I ${wide} bit bassi di ${b.name} prendono il posto dei bit da ${at} a ${at + wide - 1n} di ${a.name}; gli altri restano.`,
      ],
      bfxil: [
        it`bit 0–${wide - 1n} ← bit ${at}–${at + wide - 1n} di ${x}`,
        it`I bit scelti di ${b.name} prendono il posto di quelli bassi di ${a.name}; gli altri restano.`,
      ],
      extr: [
        `(${x} : ${S(valueOf(c), size)}) >> ${at}${r}`,
        it`I due registri, affiancati, vengono spostati a destra e se ne conserva la metà bassa.`,
      ],
    }[name];
    compute(
      formula,
      [input(b), ...(name === 'extr' ? [input(c)] : name.startsWith('bf') ? [input(a)] : [])],
      text,
      { withFlags: false },
    );
    keep(a, 'alu.r');
  } else if (/^[su]xt/.test(name)) {
    compute(
      `${S(valueOf(b, { b: 1, h: 2, w: 4 }[name[3]]), { b: 1, h: 2, w: 4 }[name[3]])} → ${a.zero ? 'xzr' : S(result(a), a.size)}`,
      [input(b)],
      it`Conserva ${EXTENDED[name[3]]} e ${name[0] === 's' ? it`ripete il segno nei bit aggiunti` : it`azzera i bit aggiunti`}.`,
      { withFlags: false },
    );
    keep(a, 'alu.r');
  } else if (/^(?:clz|cls|rbit|rev|rev16|rev32)$/.test(name)) {
    const x = S(valueOf(b), size);
    const r = a.zero ? '' : S(result(a), size);
    compute(
      {
        clz: it`zeri in testa a ${x}: ${r}`,
        cls: it`ripetizioni del segno in ${x}: ${r}`,
        rbit: it`bit in ordine inverso: ${r}`,
      }[name] ?? it`byte in ordine inverso: ${r}`,
      [input(b)],
      describe(name),
      { withFlags: false },
    );
    keep(a, 'alu.r');
  } else if (ops.some(o => o.kind === 'cond')) {
    const { name: test } = ops.find(o => o.kind === 'cond');
    const { text, looked } = CONDITION.get(test);
    const holds = machine.constructor.holds(flags, test);
    if (name === 'ccmp' || name === 'ccmn') {
      tale.condition(
        text,
        looked,
        holds,
        holds
          ? it` Il confronto avviene.`
          : it` Il confronto non avviene e i flag ricevono il numero ${c.value}.`,
      );
      if (holds)
        compute(
          `${S(valueOf(a), size)} ${name === 'ccmp' ? '−' : '+'} ${S(valueOf(b, size), size)}`,
          [input(a), input(b)],
          it`La ALU confronta i due valori e conserva soltanto i flag.`,
        );
      else
        scene('Execute', it`Il controllo scrive i flag.` + tale.flagText(), {
          lit: tale.lights(),
          done: ['flags'],
        });
    } else {
      tale.condition(text, looked, holds);
      const change = {
        csinc: !holds && '+ 1',
        csinv: !holds && 'NOT',
        csneg: !holds && '−',
        cinc: holds && '+ 1',
        cinv: holds && 'NOT',
        cneg: holds && '−',
      }[name];
      const chosen = /^cset/.test(name) ? null : c?.kind === 'reg' && !holds ? c : b;
      if (change && chosen) {
        const x = S(valueOf(chosen), size);
        compute(
          `${change === '+ 1' ? x + ' + 1' : change === 'NOT' ? 'NOT ' + x : '0 − ' + x}${a.zero ? '' : ' = ' + S(result(a), size)}`,
          [input(chosen)],
          it`Prima di essere copiato, ${chosen.name} ${change === '+ 1' ? it`aumenta di 1` : change === 'NOT' ? it`viene invertito bit per bit` : it`cambia segno`}.`,
          { withFlags: false },
        );
      }
      keep(a, change && chosen ? 'alu.r' : chosen ? source(chosen) : 'controllo');
    }
  } else if (i.family === 'b') {
    const { text, looked } = CONDITION.get(i.condition);
    tale.condition(text, looked, machine.constructor.holds(flags, i.condition));
  } else if (name === 'cbz' || name === 'cbnz') {
    const zero = valueOf(a) === 0n;
    scene(
      'Execute',
      it`Il controllo guarda ${a.name}: ${zero ? it`è zero` : it`non è zero`}, quindi il salto ${zero === (name === 'cbz') ? it`avviene` : it`non avviene`}. I flag non servono.`,
      {
        moves: [{ ...input(a), to: 'controllo', kind: 'value', at: [0, 0.7] }],
        lit: a.zero ? ['controllo'] : [reg(a.reg)],
      },
    );
  } else if (name === 'tbz' || name === 'tbnz') {
    const bit = (valueOf(a) >> b.value) & 1n;
    scene(
      'Execute',
      it`Il controllo guarda il bit ${b.value} di ${a.name}: vale ${bit}, quindi il salto ${bit === (name === 'tbz' ? 0n : 1n) ? it`avviene` : it`non avviene`}.`,
      {
        moves: [{ ...input(a), to: 'controllo', kind: 'value', at: [0, 0.7] }],
        lit: a.zero ? ['controllo'] : [reg(a.reg)],
      },
    );
  } else if (name === 'bl' || name === 'blr') {
    writeBack([{ r: LR, from: 'controllo', tag: hex(i.next) }]);
  } else if (name === 'svc') {
    if (tale.system({ number: 'x8', reading, code: 0 })) writeBack([{ r: 0, from: 'controllo' }]);
  } else if (name === 'nop') {
    scene('Execute', it`Nessuna unità lavora: l’istruzione occupa soltanto tempo.`);
  }

  const may = i.family === 'b' || /^[ct]bn?z$/.test(name);
  return tale.end({ may, jumps: may || ['b', 'bl', 'blr', 'br', 'ret'].includes(name) });
}
