// Numbers with the point on x86-64: the registers xmm, 16 bytes each, and the instructions that work on one number
// (scalar, ss and sd) or on all those that a register holds (packed, ps and pd, and the integer ones). Here is the
// table of the instructions; vector-code.mjs writes their machine code, vector-run.mjs executes them and
// vector-story.mjs tells them. The rest of the simulator only knows that they exist.
import { it } from '../../common/i18n.mjs';

export const FIRST = 16;
export const VECTORS = new Map(
  Array.from({ length: 16 }, (_, k) => [
    'xmm' + k,
    { kind: 'reg', vector: true, reg: FIRST + k, size: 16, name: 'xmm' + k },
  ]),
);

// prefix, operation bytes, shapes (v register xmm, w the same or memory, r register, x register or memory, m memory,
// i number), size: bytes of the operand in memory, unit: bytes of each number (0: only bits), one: a single number.
const T = {};
const add = (name, prefix, code, shape, size, unit, one, text, extra = {}) => {
  T[name] = {
    name,
    prefix,
    code: [0x0f, ...[code].flat()],
    shape,
    size,
    unit,
    one,
    text,
    family: 'vector',
    group: it`Virgola mobile`,
    ...extra,
  };
};
const KINDS = [
  ['ss', 0xf3, 4, 4, true, it`numeri a precisione singola`],
  ['sd', 0xf2, 8, 8, true, it`numeri a precisione doppia`],
  ['ps', null, 16, 4, false, it`quattro numeri a precisione singola, tutti insieme`],
  ['pd', 0x66, 16, 8, false, it`due numeri a precisione doppia, tutti insieme`],
];
for (const [name, code, verb] of [
  ['add', 0x58, it`Somma`],
  ['mul', 0x59, it`Moltiplica`],
  ['sub', 0x5c, it`Sottrae dal primo il secondo:`],
  ['min', 0x5d, it`Conserva il minore fra`],
  ['div', 0x5e, it`Divide il primo per il secondo:`],
  ['max', 0x5f, it`Conserva il maggiore fra`],
  ['sqrt', 0x51, it`Calcola la radice quadrata del secondo operando:`],
])
  for (const [end, prefix, size, unit, one, what] of KINDS)
    add(name + end, prefix, code, 'vw', size, unit, one, `${verb} ${what}.`, { does: name });
for (const [name, code, does] of [
  ['and', 0x54, 'AND'],
  ['andn', 0x55, it`AND con il primo invertito`],
  ['or', 0x56, 'OR'],
  ['xor', 0x57, 'XOR'],
])
  for (const [end, prefix] of [
    ['ps', null],
    ['pd', 0x66],
  ])
    add(
      name + end,
      prefix,
      code,
      'vw',
      16,
      0,
      false,
      it`${does} fra tutti i bit dei due registri.${name === 'xor' ? it` Un registro con sé stesso dà zero.` : ''}`,
      { does: name },
    );
for (const [name, code] of [
  ['pand', 0xdb],
  ['pandn', 0xdf],
  ['por', 0xeb],
  ['pxor', 0xef],
])
  add(
    name,
    0x66,
    code,
    'vw',
    16,
    0,
    false,
    it`${name.slice(1).toUpperCase()} fra tutti i bit dei due registri.${name === 'pxor' ? it` Un registro con sé stesso dà zero: è il modo più breve per azzerarlo.` : ''}`,
    { does: { pand: 'and', pandn: 'andn', por: 'or', pxor: 'xor' }[name] },
  );
for (const [name, code, size, does] of [
  ['paddb', 0xfc, 1, '+'],
  ['paddw', 0xfd, 2, '+'],
  ['paddd', 0xfe, 4, '+'],
  ['paddq', 0xd4, 8, '+'],
  ['psubb', 0xf8, 1, '-'],
  ['psubw', 0xf9, 2, '-'],
  ['psubd', 0xfa, 4, '-'],
  ['psubq', 0xfb, 8, '-'],
  ['pmullw', 0xd5, 2, '*'],
  ['pcmpeqb', 0x74, 1, '=='],
  ['pcmpeqw', 0x75, 2, '=='],
  ['pcmpeqd', 0x76, 4, '=='],
  ['pcmpgtb', 0x64, 1, '>'],
  ['pcmpgtw', 0x65, 2, '>'],
  ['pcmpgtd', 0x66, 4, '>'],
])
  add(
    name,
    0x66,
    code,
    'vw',
    16,
    size,
    false,
    it`${{ '+': it`Somma`, '-': it`Sottrae`, '*': it`Moltiplica`, '==': it`Confronta, uguali o no,`, '>': it`Confronta, maggiore o no,` }[does]} i ${16 / size} interi da ${size * 8} bit dei due registri.`,
    { integer: does },
  );
