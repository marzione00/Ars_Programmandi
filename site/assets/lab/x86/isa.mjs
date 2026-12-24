// The part of x86-64 the simulator knows: registers, instructions, and what each instruction does in words.
import { it } from '../../common/i18n.mjs';
import { VECTORS, NAMES as VECTOR_NAMES, vector } from './vector.mjs';

const NAMES = [
  ['rax', 'eax', 'ax', 'al'],
  ['rcx', 'ecx', 'cx', 'cl'],
  ['rdx', 'edx', 'dx', 'dl'],
  ['rbx', 'ebx', 'bx', 'bl'],
  ['rsp', 'esp', 'sp', 'spl'],
  ['rbp', 'ebp', 'bp', 'bpl'],
  ['rsi', 'esi', 'si', 'sil'],
  ['rdi', 'edi', 'di', 'dil'],
  ...Array.from({ length: 8 }, (_, i) => [
    'r' + (i + 8),
    'r' + (i + 8) + 'd',
    'r' + (i + 8) + 'w',
    'r' + (i + 8) + 'b',
  ]),
];
export const REGISTERS = new Map();
NAMES.forEach((names, r) =>
  names.forEach((name, i) =>
    REGISTERS.set(name, { kind: 'reg', reg: r, size: [8, 4, 2, 1][i], high: false, name }),
  ),
);
['ah', 'ch', 'dh', 'bh'].forEach((name, r) =>
  REGISTERS.set(name, { kind: 'reg', reg: r, size: 1, high: true, name }),
);
for (const [name, register] of VECTORS) REGISTERS.set(name, register);
// The registers with the point follow the others.
export const REGISTER_NAMES = [...NAMES.map(names => names[0]), ...VECTORS.keys()];
export const RSP = 4;

// Conditions of jumps, set and cmov. Aliases share the test; the text completes "salta se …".
const CONDITIONS = {
  e: ['z', it`i valori confrontati sono uguali (ZF = 1)`],
  ne: ['nz', it`i valori confrontati sono diversi (ZF = 0)`],
  l: ['nge', it`il primo è minore del secondo, con segno (SF diverso da OF)`],
  ge: ['nl', it`il primo è maggiore o uguale, con segno (SF uguale a OF)`],
  le: ['ng', it`il primo è minore o uguale, con segno (ZF = 1 oppure SF diverso da OF)`],
  g: ['nle', it`il primo è maggiore, con segno (ZF = 0 e SF uguale a OF)`],
  b: ['c nae', it`il primo è minore, senza segno (CF = 1)`],
  ae: ['nc nb', it`il primo è maggiore o uguale, senza segno (CF = 0)`],
  be: ['na', it`il primo è minore o uguale, senza segno (CF = 1 oppure ZF = 1)`],
  a: ['nbe', it`il primo è maggiore, senza segno (CF = 0 e ZF = 0)`],
  s: ['', it`il risultato è negativo (SF = 1)`],
  ns: ['', it`il risultato non è negativo (SF = 0)`],
  o: ['', it`l’operazione con segno è traboccata (OF = 1)`],
  no: ['', it`non c’è traboccamento con segno (OF = 0)`],
  p: ['pe', it`il byte basso ha un numero pari di bit a 1 (PF = 1)`],
  np: ['po', it`il byte basso ha un numero dispari di bit a 1 (PF = 0)`],
};
export const CONDITION = new Map();
for (const [name, [aliases, text]] of Object.entries(CONDITIONS))
  for (const alias of [name, ...aliases.split(' ').filter(Boolean)])
    CONDITION.set(alias, { test: name, text });
// The same tests as e and ne, usually written after an operation and not after cmp.
CONDITION.set('z', { test: 'e', text: it`il risultato è zero (ZF = 1)` }).set('nz', {
  test: 'ne',
  text: it`il risultato non è zero (ZF = 0)`,
});

