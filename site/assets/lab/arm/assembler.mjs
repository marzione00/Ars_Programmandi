// From source text to instructions and data, in the syntax of the GNU assembler for AArch64.
import { SHUT, both, it } from '../../common/i18n.mjs';
import { image, readSource } from '../asm/source.mjs';
import { nearest, number } from '../asm/text.mjs';
import { bytesOf, encode, movable, widthOf } from './encoder.mjs';
import { CONDITION, MNEMONICS, REGISTERS, instruction } from './isa.mjs';
import { LOADS, check as checkVector } from './vector-code.mjs';

// The operands of each instruction. R register of the size of the instruction, P the same or sp, X and W
// registers of 64 and 32 bits, E register of any size, i number, l label, c condition, m memory, = constant kept
// in memory; s an optional shift, e an optional shift or extension.
const SHAPES = {
  mov: 'RR PP Ri Pi',
  mvn: 'RRs',
  movz: 'Ris',
  movn: 'Ris',
  movk: 'Ris',
  adr: 'Xl',
  adrp: 'Xl',
  ldr: 'Rm R= Rl Vm V= Vl',
  str: 'Rm Vm',
  ldrb: 'Wm',
  strb: 'Wm',
  ldrh: 'Wm',
  strh: 'Wm',
  ldrsb: 'Rm',
  ldrsh: 'Rm',
  ldrsw: 'Xm Xl',
  ldp: 'RRm VVm',
  stp: 'RRm VVm',
  add: 'PPis RRRs PPEe',
  sub: 'PPis RRRs PPEe',
  adds: 'RPis RRRs RPEe',
  subs: 'RPis RRRs RPEe',
  cmp: 'Pis RRs PEe',
  cmn: 'Pis RRs PEe',
  neg: 'RRs',
  negs: 'RRs',
  adc: 'RRR',
  adcs: 'RRR',
  sbc: 'RRR',
  sbcs: 'RRR',
  mul: 'RRR',
  mneg: 'RRR',
  madd: 'RRRR',
  msub: 'RRRR',
  smull: 'XWW',
  umull: 'XWW',
  smaddl: 'XWWX',
  smsubl: 'XWWX',
  umaddl: 'XWWX',
  umsubl: 'XWWX',
  smnegl: 'XWW',
  umnegl: 'XWW',
  smulh: 'XXX',
  umulh: 'XXX',
  sdiv: 'RRR',
  udiv: 'RRR',
  and: 'PRi RRRs',
  ands: 'RRi RRRs',
  orr: 'PRi RRRs',
  eor: 'PRi RRRs',
  bic: 'PRi RRRs',
  bics: 'RRi RRRs',
  orn: 'RRRs',
  eon: 'RRRs',
  tst: 'Ri RRs',
  lsl: 'RRi RRR',
  lsr: 'RRi RRR',
  asr: 'RRi RRR',
  ror: 'RRi RRR',
  extr: 'RRRi',
  ubfx: 'RRii',
  sbfx: 'RRii',
  ubfiz: 'RRii',
  sbfiz: 'RRii',
  bfi: 'RRii',
  bfxil: 'RRii',
  sxtb: 'RW',
  sxth: 'RW',
  sxtw: 'XW',
  uxtb: 'WW',
  uxth: 'WW',
  clz: 'RR',
  cls: 'RR',
  rbit: 'RR',
  rev: 'RR',
  rev16: 'RR',
  rev32: 'XX',
  b: 'l',
  bl: 'l',
  blr: 'X',
  br: 'X',
  ret: ' X',
  cbz: 'Rl',
  cbnz: 'Rl',
  tbz: 'Ril',
  tbnz: 'Ril',
  csel: 'RRRc',
  csinc: 'RRRc',
  csinv: 'RRRc',
  csneg: 'RRRc',
  cset: 'Rc',
  csetm: 'Rc',
  cinc: 'RRc',
  cinv: 'RRc',
  cneg: 'RRc',
  ccmp: 'Riic RRic',
  ccmn: 'Riic RRic',
  svc: 'i',
  brk: 'i',
  nop: '',
};
const SHIFT = ['lsl', 'lsr', 'asr', 'ror'];
const EXTEND = ['uxtb', 'uxth', 'uxtw', 'uxtx', 'sxtb', 'sxth', 'sxtw', 'sxtx'];
const FLOATING = /^(?:[bhsdqv]\d+(?:\.\w+)?)$/;
const FLOATING_NAMES = /^(?:f[a-z]\w*|[su]cvtf|ld[1-4]|st[1-4]|dup|movi|addv)$/;
// How a program for x86 says the same thing.
const FOREIGN = {
  push: 'str x0, [sp, #-16]!',
  pop: 'ldr x0, [sp], #16',
  call: 'bl',
  jmp: 'b',
  syscall: it`svc #0, con il numero del servizio in x8`,
  int: it`svc #0, con il numero del servizio in x8`,
  idiv: 'sdiv',
  div: 'udiv',
  imul: 'mul',
  xor: 'eor',
  or: 'orr',
  not: 'mvn',
  inc: 'add x0, x0, #1',
  dec: 'sub x0, x0, #1',
  lea: it`adr oppure add`,
  test: 'tst',
  shl: 'lsl',
  shr: 'lsr',
  sar: 'asr',
  je: 'b.eq',
  jz: 'b.eq',
  jne: 'b.ne',
  jnz: 'b.ne',
  jl: 'b.lt',
  jg: 'b.gt',
  jle: 'b.le',
  jge: 'b.ge',
  ja: 'b.hi',
  jb: 'b.lo',
  loop: it`subs e poi b.ne`,
  xchg: it`tre mov con un registro di appoggio`,
};
const DIALECT = {
  style: 'arm',
  mark: '\\/\\/',
  isRegister: name => REGISTERS.has(name),
  make: operands,
  alignPower: true,
  padding,
  zeros: it`.zero, .skip o .space`,
  reserve: {},
  define: {
    '.byte': 1,
    '.hword': 2,
    '.short': 2,
    '.2byte': 2,
    '.word': 4,
    '.int': 4,
    '.long': 4,
    '.4byte': 4,
    '.xword': 8,
    '.quad': 8,
    '.dword': 8,
    '.8byte': 8,
    '.float': 4,
    '.single': 4,
    '.double': 8,
  },
};