add(
  'pmulld',
  0x66,
  [0x38, 0x40],
  'vw',
  16,
  4,
  false,
  it`Moltiplica i quattro interi da 32 bit dei due registri.`,
  { integer: '*' },
);
for (const [end, prefix, unit] of [
  ['ss', null, 4],
  ['sd', 0x66, 8],
])
  for (const [name, code] of [
    ['ucomi', 0x2e],
    ['comi', 0x2f],
  ])
    add(
      name + end,
      prefix,
      code,
      'vw',
      unit,
      unit,
      true,
      it`Confronta due numeri e scrive l’esito nei flag, come un confronto senza segno: dopo si usano ja, jb, je.`,
      { compares: true },
    );
for (const [end, prefix, unit] of [
  ['ss', 0xf3, 4],
  ['sd', 0xf2, 8],
]) {
  add(
    'cvtsi2' + end,
    prefix,
    0x2a,
    'vx',
    0,
    unit,
    true,
    it`Trasforma un intero in un numero ${unit === 4 ? it`a precisione singola` : it`a precisione doppia`}.`,
    { from: 'int' },
  );
  add(
    'cvtt' + end + '2si',
    prefix,
    0x2c,
    'rw',
    unit,
    unit,
    true,
    it`Trasforma un numero in un intero: la parte dopo la virgola si perde.`,
    { to: 'int', round: 'trunc' },
  );
  add(
    'cvt' + end + '2si',
    prefix,
    0x2d,
    'rw',
    unit,
    unit,
    true,
    it`Trasforma un numero nell’intero più vicino.`,
    { to: 'int', round: 'near' },
  );
  add(
    'mov' + end,
    prefix,
    [0x10],
    'vw mv',
    unit,
    unit,
    true,
    it`Copia un numero ${unit === 4 ? it`a precisione singola, 4 byte` : it`a precisione doppia, 8 byte`}.`,
    { copies: true, back: 0x11 },
  );
}
add('cvtss2sd', 0xf3, 0x5a, 'vw', 4, 8, true, it`Trasforma un numero da precisione singola a doppia.`, {
  from: 'single',
});
add(
  'cvtsd2ss',
  0xf2,
  0x5a,
  'vw',
  8,
  4,
  true,
  it`Trasforma un numero da precisione doppia a singola: può perdere cifre.`,
  { from: 'double' },
);
add('cvtps2pd', null, 0x5a, 'vw', 8, 8, false, it`Trasforma due numeri da precisione singola a doppia.`, {
  lanes: 's2d',
});
add('cvtpd2ps', 0x66, 0x5a, 'vw', 16, 4, false, it`Trasforma due numeri da precisione doppia a singola.`, {
  lanes: 'd2s',
});
add(
  'cvtdq2ps',
  null,
  0x5b,
  'vw',
  16,
  4,
  false,
  it`Trasforma quattro interi in numeri a precisione singola.`,
  { lanes: 'i2s' },
);
add(
  'cvttps2dq',
  0xf3,
  0x5b,
  'vw',
  16,
  4,
  false,
  it`Trasforma quattro numeri in interi: la parte dopo la virgola si perde.`,
  { lanes: 's2i' },
);
add('cvtdq2pd', 0xf3, 0xe6, 'vw', 8, 8, false, it`Trasforma due interi in numeri a precisione doppia.`, {
  lanes: 'i2d',
});
for (const [name, prefix, code, back, unit] of [
  ['movaps', null, 0x28, 0x29, 4],
  ['movapd', 0x66, 0x28, 0x29, 8],
  ['movups', null, 0x10, 0x11, 4],
  ['movupd', 0x66, 0x10, 0x11, 8],
  ['movdqa', 0x66, 0x6f, 0x7f, 0],
  ['movdqu', 0xf3, 0x6f, 0x7f, 0],
])
  add(
    name,
    prefix,
    code,
    'vw mv',
    16,
    unit,
    false,
    it`Copia tutti i 16 byte di un registro xmm.${/^mov(?:a|dqa)/.test(name) ? it` In memoria l’indirizzo deve essere un multiplo di 16.` : ''}`,
    { copies: true, back, aligned: /^mov(?:a|dqa)/.test(name) },
  );
