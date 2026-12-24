// The levels of the memory: where the data of the step have been found.
import { el } from '../../../common/dom.mjs';
import { LOCALE, both, it } from '../../../common/i18n.mjs';
import { LEVELS, areaOf } from '../levels.mjs';
import { count, cut } from './pieces.mjs';

export function memoryView(lens) {
  const { language, machine, known } = lens;
  const done = lens.accesses();
  const { memory, step } = done;
  const name = block => (known ? both('da 0x', 'from 0x') + (block * 64n).toString(16) : areaOf(block));
  const share = n => `${Math.round((100 * n) / memory.total)}%`;
  lens.drawings.cache.show({ memory, step, name, code: Boolean(machine) });
  const rows = step.slice(0, 10);
  const text = [
    lens.title(it`I livelli della memoria`),
    rows.length
      ? el(
          'table',
          { class: 'data under accesses' },
          el(
            'tbody',
            {},
            ...rows.map(({ what, write, level, cycles }) =>
              el(
                'tr',
                {},
                el('th', { scope: 'row' }, el('span', {}, write ? it`scrive ` : it`legge `), cut(what, 40)),
                el('td', {}, level === 3 ? it`arriva dalla RAM` : it`trovato in ` + LEVELS[level].name),
                el('td', { class: 'value' }, count(cycles, it`un ciclo`, it`cicli`)),
              ),
            ),
          ),
        )
      : el(
          'p',
          {},
          done.at === done.first
            ? it`Qui si vede dove vengono trovati i dati che il programma legge e scrive. Premi Passo o Al rallentatore.`
            : it`Questo passaggio non legge e non scrive variabili del programma.`,
        ),
    step.length > rows.length
      ? el('p', { class: 'lens-note' }, it`Altri ${step.length - rows.length} accessi non sono elencati.`)
      : null,
  ];
  if (memory.total) {
    text.push(
      el(
        'p',
        {},
        it`${done.first ? it`Dal passaggio ${done.first.toLocaleString(LOCALE)}, ` : it`Fin qui `}${count(memory.total, it`un accesso`, it`accessi`)} e ${count(memory.cycles, it`un ciclo`, it`cicli`)} di attesa, in media ${(memory.cycles / memory.total).toLocaleString(LOCALE, { maximumFractionDigits: 1 })} per accesso. Senza cache sarebbero ${LEVELS[3].cycles} ogni volta.`,
      ),
      el(
        'table',
        { class: 'data under counts found' },
        el(
          'tbody',
          {},
          ...LEVELS.map(({ name }, k) =>
            el(
              'tr',
              {},
              el('th', { scope: 'row' }, name),
              el(
                'td',
                { class: 'times' },
                el('span', {}, share(memory.found[k])),
                lens.meter(memory.found[k] / memory.total, k < 3 ? 'hit' : ''),
              ),
              el('td', { class: 'value' }, memory.found[k].toLocaleString(LOCALE)),
            ),
          ),
        ),
      ),
      memory.returned
        ? el(
            'p',
            {},
            memory.returned === 1
              ? it`Un blocco modificato è tornato nella RAM uscendo dalla cache.`
              : it`${memory.returned.toLocaleString(LOCALE)} blocchi modificati sono tornati nella RAM uscendo dalla cache.`,
          )
        : null,
    );
  }
  text.push(
    el(
      'p',
      { class: 'lens-note' },
      it`Il funzionamento è quello di un processore reale, con cache in miniatura perché anche un programma breve le riempia: ${LEVELS.slice(
        0,
        3,
      )
        .map(({ name, rows }) => it`${rows} blocchi in ${name}`)
        .join(
          ', ',
        )}. In un processore attuale L1 ne contiene centinaia, L2 decine di migliaia, L3 centinaia di migliaia.${known ? '' : { python: it` Python non mostra gli indirizzi: qui gli oggetti stanno uno dopo l’altro nell’ordine in cui nascono, con le dimensioni che hanno in CPython, dove ogni numero è un oggetto a parte.`, java: it` Java non mostra gli indirizzi: qui gli oggetti stanno uno dopo l’altro nell’ordine in cui nascono, con le dimensioni che hanno in HotSpot.`, r: it` R non mostra gli indirizzi: qui i vettori stanno uno dopo l’altro nell’ordine in cui nascono, con le dimensioni che hanno in memoria.` }[language]}`,
    ),
    lens.link('livelli'),
  );
  return [lens.drawings.cache.node, el('div', { class: 'lens-text' }, ...text.filter(Boolean))];
}