// Between the instructions the empty space is made of nop.
function padding(size, at) {
  return Uint8Array.from({ length: size }, (_, k) => {
    const zeros = Number((4n - (at % 4n)) % 4n);
    return k < zeros ? 0 : [0x1f, 0x20, 0x03, 0xd5][(k - zeros) % 4];
  });
}
// files: the other files of the project, for .include.
export function assemble(source, files) {
  const program = readSource(source, null, DIALECT, files);
  if (program.errors.length) return program;
  program.instructions.forEach((i, k) => {
    i.index = k;
    i.next = i.address + 4n;
  });
  const last = program.items.at(-1);
  const end = last.address + BigInt(last.name ? 4 : last.size);
  const lost = program.instructions.find(({ address }) => address % 4n);
  if (lost)
    return {
      errors: [
        {
          line: lost.line,
          message: it`Le istruzioni di ARM cominciano a un indirizzo multiplo di 4: dopo i dati scritti fra le istruzioni serve .align 2.`,
        },
      ],
    };
  return {
    ...program,
    at: new Map(program.instructions.map(i => [i.address, i])),
    end,
    image: image(program, end, i => i.fields[0][1]),
  };
}

function operands({ symbols, fail, split, value, moves, at, end }) {
  const pool = [];
  const lower = token => token?.t?.toLowerCase?.();
  // The constants written with = stay after the last instruction, each one once.
  const poolStart = () => (end() + 7n) & ~7n;
  function keep(number) {
    let k = pool.indexOf(number);
    if (k < 0) k = pool.push(number) - 1;
    return poolStart() + 8n * BigInt(k);
  }
  const plain = list => value(lower(list[0]) === '#' ? list.slice(1) : list);
  const isName = list =>
    list.some(({ t }) => /^[a-z_.$\u00c0-\u024f]/i.test(t) && t !== '"' && number(t, 'arm') === null);

  function statement(word, rest, list) {
    const known = instruction(word);
    if (!known) {
      if (Object.hasOwn(FOREIGN, word))
        fail(it`${word} è un’istruzione di x86. Su ARM si scrive ${FOREIGN[word]}.`);
      if (
        FLOATING_NAMES.test(word) ||
        rest.some(token => FLOATING.test(lower(token) ?? '') && !symbols.has(token.t))
      )
        fail(
          it`Le istruzioni che lavorano su molti numeri insieme, con registri come v0.4s, non sono disponibili nel simulatore. Per un numero alla volta ci sono fadd, fmul, fcmp e altre, con i registri d e s.`,
        );
      const similar = nearest(word, MNEMONICS);
      fail(
        it`Istruzione sconosciuta: ` +
          word +
          '.' +
          (similar ? it` Intendevi «` + similar + SHUT + '?' : '') +
          (list.length === 1 ? it` Se è un’etichetta, aggiungi i due punti.` : ''),
      );
    }
    return { known, operands: split(rest) };
  }
  const directive = word => ['.arch', '.cpu', '.ltorg', '.pool', '.arch_extension'].includes(word);

  function shift(list) {
    const name = lower(list[0]);
    const amount = list.length > 1 ? plain(list.slice(1)) : 0n;
    if (SHIFT.includes(name) && list.length < 2)
      fail(name + it` richiede il numero di posti, per esempio ` + name + ' #2.');
    if (amount < 0n || amount > 63n) fail(it`Il numero di posti deve stare fra 0 e 63.`);
    return { kind: 'shift', name, amount, shown: list.length > 1 };
  }
  function memory(list) {
    const close = list.findIndex(({ t }) => t === ']');
    if (close < 0) fail(it`Manca la parentesi quadra chiusa.`);
    const after = list.slice(close + 1);
    if (after.length && (after.length > 1 || after[0].t !== '!'))
      fail(it`Dopo la parentesi quadra chiusa può esserci soltanto un punto esclamativo o una virgola.`);
    const [first, second, third, extra] = split(list.slice(1, close));
    const base = first?.length === 1 && REGISTERS.get(lower(first[0]));
    if (!base)
      fail(
        it`Fra parentesi quadre va prima il registro che contiene l’indirizzo, per esempio [x1]. Per un’etichetta si usa ldr x1, =etichetta e poi [x1].`,
      );
    if (base.size !== 8 || base.zero)
      fail(it`L’indirizzo sta in un registro a 64 bit, da x0 a x30 oppure sp.`);
    const out = {
      kind: 'mem',
      base,
      index: null,
      extend: null,
      disp: 0n,
      mode: after.length ? 'pre' : 'offset',
    };
    if (extra) fail(it`Un indirizzo contiene al massimo un registro, un indice e uno spostamento.`);
    if (!second) return out;
    const index = second.length === 1 && REGISTERS.get(lower(second[0]));
    if (index) {
      if (index.sp) fail(it`sp non può essere usato come indice.`);
      if (after.length) fail(it`Con un indice la base non può cambiare: togli il punto esclamativo.`);
      out.index = index;
      if (third) out.extend = shift(third);
      if (out.extend && !['lsl', 'uxtw', 'sxtw', 'sxtx'].includes(out.extend.name))
        fail(it`L’indice accetta lsl, uxtw, sxtw o sxtx.`);
      if (index.size === 4 && !['uxtw', 'sxtw'].includes(out.extend?.name))
        fail(it`Un indice a 32 bit va esteso: aggiungi sxtw, o uxtw se è senza segno.`);
      if (index.size === 8 && ['uxtw', 'sxtw'].includes(out.extend?.name))
        fail(out.extend.name + it` si usa con un indice a 32 bit, come w2.`);
      return out;
    }
    if (third) fail(it`Uno spostamento si usa soltanto con un indice in un registro.`);
    out.disp = isLow(second) ? value(second.slice(3)) & 0xfffn : plain(second);
    return out;
  }
  const isLow = list =>
    list.length > 3 && list[0].t === ':' && lower(list[1]) === 'lo12' && list[2].t === ':';
  function operand(list, known, k, all) {
    const first = lower(list[0]);
    if (!list.length) fail(it`Manca un operando.`);
    if (first === '=') return { kind: 'literal', value: value(list.slice(1)), place: moves(list.slice(1)) };
    if (first === '[') return memory(list);
    if (REGISTERS.has(first)) {
      if (list.length > 1) fail(it`Manca una virgola fra gli operandi, dopo ` + list[0].t + '.');
      return REGISTERS.get(first);
    }
    if ((SHIFT.includes(first) || EXTEND.includes(first)) && k) return shift(list);
    if (
      list.length === 1 &&
      CONDITION.has(first) &&
      k === all - 1 &&
      (SHAPES[known.name] ?? known.shape ?? '').includes('c')
    )
      return { kind: 'cond', name: CONDITION.get(first).test, shown: first };
    if (isLow(list)) return { kind: 'imm', value: value(list.slice(3)) & 0xfffn, low: true };
    const point = list.find(token => token.real !== undefined);
    if (point) return { kind: 'real', value: list.some(({ t }) => t === '-') ? -point.real : point.real };
    const label = first !== '#' && isName(list);
    return { kind: 'imm', value: plain(list), label, place: label && moves(list) };
  }
  // Whether an operand can stay where a letter of the shape says.
  const fits = (letter, o) =>
    ({
      V: o.vector,
      R: o.kind === 'reg' && !o.sp && !o.vector,
      P: o.kind === 'reg' && !o.zero && !o.vector,
      X: o.kind === 'reg' && o.size === 8 && !o.sp && !o.vector,
      W: o.kind === 'reg' && o.size === 4 && !o.sp && !o.vector,
      E: o.kind === 'reg' && !o.sp && !o.vector,
      i: o.kind === 'imm',
      l: o.kind === 'imm',
      c: o.kind === 'cond',
      m: o.kind === 'mem',
      '=': o.kind === 'literal',
      s: o.kind === 'shift' && SHIFT.includes(o.name),
      e: o.kind === 'shift',
    })[letter];
  function check(known, ops) {
    const shapes = known.family === 'b' ? ['l'] : SHAPES[known.name].split(' ');
    const { name, form } = known;
    const write = it` Si scrive, per esempio, ${name}${form ? ' ' + form : ''}.`;
    const found = shapes.find(shape => {
      const letters = [...shape];
      const optional = /[se]$/.test(shape) ? 1 : 0;
      return (
        ops.length <= letters.length &&
        ops.length >= letters.length - optional &&
        ops.every((o, k) => fits(letters[k], o))
      );
    });
    if (found === undefined) {
      if (ops.some(o => o.kind === 'mem') && !/^(?:ld|st)/.test(name))
        fail(
          it`${name} lavora soltanto con registri e numeri: su ARM la memoria si legge con ldr e si scrive con str.`,
        );
      if (ops[0]?.kind === 'imm' && !'ilc'.includes(shapes[0][0]))
        fail(it`Il primo operando di ${name} è la destinazione: deve essere un registro.`);
      if (/^(?:ldr|str)/.test(name) && ops[1]?.kind === 'imm')
        fail(
          it`Il secondo operando di ${name} è un indirizzo in un registro fra parentesi quadre, per esempio [x1].${name === 'ldr' ? it` Per avere l’indirizzo di un’etichetta: ldr ${ops[0].name}, =etichetta.` : ''}`,
        );
      if (/^(?:ld|st)r/.test(name) && ops[1]?.kind === 'reg' && ops.length === 2)
        fail(
          it`Per usare ${ops[1].name} come indirizzo va scritto fra parentesi quadre: ${name} ${ops[0].name}, [${ops[1].name}].`,
        );
      if (ops.some(o => o.kind === 'reg' && o.sp)) fail(it`sp non è ammesso qui in ${name}.` + write);
      const counts = [...new Set(shapes.map(shape => shape.replace(/[se]$/, '').length))];
      if (!counts.includes(ops.filter(o => o.kind !== 'shift').length))
        fail(
          it`${name} richiede ${counts.join(both(' o ', ' or '))} operandi, qui ce ne sono ${ops.length}.` +
            write,
        );
      if (/[XW]/.test(shapes.join('')) && ops.some(o => o.kind === 'reg'))
        fail(it`I registri di ${name} non hanno la dimensione giusta.` + write);
      fail(it`Operandi non ammessi per ${name}.` + write);
    }
    return found;
  }
  function build(item) {
    const { known } = item;
    let parts = item.operands;
    // [x1], #8: the number after the parentheses belongs to the address.
    let post = null;
    const open = parts.findIndex(part => part[0]?.t === '[');
    if (open >= 0 && open === parts.length - 2) {
      post = parts.at(-1);
      parts = parts.slice(0, -1);
    }
    const ops = parts.map((part, k) => operand(part, known, k, parts.length));
    if (post) {
      const address = ops.at(-1);
      if (address.mode !== 'offset' || address.index || address.disp)
        fail(it`Dopo [registro] può seguire una distanza soltanto se fra parentesi c’è il solo registro.`);
      if (REGISTERS.has(lower(post[0])))
        fail(it`Dopo la parentesi quadra serve un numero, per esempio [x1], #8.`);
      address.disp = plain(post);
      address.mode = 'post';
    }
    if (known.family === 'vector') {
      const { size, shape } = checkVector(known, ops, fail);
      const made = { name: known.name, family: 'vector', known, size, shape, ops, address: at() };
      const code = encode(made);
      return { ...made, code, fields: [[it`istruzione`, bytesOf(code)]], width: 0 };
    }
    if (ops.some(o => o.vector) && !LOADS.test(known.name))
      fail(
        it`${known.name} non lavora con i registri d e s. Per i numeri con la virgola ci sono fadd, fmul, fcmp, fmov e altre: si trovano nella guida.`,
      );
    const shape = check(known, ops);
    const { name } = known;
    const main = ops.find((o, k) => /[RPXWV]/.test(shape[k] ?? ''));
    const size = main?.size ?? 8;
    const bits = BigInt(size * 8);
    const other = ops.find((o, k) => /[RPV]/.test(shape[k] ?? '') && o.size !== size);
    if (other)
      fail(
        it`Gli operandi hanno dimensioni diverse: ${main.name} (${main.size * 8} bit) e ${other.name} (${other.size * 8} bit). Usa registri tutti x o tutti w.`,
      );
    const more = ops.find(o => o.kind === 'shift');
    const numbers = ops.filter(o => o.kind === 'imm');
    if (more && SHIFT.includes(more.name) && more.amount >= bits)
      fail(it`Lo spostamento va da 0 a ${bits - 1n}.`);
    if (shape.endsWith('e') && !more && !ops.some(o => o.sp) && ops.at(-1).size !== size)
      fail(
        it`Per sommare ${ops.at(-1).name} a un registro a 64 bit serve l’estensione: ${ops.at(-1).name}, sxtw.`,
      );
    if (
      more &&
      EXTEND.includes(more.name) &&
      /x$/.test(more.name) !== (ops.find((o, k) => shape[k] === 'E')?.size === 8)
    )
      fail(it`Con ${more.name} il registro da estendere è ${/x$/.test(more.name) ? 'x' : 'w'}.`);
    const between = (o, from, to, what) => {
      if (o.value < BigInt(from) || o.value > BigInt(to)) fail(it`${what} va da ${from} a ${to}.`);
    };
    if (['movz', 'movn', 'movk'].includes(name)) {
      between(numbers[0], 0, 65535, it`Il numero di ` + name);
      if (more && (more.name !== 'lsl' || more.amount % 16n))
        fail(it`La posizione è lsl #0, #16` + (size === 8 ? it`, #32 o #48.` : '.'));
    }
    if (
      ['add', 'adds', 'sub', 'subs', 'cmp', 'cmn'].includes(name) &&
      numbers.length &&
      more &&
      (more.name !== 'lsl' || (more.amount !== 0n && more.amount !== 12n))
    )
      fail(it`Un numero si può spostare soltanto con lsl #12.`);
    if (['lsl', 'lsr', 'asr', 'ror', 'extr'].includes(name) && numbers.length)
      between(numbers[0], 0, bits - 1n, it`Il numero di posti`);
    if (['ubfx', 'sbfx', 'ubfiz', 'sbfiz', 'bfi', 'bfxil'].includes(name)) {
      between(numbers[0], 0, bits - 1n, it`La posizione`);
      between(numbers[1], 1, bits - numbers[0].value, it`Il numero di bit`);
    }
    if (['tbz', 'tbnz'].includes(name)) between(ops[1], 0, bits - 1n, it`La posizione del bit`);
    if (name === 'ccmp' || name === 'ccmn') {
      if (ops[1].kind === 'imm') between(ops[1], 0, 31, it`Il numero da confrontare`);
      between(ops[2], 0, 15, it`Il valore dei flag`);
    }
    if (name === 'svc' || name === 'brk') between(ops[0], 0, 65535, it`Il numero di ` + name);
    if (
      name === 'mov' &&
      numbers.length &&
      (numbers[0].value >= 1n << bits || numbers[0].value < -(1n << (bits - 1n)))
    )
      fail(it`Il numero ${numbers[0].value} non entra in ${bits} bit.`);
    if (name === 'mov' && numbers[0]?.place)
      fail(
        it`mov copia un numero o un registro. Per l’indirizzo di ${item.operands[1][0].t} usa ldr ${ops[0].name}, =${item.operands[1][0].t}.`,
      );
    const address = ops.at(-1);
    if (
      address?.kind === 'mem' &&
      address.mode !== 'offset' &&
      ops.slice(0, -1).some(o => o.reg === address.base.reg && !o.zero)
    )
      fail(
        it`Lo stesso registro contiene il dato e il nuovo indirizzo: usa un registro diverso per la base.`,
      );
    if (name === 'ldp' && ops[0].reg === ops[1].reg) fail(it`ldp richiede due registri diversi.`);
    let made = {
      name,
      size,
      ops,
      family: known.family,
      condition: known.condition,
      unscaled: known.unscaled,
      address: at(),
    };
    // ldr x0, etichetta: the value is read from the place of the label, which is near the instructions.
    if (/^ldr/.test(name) && ops[1]?.kind === 'imm' && shape.endsWith('l')) {
      if (!ops[1].label)
        fail(
          it`Il secondo operando di ${name} è un indirizzo in un registro fra parentesi quadre, per esempio [x1]. Per mettere un numero in ${ops[0].name}: mov ${ops[0].name}, #${ops[1].value}.`,
        );
      ops[1] = {
        kind: 'literal',
        address: ops[1].value,
        near: true,
        name: item.operands[1].map(({ t }) => t).join(''),
      };
    }
    const literal = ops.find(o => o.kind === 'literal');
    if (literal && !literal.near) {
      if (literal.value >= 1n << bits || literal.value < -(1n << (bits - 1n)))
        fail(it`Il numero ${literal.value} non entra in ${bits} bit.`);
      // Like the GNU assembler: a number that fits in one mov does not need the memory.
      const way = !literal.place && movable(literal.value, size);
      if (way && way.name !== 'orr')
        made = { ...made, name: 'mov', ops: [ops[0], { kind: 'imm', value: literal.value }] };
      else literal.address = keep(BigInt.asUintN(64, literal.value));
    }
    const code = encode(made);
    return {
      ...made,
      code,
      fields: [[it`istruzione`, bytesOf(code)]],
      width: /^(?:ld|st)/.test(made.name) ? widthOf(made.name, size) : 0,
    };
  }
  // The constants after the instructions, as the machine finds them.
  function finish() {
    const bytes = new Uint8Array(pool.length * 8);
    const view = new DataView(bytes.buffer);
    pool.forEach((number, k) => view.setBigUint64(k * 8, number, true));
    return { pool: bytes, poolAt: poolStart() };
  }
  return { directive, statement, build, finish, knows: name => Boolean(instruction(name)) };
}
