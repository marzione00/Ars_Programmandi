// A value of the program bit by bit.
import { el } from '../../../common/dom.mjs';
import { LOCALE, it, quoted, word } from '../../../common/i18n.mjs';
import { real } from '../../asm/values.mjs';
import { groups, hex, meaning, represent } from '../bits.mjs';
import { facts } from './pieces.mjs';

// 2^−4 is written with its exponent above.
const powers = text =>
  text
    .split(/(\d+\^−?\d+)/)
    .map(part => {
      const found = /^(\d+)\^(−?\d+)$/.exec(part);
      return found ? [found[1], el('sup', {}, found[2])] : part;
    })
    .flat();
// What can be looked at now: [name, item, title of the sequence that contains it], the ones of the step first.
function observable(lens) {
  if (lens.machine) {
    const { machine, processor } = lens;
    const past = machine.last?.regs;
    const { floats } = machine.arch;
    const there = processor.names.filter((_, r) => r < floats || machine.program.floating);
    const place = name => processor.names.indexOf(name);
    const changed = there.filter(
      name => past && past[place(name)] !== machine.regs[place(name)] && place(name) !== processor.sp,
    );
    const names = [...changed, ...there.filter(name => !changed.includes(name))];
    return {
      fresh: changed,
      all: names.map(name => {
        const r = place(name);
        return [
          name,
          {
            register: machine.regs[r],
            ...(r >= floats ? { point: machine.wide[r - floats] === 4 ? 4 : 8 } : {}),
          },
        ];
      }),
    };
  }
  const { recording, n } = lens.view;
  const state = recording.state(n);
  const before = n > recording.first ? recording.state(n - 1) : null;
  const all = [];
  const fresh = [];
  const top = state.stack.at(-1);
  const frames = [top, ...state.stack.filter(frame => frame !== top && frame.kind === 'file')].filter(
    Boolean,
  );
  const can = (item, title) => represent(item, lens.language, title);
  for (const frame of frames) {
    for (const item of frame.vars) {
      const old = before?.stack
        .find(({ id }) => id === frame.id)
        ?.vars.find(({ label }) => label === item.label);
      if (can(item) && !all.some(([name]) => name === item.label)) {
        all.push([item.label, item]);
        if (!old || old.text !== item.text || old.exact !== item.exact) fresh.push(item.label);
      }
      const object = item.ref && state.heap.get(item.ref);
      if (object && ['sequenza', 'campi'].includes(object.form) && item.label !== 'this' && all.length < 80) {
        object.items.slice(0, 12).forEach((part, k) => {
          if (!can(part, object.title)) return;
          const name =
            object.form === 'campi'
              ? `${item.label}${lens.language === 'r' ? '$' : '.'}${part.label}`
              : object.items.length === 1 && !part.label
                ? `*${item.label}`
                : `${item.label}[${part.label || k}]`;
          const was = before?.heap.get(object.id)?.items[k];
          if (all.some(([known]) => known === name)) return;
          all.push([name, part, object.title]);
          if (before && (!was || was.text !== part.text)) fresh.push(name);
        });
      }
    }
  }
  // What the step has computed, when no variable keeps it.
  const last = lens.step?.values.findLast(item => can(item));
  if (last) all.push([it`risultato del passaggio`, last]);
  return { fresh: last ? [...fresh, it`risultato del passaggio`] : fresh, all };
}
export function bitsView(lens) {
  const { fresh, all } = observable(lens);
  if (!all.length)
    return el(
      'p',
      { class: 'lens-note' },
      it`Qui compare come sta in memoria un valore del programma: un numero, un carattere, un testo. Per ora non ce n’è nessuno.`,
    );
  // Without a choice, the value that has just changed; otherwise the last one seen.
  const known = name => all.some(item => item[0] === name);
  const name =
    lens.value && known(lens.value)
      ? lens.value
      : (fresh.find(known) ?? (known(lens.seen) ? lens.seen : all[0][0]));
  lens.seen = name;
  const [, item, title] = all.find(item => item[0] === name);
  const value = representation(lens, item, title);
  // As the program would write it.
  const seen = item.point ? real(item.register, item.point) : item.exact || item.text;
  const parts = { testo: textParts, libero: longIntegerParts }[value.kind] ?? wordParts;
  return [
    el('div', { class: 'lens-choice' }, lens.title(name), el('label', {}, it`Mostra `, valueMenu(lens, all))),
    ...parts(value, { lens, item, name, seen }),
  ];
}
function valueMenu(lens, all) {
  const select = el(
    'select',
    {
      'aria-label': it`Valore da osservare`,
      onchange: () => {
        lens.value = select.value;
        lens.fill();
        lens.body.querySelector('select')?.focus();
      },
    },
    el('option', { value: '', selected: !lens.value }, it`segui il programma`),
    ...all.map(([label]) => el('option', { value: label, selected: label === lens.value }, label)),
  );
  return select;
}
// The value of a variable, or of a register: a number with the point, or 64 bits that can be read in many ways.
function representation(lens, item, title) {
  if (item.point) {
    const text = real(item.register, item.point).replace('−', '-').replace('∞', 'Infinity');
    return represent({ text, type: item.point === 4 ? 'f32' : 'f64' }, 'cpp');
  }
  if (item.register === undefined) return represent(item, lens.language, title);
  return {
    kind: 'intero',
    size: 64,
    signed: true,
    type: it`registro a 64 bit`,
    bits: item.register,
    value: BigInt.asIntN(64, item.register),
  };
}

