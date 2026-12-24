// How the 32 bits of an AArch64 instruction are divided. layout(word): the fields from the most significant
// bit, [name, first bit, last bit]; describe says what each one means in the instruction at hand.
import { it } from '../../common/i18n.mjs';

const R = [
  ['Rn', 9, 5],
  ['Rd', 4, 0],
];
export function layout(word) {
  const bit = (high, low = high) => (word >>> low) & (2 ** (high - low + 1) - 1);
  const op = (high, low) => ['op', high, low];
  const top = bit(28, 25);
  // Numbers written in the instruction.
  if (top === 8 || top === 9) {
    const which = bit(25, 23);
    if (which < 2) return [op(31, 31), ['basso', 30, 29], op(28, 24), ['distanza', 23, 5], ['Rd', 4, 0]];
    if (which === 2) return [['sf', 31, 31], op(30, 23), ['sh', 22, 22], ['numero', 21, 10], ...R];
    if (which === 4) return [['sf', 31, 31], op(30, 23), ['maschera', 22, 10], ...R];
    if (which === 5) return [['sf', 31, 31], op(30, 23), ['hw', 22, 21], ['numero', 20, 5], ['Rd', 4, 0]];
    if (which === 6) return [['sf', 31, 31], op(30, 22), ['immr', 21, 16], ['imms', 15, 10], ...R];
    return [['sf', 31, 31], op(30, 21), ['Rm', 20, 16], ['numero', 15, 10], ...R];
  }
  // Jumps and requests to the system.
  if (top === 10 || top === 11) {
    if (bit(30, 26) === 5) return [op(31, 26), ['distanza', 25, 0]];
    if (bit(31, 24) === 0x54) return [op(31, 24), ['distanza', 23, 5], op(4, 4), ['cond', 3, 0]];
    if (bit(30, 25) === 26) return [['sf', 31, 31], op(30, 24), ['distanza', 23, 5], ['Rt', 4, 0]];
    if (bit(30, 25) === 27)
      return [['alto', 31, 31], op(30, 24), ['posto', 23, 19], ['distanza', 18, 5], ['Rt', 4, 0]];
    if (bit(31, 24) === 0xd4) return [op(31, 21), ['numero', 20, 5], op(4, 0)];
    if (bit(31, 25) === 0x6b) return [op(31, 10), ['Rn', 9, 5], op(4, 0)];
    return [op(31, 0)];
  }
  // Memory.
  if ((top & 5) === 4) {
    if (bit(29, 27) === 3) return [['misura', 31, 30], op(29, 24), ['distanza', 23, 5], ['Rt', 4, 0]];
    if (bit(29, 27) === 5)
      return [
        ['misura', 31, 30],
        op(29, 26),
        ['modo', 25, 23],
        op(22, 22),
        ['distanza', 21, 15],
        ['Rt2', 14, 10],
        ['Rn', 9, 5],
        ['Rt', 4, 0],
      ];
    if (bit(24)) return [['misura', 31, 30], op(29, 22), ['distanza', 21, 10], ['Rn', 9, 5], ['Rt', 4, 0]];
    if (bit(21))
      return [
        ['misura', 31, 30],
        op(29, 21),
        ['Rm', 20, 16],
        ['est', 15, 13],
        ['scala', 12, 12],
        op(11, 10),
        ['Rn', 9, 5],
        ['Rt', 4, 0],
      ];
    return [
      ['misura', 31, 30],
      op(29, 21),
      ['distanza', 20, 12],
      ['modo', 11, 10],
      ['Rn', 9, 5],
      ['Rt', 4, 0],
    ];
  }
  // Calculations between registers.
  const kind = bit(28, 24);
  // Numbers with the point.
  if (kind === 31)
    return [op(31, 24), ['precisione', 23, 22], op(21, 21), ['Rm', 20, 16], op(15, 15), ['Ra', 14, 10], ...R];
  if (kind === 30) {
    const start = [op(31, 24), ['precisione', 23, 22]];
    if (bit(11, 10) === 2) return [...start, op(21, 21), ['Rm', 20, 16], op(15, 10), ...R];
    if (bit(11, 10) === 3) return [...start, op(21, 21), ['Rm', 20, 16], ['cond', 15, 12], op(11, 10), ...R];
    if (bit(12, 10) === 4) return [...start, op(21, 21), ['compatto', 20, 13], op(12, 5), ['Rd', 4, 0]];
    if (bit(15, 10) === 8) return [...start, op(21, 21), ['Rm', 20, 16], op(15, 10), ['Rn', 9, 5], op(4, 0)];
    return bit(14, 10) === 16
      ? [...start, op(21, 10), ...R]
      : [['sf', 31, 31], op(30, 24), ['precisione', 23, 22], op(21, 10), ...R];
  }
  if (kind === 10 || (kind === 11 && !bit(21)))
    return [
      ['sf', 31, 31],
      op(30, 24),
      ['tipo', 23, 22],
      op(21, 21),
      ['Rm', 20, 16],
      ['posti', 15, 10],
      ...R,
    ];
  if (kind === 11)
    return [['sf', 31, 31], op(30, 21), ['Rm', 20, 16], ['est', 15, 13], ['posti', 12, 10], ...R];
  if (kind === 27) return [['sf', 31, 31], op(30, 21), ['Rm', 20, 16], op(15, 15), ['Ra', 14, 10], ...R];
  if (bit(28, 21) === 0xd2)
    return [
      ['sf', 31, 31],
      op(30, 21),
      [bit(11) ? 'valore' : 'Rm', 20, 16],
      ['cond', 15, 12],
      op(11, 10),
      ['Rn', 9, 5],
      op(4, 4),
      ['nzcv', 3, 0],
    ];
  if (bit(28, 21) === 0xd4)
    return [['sf', 31, 31], op(30, 21), ['Rm', 20, 16], ['cond', 15, 12], op(11, 10), ...R];
  if (bit(30) && bit(28, 21) === 0xd6) return [['sf', 31, 31], op(30, 10), ...R];
  return [['sf', 31, 31], op(30, 21), ['Rm', 20, 16], op(15, 10), ...R];
}
// The colour of each field, shared with the bytes of x86.
export const TINT = {
  op: 'opcode',
  sf: 'rex',
  misura: 'rex',
  Rd: 'modrm',
  Rn: 'modrm',
  Rm: 'modrm',
  Ra: 'modrm',
  Rt: 'modrm',
  Rt2: 'modrm',
  cond: 'sib',
  tipo: 'sib',
  est: 'sib',
  modo: 'sib',
  scala: 'sib',
  sh: 'sib',
  hw: 'sib',
  precisione: 'sib',
  posti: 'sib',
  nzcv: 'sib',
  distanza: 'spostamento',
  basso: 'spostamento',
};

