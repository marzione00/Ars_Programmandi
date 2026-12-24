// The part of AArch64, the 64-bit instruction set of ARM, that the simulator knows: registers, conditions,
// instructions, and what each instruction does in words.
import { it } from '../../common/i18n.mjs';
import { VECTORS, NAMES as VECTOR_NAMES, vector } from './vector.mjs';

export const SP = 31;
export const LR = 30;
export const FP = 29;
export const REGISTERS = new Map();
for (let r = 0; r < 31; r++) {
  REGISTERS.set('x' + r, { kind: 'reg', reg: r, size: 8, name: 'x' + r });
  REGISTERS.set('w' + r, { kind: 'reg', reg: r, size: 4, name: 'w' + r });
}
for (const [name, reg, size, more] of [
  ['sp', SP, 8, { sp: true }],
  ['wsp', SP, 4, { sp: true }],
  ['xzr', SP, 8, { zero: true }],
  ['wzr', SP, 4, { zero: true }],
])
  REGISTERS.set(name, { kind: 'reg', reg, size, name, ...more });
for (const [name, of] of [
  ['lr', 'x30'],
  ['fp', 'x29'],
  ['ip0', 'x16'],
  ['ip1', 'x17'],
])
  REGISTERS.set(name, { ...REGISTERS.get(of) });
for (const [name, register] of VECTORS) REGISTERS.set(name, register);
// The registers with the point follow the others.
export const REGISTER_NAMES = [
  ...Array.from({ length: 31 }, (_, r) => 'x' + r),
  'sp',
  ...Array.from({ length: 32 }, (_, r) => 'd' + r),
];

// Conditions: the code in the instruction, the flags they look at, and the text that completes «se …».
const CONDITIONS = [
  ['eq', ['z'], it`i valori confrontati sono uguali (Z = 1)`],
  ['ne', ['z'], it`i valori confrontati sono diversi (Z = 0)`],
  ['cs', ['c'], it`il primo è maggiore o uguale, senza segno (C = 1)`, 'hs'],
  ['cc', ['c'], it`il primo è minore, senza segno (C = 0)`, 'lo'],
  ['mi', ['n'], it`il risultato è negativo (N = 1)`],
  ['pl', ['n'], it`il risultato non è negativo (N = 0)`],
  ['vs', ['v'], it`l’operazione con segno è traboccata (V = 1)`],
  ['vc', ['v'], it`non c’è traboccamento con segno (V = 0)`],
  ['hi', ['c', 'z'], it`il primo è maggiore, senza segno (C = 1 e Z = 0)`],
  ['ls', ['c', 'z'], it`il primo è minore o uguale, senza segno (C = 0 oppure Z = 1)`],
  ['ge', ['n', 'v'], it`il primo è maggiore o uguale, con segno (N uguale a V)`],
  ['lt', ['n', 'v'], it`il primo è minore, con segno (N diverso da V)`],
  ['gt', ['z', 'n', 'v'], it`il primo è maggiore, con segno (Z = 0 e N uguale a V)`],
  ['le', ['z', 'n', 'v'], it`il primo è minore o uguale, con segno (Z = 1 oppure N diverso da V)`],
];
export const CONDITION = new Map();
CONDITIONS.forEach(([name, looked, text, alias], code) => {
  for (const each of [name, alias].filter(Boolean)) CONDITION.set(each, { test: name, code, looked, text });
});
export const opposite = name => CONDITIONS[CONDITION.get(name).code ^ 1][0];