// ---- A text: its characters, with their numbers and their bytes
function textParts(value) {
  return [
    facts([[it`Tipo`, value.type]]),
    el('p', {}, ...powers(meaning(value))),
    value.characters.length ? characterTable(value.characters.slice(0, 24)) : null,
  ];
}
const INVISIBLE = { ' ': it`spazio`, '\n': it`a capo`, '\t': it`tabulazione` };
function characterTable(characters) {
  const titles = [it`Carattere`, it`Numero`, it`Byte in UTF-8`];
  return el(
    'table',
    { class: 'data under' },
    el('thead', {}, el('tr', {}, ...titles.map(text => el('th', { scope: 'col' }, text)))),
    el(
      'tbody',
      {},
      ...characters.map(({ char, code, bytes }) =>
        el(
          'tr',
          {},
          el('th', { scope: 'row' }, char.trim() ? char : (INVISIBLE[char] ?? it`invisibile`)),
          el('td', {}, `${code} (U+${code.toString(16).toUpperCase().padStart(4, '0')})`),
          el('td', { class: 'value' }, bytes.map(byte => byte.toString(2).padStart(8, '0')).join(' ')),
        ),
      ),
    ),
  );
}

// ---- An integer of Python, with as many digits as it needs
function longIntegerParts(value, { seen }) {
  const negative = value.value < 0n;
  const size = negative ? -value.value : value.value;
  const digits = size.toString(2);
  const wide = digits.padStart(Math.ceil(digits.length / 8) * 8, '0');
  return [
    facts([
      [it`Tipo`, 'int'],
      [it`Valore`, seen],
      [it`Esadecimale`, (negative ? '−' : '') + '0x' + size.toString(16).toUpperCase()],
      [it`Cifre binarie`, String(digits.length)],
    ]),
    negative
      ? el(
          'p',
          { class: 'lens-note' },
          it`Le cifre sono quelle del numero senza segno: il segno è conservato a parte.`,
        )
      : null,
    bitGrid([['valore', wide]], wide.length),
    el('p', {}, ...powers(meaning(value))),
  ];
}

// ---- A number with a fixed size: an integer, a character, a number with the point, a register
function wordParts(value, { lens, item, name, seen }) {
  const bytes = value.size / 8;
  const plain = item.register === undefined || item.point;
  const inMemory = bytes > 1 && (lens.language === 'cpp' || lens.machine);
  const order = Array.from({ length: bytes }, (_, k) =>
    ((value.bits >> BigInt(8 * k)) & 255n).toString(16).padStart(2, '0').toUpperCase(),
  ).join(' ');
  return [
    facts([
      [it`Tipo`, `${value.type}, ${bytes === 1 ? it`un byte` : bytes + it` byte`}`],
      ...(plain ? [[it`Valore`, seen]] : readings(item.register)),
      [it`Esadecimale`, hex(value.bits, value.size)],
      ...(inMemory ? [[it`Byte in memoria`, order]] : []),
    ]),
    bitGrid(groups(value), value.size),
    value.kind === 'reale'
      ? el(
          'ul',
          { class: 'bit-key' },
          ...['segno', 'esponente', 'mantissa'].map(key => el('li', { class: 'bits-' + key }, word(key))),
        )
      : null,
    el('p', {}, ...powers(plain ? meaning(value, seen) : registerText(lens, value, name))),
    item.point ? el('p', { class: 'lens-note' }, registerText(lens, { value: 0n }, name)) : null,
    inMemory
      ? el(
          'p',
          { class: 'lens-note' },
          it`In memoria i byte cominciano dal meno significativo: è l’ordine detto little endian.`,
        )
      : null,
  ];
}
function readings(value) {
  const bytes = Array.from({ length: 8 }, (_, k) => Number((value >> BigInt(8 * k)) & 255n));
  const text = bytes.slice(0, Math.max(...bytes.map((byte, k) => (byte ? k + 1 : 0))));
  const shown =
    text.length && text.every(byte => byte >= 32 && byte < 127)
      ? text.map(byte => String.fromCharCode(byte)).join('')
      : '';
  return [
    [it`Con segno`, BigInt.asIntN(64, value).toLocaleString(LOCALE).replace('-', '−')],
    [it`Senza segno`, value.toLocaleString(LOCALE)],
    ...(shown ? [[it`Come testo`, quoted(shown)]] : []),
  ];
}
function registerText(lens, value, name) {
  const { signs, parts } = lens.processor;
  return value.value < 0n
    ? it`Il primo bit è 1: letto con segno il numero è negativo, letto senza segno è molto grande. I bit sono gli stessi: la scelta spetta alle istruzioni, per esempio ${signs}.`
    : parts(name);
}
// The bits, a byte at a time, with the hexadecimal digits below.
function bitGrid(parts, size) {
  const bits = parts.flatMap(([name, text]) => [...text].map(bit => [name, bit]));
  const bytes = [];
  for (let k = 0; k < size; k += 8) bytes.push(bits.slice(k, k + 8));
  return el(
    'div',
    { class: 'bit-grid', 'aria-hidden': 'true' },
    ...bytes.map(byte =>
      el(
        'span',
        { class: 'bit-byte' },
        el(
          'span',
          {},
          ...byte.map(([name, bit]) => el('i', { class: `bits-${name}${bit === '1' ? ' one' : ''}` }, bit)),
        ),
        el(
          'small',
          {},
          parseInt(byte.map(([, bit]) => bit).join(''), 2)
            .toString(16)
            .toUpperCase()
            .padStart(2, '0'),
        ),
      ),
    ),
  );
}
