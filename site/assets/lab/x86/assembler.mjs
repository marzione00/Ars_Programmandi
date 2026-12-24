// From source text to instructions and data. Intel syntax, in the two dialects used in courses: NASM
// (section .data, db, resb) and the GNU assembler (.data, .quad, .intel_syntax noprefix).
import { SHUT, both, it } from '../../common/i18n.mjs';
import { image, readSource } from '../asm/source.mjs';
import { TEXT, nearest, number as numberOf } from '../asm/text.mjs';
import { isAtt, translate } from './att.mjs';
import { encode, lengthOf, near } from './encoder.mjs';
import { MNEMONICS, REGISTERS, instruction } from './isa.mjs';
import { check as check128 } from './vector-code.mjs';

const SIZES = {
  byte: 1,
  word: 2,
  dword: 4,
  qword: 8,
  oword: 16,
  xmmword: 16,
  dqword: 16,
  real4: 4,
  real8: 8,
};
// The words with which a program for another assembler begins.
const OTHERS = [
  ['MASM', /^[ \t]*(?:\.code|\.model|\.586|\.686|option[ \t]+casemap|include[ \t]+\S*\.inc|includelib)\b/im],
  ['FASM', /^[ \t]*format[ \t]+(?:PE|ELF|MZ|COFF|binary)/im],
];
const GNU =
  /^[ \t]*\.(?:intel_syntax|globa?l|text|data|bss|section|quad|byte|ascii|asciz|string|long|int|word|zero|skip|space|equ|set|macro|rept|irpc?|include|align|p2align|comm|fill)\b(?!\s*:)/m;
const COMMON = {
  isRegister: name => REGISTERS.has(name),
  make: operands,
  define: {
    db: 1,
    dw: 2,
    dd: 4,
    dq: 8,
    '.byte': 1,
    '.word': 2,
    '.short': 2,
    '.value': 2,
    '.long': 4,
    '.int': 4,
    '.quad': 8,
    '.8byte': 8,
    '.4byte': 4,
    '.2byte': 2,
    '.float': 4,
    '.single': 4,
    '.double': 8,
  },
  reserve: { resb: 1, resw: 2, resd: 4, resq: 8 },
};
const padding = size => new Uint8Array(size).fill(0x90);
const NASM = { ...COMMON, style: 'nasm', mark: ';', padding, zeros: it`resb, resw, resd o resq` };
const GAS = { ...COMMON, style: 'gas', mark: '#|\\/\\/', padding, zeros: '.zero' };
const ATT = { ...GAS, att: true };
const FLOATING = /^(?:[yz]mm\d+|st\d?)$/;
const FLOATING_NAMES =
  /^(?:mov|add|sub|mul|div|sqrt|max|min|ucomi|comi|cvt\w*)(?:ss|sd|ps|pd|si2ss|si2sd)$|^v?(?:movap|movup|movdq|p(?:add|sub|mul|xor|or|and)[bwdq]?)|^f(?:ld|st|add|sub|mul|div|sqrt)/;

