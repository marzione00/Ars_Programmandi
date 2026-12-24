// The work done so far: lines, computations, accesses.
import { el } from '../../../common/dom.mjs';
import { LOCALE, both, it, word } from '../../../common/i18n.mjs';
import { count, cut } from './pieces.mjs';

export function workView(lens) {
  const work = lens.machine
    ? lens.effort.read(lens.machine)
    : lens.effort.read(lens.view.recording, lens.view.n);
  const steps = work.at - work.first;
  const lines = [...work.lines].sort((a, b) => b[1] - a[1]);
  const most = lines[0]?.[1] ?? 1;
  const unit = lens.machine ? it`istruzioni` : it`passaggi`;
  if (!steps)
    return el(
      'p',
      { class: 'lens-note' },
      it`Qui si contano le righe eseguite, i calcoli, le letture e le scritture. Il conto parte dal primo passaggio.`,
    );
  const source = key => {
    const at = key.lastIndexOf(':');
    const line = Number(key.slice(at + 1));
    if (lens.machine)
      return lens.processor.bare(
        lens.machine.program.instructions.find(item => item.line === line)?.source ?? '',
      );
    return (lens.view.recording.sources.get(key.slice(0, at)) ?? '').split('\n')[line - 1]?.trim() ?? '';
  };
  const kinds = [...work.kinds].sort((a, b) => b[1] - a[1]);
  return [
    lens.title(it`Il lavoro fatto fin qui`),
    el(
      'p',
      {},
      it`${work.first ? it`Dal passaggio ${work.first.toLocaleString(LOCALE)}, ` : ''}${count(steps, lens.machine ? it`un’istruzione` : it`un passaggio`, unit)} su ${count(lines.length, it`una riga`, it`righe diverse`)}${work.calls ? it`, ${count(work.calls, it`una chiamata`, it`chiamate`)} di funzione` : ''}${work.deepest > 1 ? it`, fino a ${work.deepest} riquadri nello stack` : ''}.`,
    ),
    kinds.length
      ? el(
          'dl',
          { class: 'bit-facts work-kinds' },
          ...kinds.flatMap(([name, n]) => [el('dt', {}, word(name)), el('dd', {}, n.toLocaleString(LOCALE))]),
        )
      : null,
    el(
      'table',
      { class: 'data under counts' },
      el('caption', {}, it`Righe eseguite più volte`),
      el(
        'tbody',
        {},
        ...lines
          .slice(0, 6)
          .map(([key, n]) =>
            el(
              'tr',
              {},
              el('th', { scope: 'row' }, both('riga ', 'line ') + key.slice(key.lastIndexOf(':') + 1)),
              el(
                'td',
                { class: 'times' },
                el('span', {}, count(n, it`una volta`, it`volte`)),
                lens.meter(n / most),
              ),
              el('td', { class: 'value' }, cut(source(key), 44)),
            ),
          ),
      ),
    ),
    el(
      'p',
      { class: 'lens-note' },
      it`Il tempo di un programma dipende soprattutto dalle righe ripetute più volte: è lì che conviene cercare un modo più breve.`,
    ),
  ];
}