add(
  'movd',
  0x66,
  0x6e,
  'vx xv',
  4,
  0,
  true,
  it`Copia 32 bit fra un registro ordinario e uno xmm, senza trasformarli.`,
  { bits: true },
);
add(
  'movq',
  0x66,
  0x6e,
  'vr rv vw mv',
  8,
  0,
  true,
  it`Copia 64 bit fra un registro ordinario, la memoria e un registro xmm, senza trasformarli.`,
  { bits: true },
);
add('unpcklps', null, 0x14, 'vw', 16, 4, false, it`Intreccia i due numeri bassi dei due registri.`, {
  weave: [0, 4, 1, 5],
});
add('unpckhps', null, 0x15, 'vw', 16, 4, false, it`Intreccia i due numeri alti dei due registri.`, {
  weave: [2, 6, 3, 7],
});
add('unpcklpd', 0x66, 0x14, 'vw', 16, 8, false, it`Mette insieme i numeri bassi dei due registri.`, {
  weave: [0, 2],
});
add('unpckhpd', 0x66, 0x15, 'vw', 16, 8, false, it`Mette insieme i numeri alti dei due registri.`, {
  weave: [1, 3],
});
add(
  'movlhps',
  null,
  0x16,
  'vv',
  16,
  8,
  false,
  it`Copia la metà bassa del secondo registro in quella alta del primo.`,
  { weave: [0, 2] },
);
add(
  'movhlps',
  null,
  0x12,
  'vv',
  16,
  8,
  false,
  it`Copia la metà alta del secondo registro in quella bassa del primo.`,
  { weave: [3, 1] },
);
for (const [name, code, unit, weave] of [
  ['punpcklbw', 0x60, 1, [0, 16, 1, 17, 2, 18, 3, 19, 4, 20, 5, 21, 6, 22, 7, 23]],
  ['punpcklwd', 0x61, 2, [0, 8, 1, 9, 2, 10, 3, 11]],
  ['punpckldq', 0x62, 4, [0, 4, 1, 5]],
  ['punpcklqdq', 0x6c, 8, [0, 2]],
  ['punpckhbw', 0x68, 1, [8, 24, 9, 25, 10, 26, 11, 27, 12, 28, 13, 29, 14, 30, 15, 31]],
  ['punpckhwd', 0x69, 2, [4, 12, 5, 13, 6, 14, 7, 15]],
  ['punpckhdq', 0x6a, 4, [2, 6, 3, 7]],
  ['punpckhqdq', 0x6d, 8, [1, 3]],
])
  add(name, 0x66, code, 'vw', 16, unit, false, it`Intreccia gli elementi dei due registri.`, {
    weave,
    whole: true,
  });
// Half of a register from and to the memory: at says which one.
for (const [name, prefix, code, at] of [
  ['movlpd', 0x66, 0x12, 0],
  ['movhpd', 0x66, 0x16, 1],
  ['movlps', null, 0x12, 0],
  ['movhps', null, 0x16, 1],
])
  add(
    name,
    prefix,
    code,
    'vm mv',
    8,
    8,
    false,
    it`Copia 8 byte fra la memoria e la metà ${at ? it`alta` : it`bassa`} di un registro xmm; l’altra metà resta com’è.`,
    { half: at, back: code + 1 },
  );
add('haddps', 0xf2, 0x7c, 'vw', 16, 4, false, it`Somma a due a due i numeri vicini di ciascun registro.`, {
  pairs: true,
});
add('haddpd', 0x66, 0x7c, 'vw', 16, 8, false, it`Somma i due numeri di ciascun registro.`, { pairs: true });
add(
  'shufps',
  null,
  0xc6,
  'vwi',
  16,
  4,
  false,
  it`Sceglie quattro numeri fra quelli dei due registri, secondo i bit dell’ultimo operando.`,
  { pick: true },
);
add(
  'pshufd',
  0x66,
  0x70,
  'vwi',
  16,
  4,
  false,
  it`Copia quattro numeri nell’ordine scelto dall’ultimo operando.`,
  { pick: true },
);
add(
  'roundsd',
  0x66,
  [0x3a, 0x0b],
  'vwi',
  8,
  8,
  true,
  it`Arrotonda: 0 al più vicino, 1 verso il basso, 2 verso l’alto, 3 verso lo zero.`,
  { rounds: true },
);
add(
  'roundss',
  0x66,
  [0x3a, 0x0a],
  'vwi',
  4,
  4,
  true,
  it`Arrotonda: 0 al più vicino, 1 verso il basso, 2 verso l’alto, 3 verso lo zero.`,
  { rounds: true },
);

export const NAMES = Object.keys(T);
// movsd without operands is an instruction on strings.
export const vector = (name, operands) =>
  Object.hasOwn(T, name) && (operands || name !== 'movsd') ? T[name] : null;