const CONDITIONS = [
  'eq',
  'ne',
  'cs',
  'cc',
  'mi',
  'pl',
  'vs',
  'vc',
  'hi',
  'ls',
  'ge',
  'lt',
  'gt',
  'le',
  'al',
  'nv',
];
const EXTENSIONS = ['uxtb', 'uxth', 'uxtw', it`uxtx o lsl`, 'sxtb', 'sxth', 'sxtw', 'sxtx'];
const signed = (value, wide) => (value >= 2 ** (wide - 1) ? value - 2 ** wide : value);
const minus = value => String(value).replace('-', '−');
export function meaning([name, high, low], i) {
  const word = Number(i.code);
  const value = (word >>> low) & (2 ** (high - low + 1) - 1);
  const wide = high - low + 1;
  const store = /^st/.test(i.name);
  const jump = i.family === 'b' || /^(?:b|bl|[ct]bn?z)$/.test(i.name);
  const [first] = i.ops;
  const memory = i.ops.find(o => o.kind === 'mem');
  const named = i.ops.flatMap(o =>
    o.kind === 'mem' ? [o.base, o.index].filter(Boolean) : o.kind === 'reg' ? [o] : [],
  );
  const number = o => (o.vector ? o.reg - 32 : o.reg);
  const same = named.filter(o => number(o) === value);
  const point = named.some(o => o.vector);
  // The register as the program calls it: w0 and x0 have the same number.
  const register = () => {
    const found =
      name === 'Rd' || name === 'Rt'
        ? first
        : name === 'Rm' || name === 'Rt2'
          ? same.at(-1)
          : memory && name === 'Rn'
            ? memory.base
            : (same.find(o => o !== first) ?? same[0]);
    return found?.vector
      ? found.name
      : value === 31 && !found?.sp
        ? it`quello che vale sempre zero`
        : found?.reg === value
          ? found.name
          : (point ? 'd' : 'x') + value;
  };
  switch (name) {
    case 'op':
      return it`Quale operazione eseguire.`;
    case 'sf':
      return value ? it`1: registri a 64 bit, i nomi con la x.` : it`0: registri a 32 bit, i nomi con la w.`;
    case 'misura':
      return it`La dimensione del dato: ${i.width || i.size} byte${/p$/.test(i.name) ? it` per registro` : ''}.`;
    case 'Rd':
      return i.name === 'cmp' || i.name === 'cmn' || i.name === 'tst'
        ? it`La destinazione è il registro che vale zero: il risultato va perduto e restano i flag.`
        : it`Registro di destinazione: ${register()}.`;
    case 'Rt':
      return `${jump ? it`Registro da controllare` : store ? it`Registro da scrivere in memoria` : it`Registro che riceve il dato`}: ${register()}.`;
    case 'Rt2':
      return it`Secondo registro: ${register()}.`;
    case 'Rn':
      return `${memory || /^(?:br|blr|ret)$/.test(i.name) ? it`Registro che contiene l’indirizzo` : it`Primo operando`}: ${register()}.`;
    case 'Rm':
      return `${memory ? it`Registro usato come indice` : it`Secondo operando`}: ${register()}.`;
    case 'Ra':
      return it`Registro da sommare al prodotto: ${register()}.`;
    case 'numero':
    case 'valore':
      return it`Il numero scritto nell’istruzione: ${value}.`;
    case 'sh':
      return value ? it`1: il numero va spostato a sinistra di 12 bit.` : it`0: il numero resta com’è.`;
    case 'precisione':
      return value === 1
        ? it`01: precisione doppia, 8 byte per numero, i registri d.`
        : value === 0
          ? it`00: precisione singola, 4 byte per numero, i registri s.`
          : it`La precisione dei numeri.`;
    case 'compatto':
      return it`Il numero ${i.ops[1].value} in otto bit: il segno, tre per l’esponente, quattro per le cifre.`;
    case 'hw':
      return it`Il numero occupa i bit da ${16 * value} a ${16 * value + 15}.`;
    case 'maschera':
      return it`Una regola compatta per formare il numero: quanti uno consecutivi, di quanto ruotati, ogni quanti bit ripetuti.`;
    case 'immr':
    case 'imms':
      return it`Posizione dei bit da copiare: ${value}.`;
    case 'basso':
      return it`Le due cifre più basse della distanza.`;
    case 'distanza': {
      if (jump || i.ops.some(o => o.kind === 'literal')) {
        const n = signed(value, wide);
        return it`La distanza dal pc, contata in istruzioni: ${minus(n)}, cioè ${minus(4 * n)} byte.`;
      }
      if (i.name === 'adr' || i.name === 'adrp') return it`Il resto della distanza dal pc, con il segno.`;
      const scale = /p$/.test(i.name) ? i.size : wide === 12 ? i.width : 1;
      const n = wide === 12 ? value : signed(value, wide);
      return it`La distanza da sommare all’indirizzo: ${minus(n)}${scale > 1 && n ? ` × ${scale} = ${minus(n * scale)}` : ''}.`;
    }
    case 'cond':
      return it`La condizione: ${CONDITIONS[value]}.${/^(?:cset|csetm|cinc|cinv|cneg)$/.test(i.name) ? it` È scritta al contrario, perché l’istruzione vera sceglie il primo registro quando la condizione vale.` : ''}`;
    case 'tipo':
      return it`Come spostare il secondo operando: ${['lsl', 'lsr', 'asr', 'ror'][value]}.`;
    case 'posti':
      return it`Di quanti posti: ${value}.`;
    case 'est':
      return it`Come portare l’indice o l’operando a 64 bit: ${EXTENSIONS[value]}.`;
    case 'scala':
      return value
        ? it`1: l’indice va moltiplicato per la dimensione del dato.`
        : it`0: l’indice si somma com’è.`;
    case 'modo':
      return {
        offset: it`Il registro dell’indirizzo resta com’è.`,
        pre: it`Il registro dell’indirizzo cambia prima dell’accesso.`,
        post: it`Il registro dell’indirizzo cambia dopo l’accesso.`,
      }[i.ops.at(-1).mode];
    case 'alto':
    case 'posto':
      return it`Fa parte della posizione del bit da controllare, ${i.ops[1].value}.`;
    case 'nzcv':
      return it`I valori da dare ai flag N, Z, C e V se la condizione è falsa.`;
  }
}
