// Numbers with the point on AArch64: the registers d (8 bytes) and s (4 bytes), which are the lower part of the same
// 32 registers, and the instructions that work on one number. The operations on many numbers together (v0.4s) are
// not here. This is the table of the instructions; vector-code.mjs writes their machine code, vector-run.mjs executes
// them and vector-story.mjs tells them. The rest of the simulator only knows that they exist.
import { it } from '../../common/i18n.mjs';

export const FIRST = 32;
export const VECTORS = new Map(
  Array.from({ length: 32 }, (_, k) =>
    [
      ['d', 8],
      ['s', 4],
      ['q', 16],
    ].map(([letter, size]) => [
      letter + k,
      { kind: 'reg', vector: true, reg: FIRST + k, size, name: letter + k },
    ]),
  ).flat(),
);

// Shapes: F register s or d of the size of the instruction, R register x or w, i number, z the number 0.0, c condition.
const T = {};
const add = (name, shape, form, text, extra = {}) => {
  T[name] = { name, shape, form, text, family: 'vector', group: it`Virgola mobile`, ...extra };
};
for (const [name, code, verb, sign] of [
  ['fmul', 0, it`Moltiplica i due numeri.`, '×'],
  ['fdiv', 1, it`Divide il secondo operando per il terzo.`, '/'],
  ['fadd', 2, it`Somma i due numeri.`, '+'],
  ['fsub', 3, it`Sottrae il terzo operando dal secondo.`, '−'],
  ['fmax', 4, it`Conserva il maggiore dei due.`, 'max'],
  ['fmin', 5, it`Conserva il minore dei due.`, 'min'],
  ['fmaxnm', 6, it`Conserva il maggiore dei due; un valore che non è un numero viene ignorato.`, 'max'],
  ['fminnm', 7, it`Conserva il minore dei due; un valore che non è un numero viene ignorato.`, 'min'],
  ['fnmul', 8, it`Moltiplica i due numeri e cambia il segno.`, '× −'],
])
  add(name, 'FFF', 'd0, d1, d2', verb, { two: code, sign });
for (const [name, code, text] of [
  ['fabs', 1, it`Toglie il segno.`],
  ['fneg', 2, it`Cambia il segno.`],
  ['fsqrt', 3, it`Calcola la radice quadrata.`],
  ['frintn', 8, it`Arrotonda all’intero più vicino.`],
  ['frintp', 9, it`Arrotonda verso l’alto.`],
  ['frintm', 10, it`Arrotonda verso il basso.`],
  ['frintz', 11, it`Toglie la parte dopo la virgola.`],
  ['frinta', 12, it`Arrotonda all’intero più vicino; a metà strada, lontano dallo zero.`],
  ['frintx', 14, it`Arrotonda all’intero più vicino.`],
  ['frinti', 15, it`Arrotonda all’intero più vicino.`],
])
  add(name, 'FF', 'd0, d1', text, { one: code });
for (const [name, o1, o0, text] of [
  [
    'fmadd',
    0,
    0,
    it`Moltiplica il secondo e il terzo operando e somma il quarto, arrotondando una volta sola.`,
  ],
  ['fmsub', 0, 1, it`Sottrae dal quarto operando il prodotto degli altri due, arrotondando una volta sola.`],
  ['fnmadd', 1, 0, it`Come fmadd, con il segno cambiato.`],
  ['fnmsub', 1, 1, it`Moltiplica il secondo e il terzo operando e sottrae il quarto.`],
])
  add(name, 'FFFF', 'd0, d1, d2, d3', text, { three: [o1, o0] });
add('movi', 'Fi', 'd0, #0', it`Azzera un registro d.`, { zero: true });
add('fcvt', 'GG', 'd0, s1', it`Passa dalla precisione singola alla doppia o viceversa.`, {});
add(
  'fmov',
  'FF FR RF Fi',
  'd0, d1',
  it`Copia un numero fra registri, oppure i bit fra un registro d e uno x senza trasformarli.`,
  {},
);
add(
  'fcmp',
  'FF Fz',
  'd0, d1',
  it`Confronta due numeri e scrive l’esito nei flag. Dopo si usano b.gt, b.mi, b.eq.`,
  { compares: 0 },
);
add(
  'fcmpe',
  'FF Fz',
  'd0, d1',
  it`Come fcmp; se un operando non è un numero segnala un’eccezione, che di solito viene ignorata.`,
  { compares: 1 },
);
add('fcsel', 'FFFc', 'd0, d1, d2, gt', it`Copia uno dei due numeri secondo la condizione.`, {});
for (const [name, code, text] of [
  ['scvtf', [0, 2], it`Trasforma un intero con segno in un numero con la virgola.`],
  ['ucvtf', [0, 3], it`Trasforma un intero senza segno in un numero con la virgola.`],
])
  add(name, 'FR FF', 'd0, x1', text, { from: code });
for (const [name, code, how, sign] of [
  ['fcvtzs', [3, 0], 'trunc', true],
  ['fcvtzu', [3, 1], 'trunc', false],
  ['fcvtns', [0, 0], 'near', true],
  ['fcvtnu', [0, 1], 'near', false],
  ['fcvtas', [0, 4], 'away', true],
  ['fcvtau', [0, 5], 'away', false],
  ['fcvtps', [1, 0], 'ceil', true],
  ['fcvtpu', [1, 1], 'ceil', false],
  ['fcvtms', [2, 0], 'floor', true],
  ['fcvtmu', [2, 1], 'floor', false],
])
  add(
    name,
    'RF FF',
    'x0, d1',
    it`Trasforma un numero in un intero ${sign ? it`con segno` : it`senza segno`}: ${{ trunc: it`la parte dopo la virgola si perde`, near: it`il più vicino`, away: it`il più vicino; a metà strada, il più lontano dallo zero`, ceil: it`arrotonda verso l’alto`, floor: it`arrotonda verso il basso` }[how]}.`,
    { to: code, how, sign },
  );
export const NAMES = Object.keys(T);
export const vector = name => (Object.hasOwn(T, name) ? T[name] : null);