const I = (group, form, text) => ({ group, form, text });
// form: an example of the operands, for the messages and the reference.
export const INSTRUCTIONS = {
  mov: I(
    it`Trasferimento`,
    'x0, x1',
    it`Copia il secondo operando, un registro o un numero, nel primo. I flag non cambiano.`,
  ),
  mvn: I(it`Trasferimento`, 'x0, x1', it`Copia il registro invertendo tutti i bit.`),
  movz: I(
    it`Trasferimento`,
    'x0, #1234, lsl #16',
    it`Mette nel registro un numero di 16 bit, nella posizione indicata, e azzera gli altri bit.`,
  ),
  movk: I(
    it`Trasferimento`,
    'x0, #1234, lsl #16',
    it`Sostituisce 16 bit del registro nella posizione indicata e conserva gli altri.`,
  ),
  movn: I(it`Trasferimento`, 'x0, #0', it`Mette nel registro il numero di 16 bit con tutti i bit invertiti.`),
  adr: I(
    it`Trasferimento`,
    it`x0, etichetta`,
    it`Calcola l’indirizzo dell’etichetta a partire dal pc e lo mette nel registro.`,
  ),
  adrp: I(
    it`Trasferimento`,
    it`x0, etichetta`,
    it`Calcola l’inizio della pagina da 4096 byte che contiene l’etichetta. Il resto si aggiunge con :lo12:.`,
  ),
  ldr: I(
    it`Memoria`,
    'x0, [x1]',
    it`Legge dalla memoria 8 byte (registro x) o 4 byte (registro w) e li mette nel registro.`,
  ),
  str: I(
    it`Memoria`,
    'x0, [x1]',
    it`Scrive nella memoria il contenuto del registro: 8 byte se è x, 4 se è w.`,
  ),
  ldrb: I(it`Memoria`, 'w0, [x1]', it`Legge un byte e azzera gli altri bit del registro.`),
  strb: I(it`Memoria`, 'w0, [x1]', it`Scrive nella memoria il byte basso del registro.`),
  ldrh: I(it`Memoria`, 'w0, [x1]', it`Legge due byte e azzera gli altri bit del registro.`),
  strh: I(it`Memoria`, 'w0, [x1]', it`Scrive nella memoria i due byte bassi del registro.`),
  ldrsb: I(it`Memoria`, 'x0, [x1]', it`Legge un byte con segno e ripete il segno nei bit aggiunti.`),
  ldrsh: I(it`Memoria`, 'x0, [x1]', it`Legge due byte con segno e ripete il segno nei bit aggiunti.`),
  ldrsw: I(it`Memoria`, 'x0, [x1]', it`Legge quattro byte con segno e ripete il segno nei bit aggiunti.`),
  ldp: I(it`Memoria`, 'x0, x1, [sp], #16', it`Legge due registri da posizioni consecutive della memoria.`),
  stp: I(it`Memoria`, 'x0, x1, [sp, #-16]!', it`Scrive due registri in posizioni consecutive della memoria.`),
  add: I(
    it`Aritmetica`,
    'x0, x1, x2',
    it`Somma il secondo e il terzo operando e mette il risultato nel primo.`,
  ),
  sub: I(
    it`Aritmetica`,
    'x0, x1, x2',
    it`Sottrae il terzo operando dal secondo e mette il risultato nel primo.`,
  ),
  adds: I(it`Aritmetica`, 'x0, x1, x2', it`Come add, e aggiorna i flag.`),
  subs: I(it`Aritmetica`, 'x0, x1, x2', it`Come sub, e aggiorna i flag.`),
  adc: I(it`Aritmetica`, 'x0, x1, x2', it`Somma i due registri e il riporto C.`),
  adcs: I(it`Aritmetica`, 'x0, x1, x2', it`Somma i due registri e il riporto C, e aggiorna i flag.`),
  sbc: I(
    it`Aritmetica`,
    'x0, x1, x2',
    it`Sottrae il terzo registro dal secondo tenendo conto del prestito, segnalato da C = 0.`,
  ),
  sbcs: I(it`Aritmetica`, 'x0, x1, x2', it`Come sbc, e aggiorna i flag.`),
  neg: I(it`Aritmetica`, 'x0, x1', it`Cambia il segno (complemento a due).`),
  negs: I(it`Aritmetica`, 'x0, x1', it`Cambia il segno e aggiorna i flag.`),
  mul: I(it`Aritmetica`, 'x0, x1, x2', it`Moltiplica i due registri e conserva la parte bassa del prodotto.`),
  mneg: I(it`Aritmetica`, 'x0, x1, x2', it`Moltiplica i due registri e cambia il segno.`),
  madd: I(it`Aritmetica`, 'x0, x1, x2, x3', it`Moltiplica il secondo e il terzo registro e somma il quarto.`),
  msub: I(
    it`Aritmetica`,
    'x0, x1, x2, x3',
    it`Sottrae dal quarto registro il prodotto degli altri due. Dopo una divisione dà il resto.`,
  ),
  smull: I(
    it`Aritmetica`,
    'x0, w1, w2',
    it`Moltiplica due registri a 32 bit con segno: il prodotto ne occupa 64.`,
  ),
  umull: I(
    it`Aritmetica`,
    'x0, w1, w2',
    it`Moltiplica due registri a 32 bit senza segno: il prodotto ne occupa 64.`,
  ),
  smaddl: I(
    it`Aritmetica`,
    'x0, w1, w2, x3',
    it`Moltiplica due registri a 32 bit con segno e somma il quarto operando, a 64 bit.`,
  ),
  umaddl: I(
    it`Aritmetica`,
    'x0, w1, w2, x3',
    it`Moltiplica due registri a 32 bit senza segno e somma il quarto operando, a 64 bit.`,
  ),
  smsubl: I(
    it`Aritmetica`,
    'x0, w1, w2, x3',
    it`Sottrae dal quarto operando il prodotto di due registri a 32 bit con segno.`,
  ),
  umsubl: I(
    it`Aritmetica`,
    'x0, w1, w2, x3',
    it`Sottrae dal quarto operando il prodotto di due registri a 32 bit senza segno.`,
  ),
  smnegl: I(
    it`Aritmetica`,
    'x0, w1, w2',
    it`Moltiplica due registri a 32 bit con segno e cambia il segno del prodotto.`,
  ),
  umnegl: I(
    it`Aritmetica`,
    'x0, w1, w2',
    it`Moltiplica due registri a 32 bit senza segno e cambia il segno del prodotto.`,
  ),
  smulh: I(it`Aritmetica`, 'x0, x1, x2', it`Dà la metà alta del prodotto a 128 bit, con segno.`),
  umulh: I(it`Aritmetica`, 'x0, x1, x2', it`Dà la metà alta del prodotto a 128 bit, senza segno.`),
  sdiv: I(
    it`Aritmetica`,
    'x0, x1, x2',
    it`Divide il secondo registro per il terzo, con segno, e scarta il resto. Una divisione per zero dà 0.`,
  ),
  udiv: I(
    it`Aritmetica`,
    'x0, x1, x2',
    it`Divide il secondo registro per il terzo, senza segno, e scarta il resto. Una divisione per zero dà 0.`,
  ),
  cmp: I(
    it`Confronto e salti`,
    'x0, x1',
    it`Sottrae il secondo operando dal primo, butta il risultato e conserva i flag.`,
  ),
  cmn: I(it`Confronto e salti`, 'x0, #1', it`Somma i due operandi, butta il risultato e conserva i flag.`),
  tst: I(it`Confronto e salti`, 'x0, #1', it`Calcola l’AND bit a bit, butta il risultato e conserva i flag.`),
  ccmp: I(
    it`Confronto e salti`,
    'x0, #5, #0, ge',
    it`Se la condizione è vera confronta i due operandi, altrimenti mette nei flag il numero indicato.`,
  ),
  ccmn: I(
    it`Confronto e salti`,
    'x0, #5, #0, ge',
    it`Se la condizione è vera confronta con l’opposto del secondo operando, altrimenti mette nei flag il numero indicato.`,
  ),
  b: I(it`Confronto e salti`, it`etichetta`, it`Continua dall’etichetta indicata.`),
  cbz: I(it`Confronto e salti`, it`x0, etichetta`, it`Salta se il registro è zero.`),
  cbnz: I(it`Confronto e salti`, it`x0, etichetta`, it`Salta se il registro non è zero.`),
  tbz: I(it`Confronto e salti`, it`x0, #0, etichetta`, it`Salta se il bit indicato vale 0.`),
  tbnz: I(it`Confronto e salti`, it`x0, #0, etichetta`, it`Salta se il bit indicato vale 1.`),
  csel: I(
    it`Confronto e salti`,
    'x0, x1, x2, lt',
    it`Copia il secondo registro se la condizione è vera, altrimenti il terzo.`,
  ),
  csinc: I(
    it`Confronto e salti`,
    'x0, x1, x2, lt',
    it`Copia il secondo registro se la condizione è vera, altrimenti il terzo aumentato di 1.`,
  ),
  csinv: I(
    it`Confronto e salti`,
    'x0, x1, x2, lt',
    it`Copia il secondo registro se la condizione è vera, altrimenti il terzo con i bit invertiti.`,
  ),
  csneg: I(
    it`Confronto e salti`,
    'x0, x1, x2, lt',
    it`Copia il secondo registro se la condizione è vera, altrimenti l’opposto del terzo.`,
  ),
  cset: I(it`Confronto e salti`, 'x0, eq', it`Mette 1 nel registro se la condizione è vera, altrimenti 0.`),
  csetm: I(it`Confronto e salti`, 'x0, eq', it`Mette −1 nel registro se la condizione è vera, altrimenti 0.`),
  cinc: I(
    it`Confronto e salti`,
    'x0, x1, eq',
    it`Copia il registro, aumentato di 1 se la condizione è vera.`,
  ),
  cinv: I(
    it`Confronto e salti`,
    'x0, x1, eq',
    it`Copia il registro, con i bit invertiti se la condizione è vera.`,
  ),
  cneg: I(
    it`Confronto e salti`,
    'x0, x1, mi',
    it`Copia il registro, con il segno cambiato se la condizione è vera.`,
  ),
  and: I(it`Bit`, 'x0, x1, x2', it`AND bit a bit: resta 1 solo dove entrambi hanno 1.`),
  ands: I(it`Bit`, 'x0, x1, x2', it`Come and, e aggiorna i flag.`),
  orr: I(it`Bit`, 'x0, x1, x2', it`OR bit a bit: 1 dove almeno uno dei due ha 1.`),
  eor: I(it`Bit`, 'x0, x1, x2', it`OR esclusivo bit a bit: 1 dove i bit sono diversi.`),
  bic: I(it`Bit`, 'x0, x1, x2', it`Azzera nel secondo operando i bit che valgono 1 nel terzo.`),
  bics: I(it`Bit`, 'x0, x1, x2', it`Come bic, e aggiorna i flag.`),
  orn: I(it`Bit`, 'x0, x1, x2', it`OR fra il secondo operando e il terzo con i bit invertiti.`),
  eon: I(it`Bit`, 'x0, x1, x2', it`OR esclusivo fra il secondo operando e il terzo con i bit invertiti.`),
  lsl: I(it`Bit`, 'x0, x1, #3', it`Sposta i bit a sinistra: ogni posto moltiplica per 2.`),
  lsr: I(
    it`Bit`,
    'x0, x1, #3',
    it`Sposta i bit a destra inserendo zeri: ogni posto divide per 2 un numero senza segno.`,
  ),
  asr: I(it`Bit`, 'x0, x1, #3', it`Sposta i bit a destra ripetendo il segno.`),
  ror: I(it`Bit`, 'x0, x1, #3', it`Ruota i bit a destra: quelli che escono rientrano da sinistra.`),
  extr: I(
    it`Bit`,
    'x0, x1, x2, #8',
    it`Prende un registro intero dai due registri affiancati, a partire dal bit indicato.`,
  ),
  ubfx: I(
    it`Bit`,
    'x0, x1, #8, #4',
    it`Estrae dei bit consecutivi, dalla posizione indicata, e li porta in basso.`,
  ),
  sbfx: I(it`Bit`, 'x0, x1, #8, #4', it`Come ubfx, ma ripete il segno del campo estratto.`),
  ubfiz: I(
    it`Bit`,
    'x0, x1, #8, #4',
    it`Prende i bit bassi e li porta alla posizione indicata, con zeri intorno.`,
  ),
  sbfiz: I(it`Bit`, 'x0, x1, #8, #4', it`Come ubfiz, ma ripete il segno del campo.`),
  bfi: I(
    it`Bit`,
    'x0, x1, #8, #4',
    it`Inserisce i bit bassi del secondo registro nella posizione indicata del primo.`,
  ),
  bfxil: I(
    it`Bit`,
    'x0, x1, #8, #4',
    it`Estrae dei bit dal secondo registro e li inserisce in basso nel primo.`,
  ),
  sxtb: I(it`Bit`, 'x0, w1', it`Estende un byte con segno a tutto il registro.`),
  sxth: I(it`Bit`, 'x0, w1', it`Estende due byte con segno a tutto il registro.`),
  sxtw: I(it`Bit`, 'x0, w1', it`Estende quattro byte con segno a 64 bit.`),
  uxtb: I(it`Bit`, 'w0, w1', it`Conserva il byte basso e azzera il resto.`),
  uxth: I(it`Bit`, 'w0, w1', it`Conserva i due byte bassi e azzera il resto.`),
  clz: I(it`Bit`, 'x0, x1', it`Conta gli zeri a partire dal bit più significativo.`),
  cls: I(it`Bit`, 'x0, x1', it`Conta quanti bit, dopo il primo, ripetono il segno.`),
  rbit: I(it`Bit`, 'x0, x1', it`Inverte l’ordine dei bit.`),
  rev: I(it`Bit`, 'x0, x1', it`Inverte l’ordine dei byte.`),
  rev16: I(it`Bit`, 'x0, x1', it`Inverte i byte dentro ogni gruppo di due.`),
  rev32: I(it`Bit`, 'x0, x1', it`Inverte i byte dentro ogni gruppo di quattro.`),
  bl: I(
    it`Funzioni`,
    it`funzione`,
    it`Mette in x30 l’indirizzo dell’istruzione successiva e salta alla funzione.`,
  ),
  blr: I(it`Funzioni`, 'x0', it`Come bl, verso l’indirizzo contenuto nel registro.`),
  br: I(it`Funzioni`, 'x0', it`Continua dall’indirizzo contenuto nel registro.`),
  ret: I(it`Funzioni`, '', it`Riprende dall’indirizzo contenuto in x30, dove bl lo ha messo.`),
  svc: I(
    it`Altro`,
    '#0',
    it`Chiede un servizio al sistema operativo: il numero è in x8, gli argomenti in x0, x1, x2, la risposta in x0.`,
  ),
  nop: I(it`Altro`, '', it`Non fa nulla.`),
  brk: I(it`Altro`, '#0', it`Ferma il programma: serve ai debugger per i punti di arresto.`),
};
const LONG = {
  ldur: 'ldr',
  stur: 'str',
  ldurb: 'ldrb',
  sturb: 'strb',
  ldurh: 'ldrh',
  sturh: 'strh',
  ldursb: 'ldrsb',
  ldursh: 'ldrsh',
  ldursw: 'ldrsw',
};
export function instruction(name) {
  const special = vector(name);
  if (special) return { ...special };
  if (Object.hasOwn(INSTRUCTIONS, name)) return { name, ...INSTRUCTIONS[name] };
  if (Object.hasOwn(LONG, name)) return { name: LONG[name], unscaled: true, ...INSTRUCTIONS[LONG[name]] };
  const condition = /^b\.?(\w\w)$/.test(name) && CONDITION.get(name.slice(-2));
  return condition
    ? {
        name: 'b.' + name.slice(-2),
        family: 'b',
        condition: condition.test,
        ...I(it`Confronto e salti`, it`etichetta`, it`Salta all’etichetta se ` + condition.text + '.'),
      }
    : null;
}
export const MNEMONICS = [
  ...VECTOR_NAMES,
  ...Object.keys(INSTRUCTIONS),
  ...Object.keys(LONG),
  ...[...CONDITION.keys()].map(name => 'b.' + name),
];
