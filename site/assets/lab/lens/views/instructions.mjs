// The instructions below a line: those of a virtual machine or of a processor, down to the machine code.
import { el } from '../../../common/dom.mjs';
import { it } from '../../../common/i18n.mjs';
import { MACHINES, explain, linesOf } from '../code.mjs';
import { cut } from './pieces.mjs';

const ROWS = 40;
export function instructionsView(lens) {
  if (lens.machine) return machineCode(lens);
  const { recording } = lens.view;
  const { title, text } = MACHINES[lens.language];
  const head = [lens.title(title), el('p', { class: 'lens-note' }, text)];
  if (!lens.askedFor || lens.askedFor !== recording.sources) {
    lens.askedFor = recording.sources;
    lens.translated = null;
    const asked = lens.askedFor;
    lens
      .translate(recording)
      .then(
        code => {
          if (asked === lens.askedFor) lens.translated = code;
        },
        error => {
          if (asked === lens.askedFor) lens.translated = { error: String(error?.message ?? error) };
        },
      )
      .finally(() => {
        if (asked === lens.askedFor && lens.open === 'istruzioni') lens.fill();
      });
  }
  if (!lens.translated) return [...head, el('p', {}, it`Preparo le istruzioni del programma…`)];
  if (lens.translated.error)
    return [...head, el('p', {}, it`Le istruzioni non sono disponibili: ` + lens.translated.error)];
  const { statement } = lens;
  const next = statement ?? recording.following(lens.view.n);
  // A function of Python, Java or R begins without instructions of its own; one of C++ prepares its frame.
  const quiet = lens.step?.event === 'entra' && lens.language !== 'cpp';
  if (!next) return [...head, el('p', {}, it`Premi Passo: qui compaiono le istruzioni della riga eseguita.`)];
  const blocks = quiet
    ? []
    : typeof lens.translated.of === 'function'
      ? lens.translated.of(next)
      : linesOf(
          lens.translated,
          next,
          ![
            'For',
            'ForRange',
            'While',
            'If',
            'DoWhile',
            'FunctionDef',
            'FunctionDecl',
            'ClassDef',
            'With',
            'Try',
            'TryStar',
            'Except',
            'Match',
            'Switch',
          ].includes(next.kind),
        );
  const total = blocks.reduce((sum, { rows }) => sum + rows.length, 0);
  const line = el(
    'p',
    { class: 'lens-line' },
    statement ? '' : it`Prossima riga: `,
    el('code', {}, cut(recording.source(next), 70)),
    total ? ` ${total === 1 ? it`diventa un’istruzione` : it`diventa ${total} istruzioni`}` : '',
  );
  if (!total)
    return [
      ...head,
      line,
      el(
        'p',
        {},
        quiet
          ? it`L’inizio di una funzione non produce istruzioni proprie: il riquadro lo prepara l’istruzione che chiama.`
          : it`Questa riga non produce istruzioni proprie.`,
      ),
    ];
  let left = ROWS;
  return [
    ...head,
    line,
    ...blocks.map(({ title: name, rows }) => {
      const shown = rows.slice(0, Math.max(0, left));
      left -= rows.length;
      return shown.length
        ? el(
            'table',
            { class: 'data under' },
            name && blocks.length > 1 ? el('caption', {}, it`In ` + name) : null,
            el(
              'tbody',
              {},
              ...shown.map(([, , op, argument]) =>
                el(
                  'tr',
                  {},
                  el(
                    'th',
                    { scope: 'row' },
                    op,
                    argument ? el('span', { class: 'operand' }, ' ' + cut(argument, 34)) : null,
                  ),
                  el('td', {}, explain(lens.language, op, argument)),
                ),
              ),
            ),
          )
        : null;
    }),
    total > ROWS
      ? el('p', { class: 'lens-note' }, it`Altre ${total - ROWS} istruzioni non sono mostrate.`)
      : null,
  ];
}
// The machine code of the instruction, divided in its fields.
function machineCode(lens) {
  const { machine, processor } = lens;
  const i =
    (machine.status === 'errore' ? null : machine.last?.instruction) ??
    machine.instruction ??
    machine.program.instructions[0];
  const { title, text } = MACHINES.processore;
  const size = Number(i.next - i.address);
  const { cells, rows, note } = processor.anatomy(i);
  return [
    lens.title(title),
    el('p', { class: 'lens-note' }, text),
    el(
      'p',
      { class: 'lens-line' },
      el('code', {}, processor.bare(i.source)),
      it` ${size === 1 ? it`occupa un byte` : it`occupa ${size} byte`} dall’indirizzo 0x${i.address.toString(16)}`,
    ),
    el(
      'div',
      { class: 'byte-row', 'aria-hidden': 'true' },
      ...cells.map(([above, below, tint]) =>
        el('span', { class: 'byte field-' + tint }, el('b', {}, above), el('small', {}, below)),
      ),
    ),
    el(
      'table',
      { class: 'data under' },
      el(
        'tbody',
        {},
        ...rows.map(([name, value, tint, meaning]) =>
          el(
            'tr',
            {},
            el(
              'th',
              { scope: 'row', class: 'field-' + tint },
              name,
              el('span', { class: 'operand' }, ' ' + value),
            ),
            el('td', {}, meaning),
          ),
        ),
      ),
    ),
    el('p', { class: 'lens-note' }, note),
  ];
}