// operands: accepted shapes. r register, m memory, i immediate, x register or memory; the letters of one
// shape have the same size unless the instruction says otherwise. group: heading in the reference.
const I = (group, operands, text) => ({ group, operands, text });
export const INSTRUCTIONS = {
  mov: I(
    it`Trasferimento`,
    'xr rm xi',
    it`Copia il secondo operando nel primo. L’origine non cambia e i flag nemmeno.`,
  ),
  movzx: I(
    it`Trasferimento`,
    'rx',
    it`Copia un valore piccolo in un registro più grande e mette a zero i bit aggiunti (numeri senza segno).`,
  ),
  movsx: I(
    it`Trasferimento`,
    'rx',
    it`Copia un valore piccolo in un registro più grande ripetendo il bit del segno (numeri con segno).`,
  ),
  movsxd: I(it`Trasferimento`, 'rx', it`Estende un valore con segno da 32 a 64 bit.`),
  lea: I(
    it`Trasferimento`,
    'rm',
    it`Calcola l’indirizzo scritto fra parentesi e lo mette nel registro, senza leggere la memoria.`,
  ),
  xchg: I(it`Trasferimento`, 'xr rx', it`Scambia i due operandi.`),
  push: I(it`Stack`, 'x i', it`Sottrae 8 a rsp e scrive l’operando in cima allo stack.`),
  pop: I(it`Stack`, 'x', it`Legge il valore in cima allo stack, lo copia nell’operando e aggiunge 8 a rsp.`),
  add: I(it`Aritmetica`, 'xr rm xi', it`Somma il secondo operando al primo.`),
  sub: I(it`Aritmetica`, 'xr rm xi', it`Sottrae il secondo operando dal primo.`),
  adc: I(it`Aritmetica`, 'xr rm xi', it`Somma il secondo operando e il riporto CF al primo.`),
  sbb: I(it`Aritmetica`, 'xr rm xi', it`Sottrae dal primo il secondo operando e il prestito CF.`),
  inc: I(it`Aritmetica`, 'x', it`Aggiunge 1. Non modifica CF.`),
  dec: I(it`Aritmetica`, 'x', it`Sottrae 1. Non modifica CF.`),
  neg: I(it`Aritmetica`, 'x', it`Cambia il segno (complemento a due).`),
  cmp: I(
    it`Confronto e salti`,
    'xr rm xi',
    it`Sottrae il secondo operando dal primo, butta il risultato e conserva i flag.`,
  ),
  test: I(
    it`Confronto e salti`,
    'xr rm xi',
    it`Calcola l’AND bit a bit, butta il risultato e conserva i flag. test rax, rax controlla se rax è zero.`,
  ),
  mul: I(
    it`Aritmetica`,
    'x',
    it`Moltiplica rax per l’operando, senza segno. Il prodotto di 128 bit va in rdx:rax.`,
  ),
  imul: I(
    it`Aritmetica`,
    'x rx rxi ri',
    it`Moltiplica con segno. Con un operando il prodotto va in rdx:rax, con due o tre nel primo registro.`,
  ),
  div: I(
    it`Aritmetica`,
    'x',
    it`Divide rdx:rax per l’operando, senza segno: quoziente in rax, resto in rdx. Prima della divisione rdx va azzerato.`,
  ),
  idiv: I(
    it`Aritmetica`,
    'x',
    it`Divide rdx:rax per l’operando, con segno: quoziente in rax, resto in rdx. Prima si usa cqo per estendere il segno.`,
  ),
  cbw: I(it`Aritmetica`, '', it`Estende il segno di al in ax.`),
  cwde: I(it`Aritmetica`, '', it`Estende il segno di ax in eax.`),
  cdqe: I(it`Aritmetica`, '', it`Estende il segno di eax in rax.`),
  cwd: I(it`Aritmetica`, '', it`Estende il segno di ax in dx:ax.`),
  cdq: I(it`Aritmetica`, '', it`Estende il segno di eax in edx:eax, prima di idiv a 32 bit.`),
  cqo: I(it`Aritmetica`, '', it`Estende il segno di rax in rdx:rax, prima di idiv a 64 bit.`),
  and: I(
    it`Bit`,
    'xr rm xi',
    it`AND bit a bit: resta 1 solo dove entrambi hanno 1. Serve a isolare dei bit.`,
  ),
  or: I(it`Bit`, 'xr rm xi', it`OR bit a bit: 1 dove almeno uno dei due ha 1. Serve ad accendere dei bit.`),
  xor: I(
    it`Bit`,
    'xr rm xi',
    it`OR esclusivo bit a bit: 1 dove i bit sono diversi. xor eax, eax azzera rax.`,
  ),
  not: I(it`Bit`, 'x', it`Inverte tutti i bit. Non modifica i flag.`),
  shl: I(it`Bit`, 'xi xc x', it`Sposta i bit a sinistra: ogni posto moltiplica per 2.`),
  sal: I(it`Bit`, 'xi xc x', it`Come shl.`),
  shr: I(
    it`Bit`,
    'xi xc x',
    it`Sposta i bit a destra inserendo zeri: ogni posto divide per 2 un numero senza segno.`,
  ),
  sar: I(
    it`Bit`,
    'xi xc x',
    it`Sposta i bit a destra ripetendo il segno: ogni posto divide per 2 un numero con segno, arrotondando verso il basso.`,
  ),
  rol: I(it`Bit`, 'xi xc x', it`Ruota i bit a sinistra: quelli che escono rientrano da destra.`),
  ror: I(it`Bit`, 'xi xc x', it`Ruota i bit a destra: quelli che escono rientrano da sinistra.`),
  bt: I(it`Bit`, 'xr xi', it`Copia in CF il bit indicato dal secondo operando.`),
  bsf: I(it`Bit`, 'rx', it`Trova la posizione del primo bit a 1 partendo dal meno significativo.`),
  bsr: I(it`Bit`, 'rx', it`Trova la posizione del primo bit a 1 partendo dal più significativo.`),
  popcnt: I(it`Bit`, 'rx', it`Conta i bit a 1.`),
  bswap: I(it`Bit`, 'r', it`Inverte l’ordine dei byte del registro.`),
  jmp: I(it`Confronto e salti`, 'l x', it`Continua dall’etichetta indicata.`),
  loop: I(it`Confronto e salti`, 'l', it`Sottrae 1 a rcx e salta se rcx non è zero.`),
  jrcxz: I(it`Confronto e salti`, 'l', it`Salta se rcx è zero.`),
  call: I(
    it`Funzioni`,
    'l x',
    it`Mette sullo stack l’indirizzo dell’istruzione successiva e salta alla funzione.`,
  ),
  ret: I(it`Funzioni`, '', it`Toglie dallo stack l’indirizzo di ritorno e riprende da lì.`),
  leave: I(
    it`Funzioni`,
    '',
    it`Chiude il record di attivazione: rsp torna a rbp e rbp viene ripristinato dallo stack.`,
  ),
  nop: I(it`Altro`, '', it`Non fa nulla.`),
  endbr64: I(
    it`Altro`,
    '',
    it`Segna un punto in cui un salto può arrivare. Non fa altro: serve a riconoscere i salti provocati da un attacco.`,
  ),
  int: I(
    it`Altro`,
    'i',
    it`int 0x80 chiede un servizio a Linux nel modo dei programmi a 32 bit: il numero è in eax, gli argomenti in ebx, ecx, edx.`,
  ),
  syscall: I(
    it`Altro`,
    '',
    it`Chiede un servizio al sistema operativo: il numero è in rax, gli argomenti in rdi, rsi, rdx. Modifica rcx e r11.`,
  ),
  hlt: I(
    it`Altro`,
    '',
    it`Nel laboratorio termina il programma. In un sistema reale un programma ordinario non può eseguirla.`,
  ),
  clc: I(it`Altro`, '', it`Azzera CF.`),
  stc: I(it`Altro`, '', it`Mette CF a 1.`),
  cmc: I(it`Altro`, '', it`Inverte CF.`),
  cld: I(it`Stringhe`, '', it`Le istruzioni sulle stringhe avanzano verso indirizzi crescenti.`),
  std: I(it`Stringhe`, '', it`Le istruzioni sulle stringhe procedono verso indirizzi decrescenti.`),
};
for (const [suffix, size, bytes] of [
  ['b', 1, it`un byte`],
  ['w', 2, it`due byte`],
  ['d', 4, it`quattro byte`],
  ['q', 8, it`otto byte`],
]) {
  Object.assign(INSTRUCTIONS, {
    ['movs' + suffix]: {
      ...I(it`Stringhe`, '', it`Copia ${bytes} da [rsi] a [rdi] e fa avanzare entrambi.`),
      string: size,
    },
    ['stos' + suffix]: {
      ...I(it`Stringhe`, '', it`Scrive ${bytes} da al, ax, eax o rax in [rdi] e fa avanzare rdi.`),
      string: size,
    },
    ['lods' + suffix]: {
      ...I(it`Stringhe`, '', it`Legge ${bytes} da [rsi] in al, ax, eax o rax e fa avanzare rsi.`),
      string: size,
    },
    ['scas' + suffix]: {
      ...I(it`Stringhe`, '', it`Confronta l’accumulatore con ${bytes} in [rdi] e fa avanzare rdi.`),
      string: size,
    },
    ['cmps' + suffix]: {
      ...I(it`Stringhe`, '', it`Confronta ${bytes} in [rsi] con quelli in [rdi] e fa avanzare entrambi.`),
      string: size,
    },
  });
}
// operands: whether the instruction has any; it tells movsd on strings from the one on numbers.
export function instruction(name, operands = false) {
  const special = vector(name, operands);
  if (special) return { ...special, operands: special.shape, name };
  if (Object.hasOwn(INSTRUCTIONS, name)) return { name, ...INSTRUCTIONS[name] };
  for (const [prefix, family, operands, text] of [
    ['cmov', 'cmov', 'rx', it`Copia il secondo operando nel primo soltanto se `],
    ['set', 'set', 'x', it`Scrive 1 nel byte se la condizione è vera, altrimenti 0. La condizione: `],
    ['j', 'j', 'l', it`Salta all’etichetta se `],
  ]) {
    const condition = name.startsWith(prefix) && CONDITION.get(name.slice(prefix.length));
    if (condition)
      return {
        name,
        family,
        condition: condition.test,
        group: it`Confronto e salti`,
        operands,
        text: text + condition.text + '.',
      };
  }
  return null;
}
export const MNEMONICS = [
  ...VECTOR_NAMES,
  ...Object.keys(INSTRUCTIONS),
  ...[...CONDITION.keys()].flatMap(c => ['j' + c, 'set' + c, 'cmov' + c]),
];