function foreign(source) {
  for (const [name, mark] of OTHERS) {
    const found = mark.exec(source);
    if (found)
      return {
        errors: [
          {
            line: source.slice(0, found.index).split('\n').length + /^\s*\n/.test(found[0]),
            message: it`Il programma è scritto per ${name}, che ha parole proprie e lavora quasi sempre con le funzioni di Windows. Il laboratorio legge NASM e l’assembler GNU: le istruzioni sono le stesse, cambiano le sezioni, i dati e il modo di chiedere un servizio.`,
          },
        ],
      };
  }
  return null;
}
// The addresses of the instructions depend on how many bytes each of them takes, and the length of a jump on
// how far it goes: the program is read again until nothing moves. A jump that has become long stays long.
// files: the other files of the project, for %include and .include.
export function assemble(source, files) {
  const far = new Set();
  const dialect = isAtt(source) ? ATT : GNU.test(source) ? GAS : NASM;
  let places = null;
  for (let turn = 0; ; turn++) {
    if (turn > 60)
      return {
        errors: [
          {
            line: 1,
            message: it`Gli indirizzi del programma non si stabilizzano: una dimensione dipende da sé stessa.`,
          },
        ],
      };
    const program = readSource(source, places, dialect, files);
    if (program.errors.length) return foreign(source) ?? program;
    const next = [0];
    program.instructions.forEach((i, k) => {
      i.index = k;
    });
    for (const [k, i] of program.items.entries()) {
      if (!i.name) {
        next.push(next[k] + i.size);
        continue;
      }
      i.fields = encode(i, far.has(k));
      if (places && !far.has(k) && !near(i, lengthOf(i.fields))) {
        far.add(k);
        i.fields = encode(i, true);
      }
      next.push(next[k] + lengthOf(i.fields));
      i.next = i.address + BigInt(next[k + 1] - next[k]);
    }
    if (places && next.every((at, k) => at === places[k])) {
      const lost = program.instructions.find(
        ({ name, fields, next: end, ops }) =>
          ['loop', 'jrcxz'].includes(name) &&
          BigInt.asIntN(8, BigInt(fields.at(-1)[1][0])) !== ops[0].value - end,
      );
      if (lost)
        return {
          errors: [
            {
              line: lost.line,
              message:
                lost.name +
                it` raggiunge soltanto le istruzioni vicine, entro 128 byte. ` +
                (lost.name === 'loop'
                  ? it`Al suo posto usa dec rcx e poi jnz.`
                  : it`Al suo posto usa test rcx, rcx e poi jz.`),
            },
          ],
        };
      const end = TEXT + BigInt(next.at(-1));
      return {
        ...program,
        at: new Map(program.instructions.map(i => [i.address, i])),
        end,
        image: image(program, end, i => i.fields.flatMap(([, bytes]) => bytes)),
      };
    }
    places = next;
  }
}
// The operands of x86-64: which ones an instruction accepts, and how large they are.
function operands({ gnu, att, symbols, fail, split, value, moves }) {
  let relative = false;
  function directive(word, rest) {
    if (word === 'default') relative = rest[0]?.t?.toLowerCase() === 'rel';
    if (word === 'bits' && rest[0]?.t !== '64') fail(it`Il simulatore esegue soltanto codice a 64 bit.`);
    return ['bits', 'default', 'cpu', '.intel_syntax', '.att_syntax', 'use64'].includes(word);
  }
  function statement(word, rest, list) {
    let prefix = '';
    let name = word;
    let operands = rest;
    if (['rep', 'repe', 'repz', 'repne', 'repnz', 'lock', 'notrack', 'bnd'].includes(word)) {
      prefix = word;
      name = rest[0]?.t?.toLowerCase() ?? '';
      operands = rest.slice(1);
    }
    if (name === 'retn') name = 'ret';
    let parts = split(operands);
    if (att) [name, parts] = translate(name, parts, fail);
    const known = instruction(name === 'movabs' ? 'mov' : name, parts.length > 0);
    if (!known) {
      if (FLOATING_NAMES.test(name) || rest.some(t => FLOATING.test((t.t ?? '').toLowerCase())))
        fail(
          it`Questa istruzione vettoriale non è disponibile nel simulatore, che conosce quelle più usate dei registri xmm (SSE2). Le istruzioni x87, come fld, sono state sostituite da quelle.`,
        );
      const similar = nearest(name, MNEMONICS);
      fail(
        it`Istruzione sconosciuta: ` +
          (name || word) +
          '.' +
          (similar ? it` Intendevi «` + similar + SHUT + '?' : '') +
          (list.length === 1 ? it` Se è un’etichetta, aggiungi i due punti.` : ''),
      );
    }
    if (prefix && !['lock', 'notrack', 'bnd'].includes(prefix) && !known.string)
      fail(prefix + it` si usa soltanto con le istruzioni sulle stringhe, per esempio rep movsb.`);
    return { known, prefix, operands: parts };
  }
  function operand(list, known, index, total) {
    let size = 0;
    const items = list.slice();
    const first = () => items[0]?.t?.toLowerCase();
    const branch = known.operands.startsWith('l');
    if (['short', 'near', 'far'].includes(first())) items.shift();
    let sized = false;
    if (Object.hasOwn(SIZES, first() ?? '')) {
      size = SIZES[first()];
      sized = true;
      items.shift();
      if (first() === 'ptr') items.shift();
    }
    if (items.length === 1 && REGISTERS.has(first())) return REGISTERS.get(first());
    let isOffset = false;
    if (first() === 'offset') {
      isOffset = true;
      items.shift();
    }
    // gcc writes an indirect call as [QWORD PTR 8[rbx]]: the outer parentheses say nothing more.
    if (items[0]?.t === '[' && items.at(-1)?.t === ']' && items.filter(t => t.t === '[').length === 2)
      return operand(items.slice(1, -1), known, index, total);
    const open = items.findIndex(t => t.t === '[');
    const apart = t => t && (t.t === '"' || t.t === '[' || /^[\w.$@?]/.test(t.t));
    if (open !== 1 && REGISTERS.has(first()) && apart(items[1]))
      fail(it`Manca una virgola fra gli operandi, dopo ` + items[0].t + '.');
    if (open >= 0) {
      const close = items.findIndex(t => t.t === ']');
      if (close < 0) fail(it`Manca la parentesi quadra chiusa.`);
      if (apart(items[close + 1]))
        fail(it`Manca una virgola fra gli operandi, dopo la parentesi quadra chiusa.`);
      if (items.at(-1).t !== ']') fail(it`Simbolo inatteso dopo la parentesi quadra chiusa.`);
      // msg[rip], tabella[rbx*8] and [tabella+rbx*8] mean the same.
      const inside = items.slice(open + 1, -1);
      if (open > 0) inside.push({ t: '+' }, ...items.slice(0, open));
      return address(inside, size);
    }
    if (!items.length) fail(it`Manca un operando.`);
    const number = () => value(items);
    const named = items.some(
      t => /^[A-Za-z_.@?~]/.test(t.t) && t.t !== '"' && numberOf(t.t) === null && !/^\d+[bf]$/.test(t.t),
    );
    // In the GNU dialect a bare name is the content of memory at that address, unless offset is written.
    if (gnu && named && !isOffset && !branch && known.name !== 'push') {
      const constant = items.length === 1 && symbols.has(items[0].t) && symbols.get(items[0].t) < TEXT;
      if (!constant)
        return { kind: 'mem', base: -1, index: -1, scale: 1n, disp: number(), size, place: moves(items) };
    }
    return {
      kind: 'imm',
      value: number(),
      size: sized ? size : 0,
      label: named,
      place: named && moves(items),
    };
  }
  function address(list, size) {
    const out = { kind: 'mem', base: -1, index: -1, scale: 1n, disp: 0n, size, rip: false, place: false };
    if (!list.length) fail(it`L’indirizzo fra parentesi è vuoto.`);
    const way = list[0].t.toLowerCase?.();
    if (way === 'rel' || way === 'abs') list = list.slice(1);
    // Terms at the first level, each with its sign.
    const terms = [];
    let sign = 1;
    let current = [];
    let depth = 0;
    for (const token of list) {
      if (token.t === '(') depth++;
      if (token.t === ')') depth--;
      if (
        !depth &&
        (token.t === '+' || token.t === '-') &&
        (current.length || (!terms.length && token.t === '-'))
      ) {
        if (current.length) terms.push([sign, current]);
        current = [];
        sign = token.t === '-' ? -1 : 1;
      } else if (token.t !== '+' || depth || current.length) {
        current.push(token);
      }
    }
    if (!current.length) fail(it`Manca un termine nell’indirizzo.`);
    terms.push([sign, current]);
    for (const [termSign, term] of terms) {
      const at = term.findIndex(t => REGISTERS.has(t.t?.toLowerCase?.()) || t.t?.toLowerCase?.() === 'rip');
      if (at < 0) {
        out.disp += BigInt(termSign) * value(term);
        out.place ||= moves(term);
        continue;
      }
      const name = term[at].t.toLowerCase();
      if (name === 'rip') {
        if (term.length > 1) fail(it`rip può soltanto essere sommato a un’etichetta.`);
        out.rip = true;
        continue;
      }
      const reg = REGISTERS.get(name);
      if (reg.vector) fail(name + it` non può stare in un indirizzo.`);
      if (reg.size !== 8)
        fail(
          it`Negli indirizzi si usano registri a 64 bit: scrivi ` +
            [...REGISTERS.values()].find(r => r.reg === reg.reg && r.size === 8).name +
            it` al posto di ` +
            name +
            '.',
        );
      if (termSign < 0) fail(it`In un indirizzo un registro si può sommare, non sottrarre.`);
      if (term.length === 1) {
        if (out.base < 0) out.base = reg.reg;
        else if (out.index < 0) out.index = reg.reg;
        else fail(it`Un indirizzo contiene al massimo due registri.`);
      } else {
        if (term.length !== 3 || term[1].t !== '*')
          fail(it`Forma dell’indirizzo non valida. Lo schema è [base + indice*scala + numero].`);
        const scale = value([term[at === 0 ? 2 : 0]]);
        if (![1n, 2n, 4n, 8n].includes(scale)) fail(it`La scala può essere soltanto 1, 2, 4 o 8.`);
        if (out.index >= 0) fail(it`Un indirizzo contiene un solo registro moltiplicato.`);
        if (reg.reg === 4) fail(it`rsp non può essere moltiplicato in un indirizzo.`);
        out.index = reg.reg;
        out.scale = scale;
      }
    }
    if (out.base < 0 && out.index < 0 && (way === 'rel' || (relative && way !== 'abs'))) out.rip = true;
    if (out.index === 4) {
      if (out.base === 4) fail(it`rsp compare due volte nell’indirizzo.`);
      [out.base, out.index] = [out.index, out.base];
    }
    return out;
  }
  const shape = o => (o.kind === 'reg' ? 'r' : o.kind === 'mem' ? 'm' : 'i');
  const accepts = (letter, o) =>
    letter === 'x'
      ? o.kind !== 'imm'
      : letter === 'l'
        ? o.kind === 'imm'
        : letter === 'c'
          ? o.kind === 'reg' && o.name === 'cl'
          : letter === shape(o);
  const text = o =>
    o.kind === 'reg'
      ? o.name + ' (' + o.size * 8 + ' bit)'
      : o.kind === 'mem'
        ? it`la memoria`
        : it`il numero`;
  function check(known, ops) {
    const forms = known.operands.split(' ');
    const wanted = [...new Set(forms.map(f => f.length))];
    if (!wanted.includes(ops.length))
      fail(
        known.name +
          it` richiede ` +
          (wanted.length === 1 && wanted[0] === 0
            ? it`nessun operando`
            : wanted.map(n => (n === 0 ? it`nessuno` : n)).join(both(' o ', ' or ')) +
              (wanted.at(-1) === 1 ? it` operando` : it` operandi`)) +
          it`, qui ce ne sono ` +
          ops.length +
          '.',
      );
    if (ops[0]?.kind === 'imm' && ['mul', 'div', 'idiv', 'imul'].includes(known.name))
      fail(
        known.name +
          it` non accetta un numero come operando: mettilo prima in un registro, per esempio mov rbx, ` +
          (ops[0].label ? '…' : ops[0].value) +
          it` e poi ` +
          known.name +
          ' rbx.',
      );
    if (ops[0]?.kind === 'imm' && ops[0].label && !forms.some(f => f[0] === 'i' || f[0] === 'l'))
      fail(
        it`Un’etichetta da sola è un indirizzo, cioè un numero. Per scrivere nella memoria servono la dimensione e le parentesi quadre, per esempio ` +
          known.name +
          it` qword [etichetta], …`,
      );
    if (ops[0]?.kind === 'imm' && !forms.some(f => f[0] === 'i' || f[0] === 'l'))
      fail(it`Il primo operando di ` + known.name + it` è la destinazione: non può essere un numero.`);
    if (ops.filter(o => o.kind === 'mem').length > 1)
      fail(it`Due operandi in memoria nella stessa istruzione non sono ammessi: passa da un registro.`);
    if (!forms.some(f => f.length === ops.length && [...f].every((letter, i) => accepts(letter, ops[i]))))
      fail(it`Combinazione di operandi non ammessa per ` + known.name + '.');
  }
  // The size of the operation: from the registers, or from the word written before the address.
  function sizes(known, ops) {
    const { name } = known;
    const [a, b] = ops;
    if (known.string) return known.string;
    if (!ops.length) return 8;
    if (known.operands.startsWith('l') && a.kind === 'imm') return 8;
    if (name === 'int') return 4;
    if (name === 'jmp' || name === 'call') {
      if (a.size && a.size !== 8) fail(it`L’indirizzo di destinazione occupa 64 bit.`);
      return 8;
    }
    if (name === 'push' || name === 'pop') {
      if ((a.kind === 'reg' && a.size !== 8 && a.size !== 2) || a.size === 4 || a.size === 1)
        fail(
          name +
            it` lavora con registri a 64 bit: usa ` +
            (a.kind === 'reg'
              ? [...REGISTERS.values()].find(r => r.reg === a.reg && r.size === 8).name
              : 'qword') +
            '.',
        );
      return a.size === 2 ? 2 : 8;
    }
    if (name === 'lea') {
      if (a.size === 1) fail(it`lea richiede un registro di almeno 16 bit.`);
      return a.size;
    }
    if (name === 'movzx' || name === 'movsx' || name === 'movsxd') {
      if (!b.size)
        fail(
          it`Indica quanti byte leggere: byte, word` +
            (name === 'movsxd' ? it` o dword` : '') +
            it` davanti all’indirizzo.`,
        );
      if (b.size >= a.size)
        fail(
          name +
            it` copia da una dimensione minore a una maggiore: qui ` +
            b.size * 8 +
            it` bit vanno in ` +
            a.size * 8 +
            '.',
        );
      if (b.size === 4 && name === 'movzx')
        fail(
          it`Per estendere con zeri da 32 a 64 bit basta mov su un registro a 32 bit, per esempio mov eax, ebx.`,
        );
      return a.size;
    }
    if (['shl', 'sal', 'shr', 'sar', 'rol', 'ror'].includes(name)) {
      if (!a.size) fail(it`Dimensione ambigua: scrivi byte, word, dword o qword davanti all’indirizzo.`);
      return a.size;
    }
    if (known.family === 'set') {
      if (a.size && a.size !== 1) fail(name + it` scrive un byte: usa un registro come al.`);
      a.size = 1;
      return 1;
    }
    const fixed = ops.filter(o => o.kind !== 'imm' && o.size);
    const size = fixed[0]?.size;
    if (!size) fail(it`Dimensione ambigua: scrivi byte, word, dword o qword davanti all’indirizzo.`);
    const other = fixed.find(o => o.size !== size);
    if (other)
      fail(
        it`Gli operandi hanno dimensioni diverse: ` +
          text(fixed[0]) +
          both(' e ', ' and ') +
          text(other) +
          (other.kind === 'mem' ? ' (' + other.size * 8 + ' bit)' : '') +
          '.',
      );
    if (
      (['bsf', 'bsr', 'popcnt', 'bswap', 'bt'].includes(name) && size === 1) ||
      (known.family === 'cmov' && size === 1) ||
      (name === 'imul' && ops.length > 1 && size === 1)
    )
      fail(name + it` non lavora con registri a 8 bit.`);
    return size;
  }
  function immediate(known, op, size, ops) {
    if (op.kind !== 'imm' || known.operands.startsWith('l')) return op;
    const { name } = known;
    const wide = name === 'mov' && ops[0].kind === 'reg' && size === 8;
    const shift = ['shl', 'sal', 'shr', 'sar', 'rol', 'ror', 'bt'].includes(name);
    if (shift) {
      if (op.value < 0n || op.value > 255n) fail(it`Il numero di posti deve stare fra 0 e 255.`);
      return op;
    }
    const bits = BigInt(size * 8);
    if (op.value >= 1n << bits || op.value < -(1n << (bits - 1n)))
      fail(it`Il numero ` + op.value + it` non entra in ` + size * 8 + it` bit.`);
    const signed = BigInt.asIntN(Number(bits), op.value);
    if (size === 8 && !wide && (signed >= 1n << 31n || signed < -(1n << 31n)))
      fail(name + it` accetta numeri fino a 32 bit con segno. Metti prima il valore in un registro con mov.`);
    return { ...op, value: BigInt.asUintN(64, signed) };
  }
  function build(item) {
    const known = item.known;
    const ops = item.operands.map((o, i) => operand(o, known, i, item.operands.length));
    if (known.family === 'vector') {
      const { size, shape } = check128(known, ops, fail);
      return { name: known.name, family: 'vector', known, size, shape, ops, prefix: '' };
    }
    if (ops.some(o => o.vector))
      fail(
        it`${known.name} non lavora con i registri xmm. Per i numeri con la virgola ci sono movsd, addsd, mulsd e altre: si trovano nella guida.`,
      );
    if (
      ['shl', 'sal', 'shr', 'sar', 'rol', 'ror'].includes(known.name) &&
      ops[1]?.kind === 'reg' &&
      ops[1].name !== 'cl'
    )
      fail(it`Il numero di posti può essere una costante o il registro cl.`);
    check(known, ops);
    const size = sizes(known, ops);
    for (const o of ops) if (o.kind === 'mem' && !o.size && known.name !== 'lea') o.size = size;
    if (
      ops.some(o => o.kind === 'reg' && o.high) &&
      ops.some(
        o => o.kind === 'reg' && (o.size === 8 || o.reg > 7 || (o.size === 1 && !o.high && o.reg >= 4)),
      )
    )
      fail(it`ah, bh, ch e dh non si combinano con i registri a 64 bit o con r8-r15.`);
    return {
      name:
        known.name === 'sal' ? 'shl' : known.name === 'movsx' && ops[1].size === 4 ? 'movsxd' : known.name,
      family: known.family,
      condition: known.condition,
      string: known.string ?? 0,
      prefix: item.prefix,
      size,
      ops: ops.map(o => immediate(known, o, size, ops)),
    };
  }
  return { directive, statement, build, knows: name => Boolean(instruction(name)) };
}
