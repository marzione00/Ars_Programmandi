// The operating system and the exceptions.
import { el } from '../../../common/dom.mjs';
import { LOCALE, it } from '../../../common/i18n.mjs';
import { cut } from './pieces.mjs';

export function systemView(lens) {
  const { called } = lens;
  const { events, counts } = called;
  const source = lens.machine
    ? lens.processor.bare(
        (lens.machine.status === 'errore' ? lens.machine.instruction : lens.machine.last?.instruction)
          ?.source ?? '',
      )
    : lens.statement
      ? lens.view.recording.source(lens.statement)
      : '';
  lens.drawings.sistema.show({ ...called, source });
  const title = events.some(({ type }) => type === 'errore')
    ? it`Un’eccezione del linguaggio`
    : events.some(({ type }) => type === 'eccezione')
      ? it`Un’eccezione del processore`
      : events.some(({ type }) => type === 'chiamata')
        ? events.filter(({ type }) => type === 'chiamata').length > 1
          ? it`Più chiamate di sistema`
          : it`Una chiamata di sistema`
        : it`Il sistema operativo`;
  const listed = [...counts].map(([name, n]) => `${name} ${n.toLocaleString(LOCALE)}`);
  const total = [...counts.values()].reduce((sum, n) => sum + n, 0);
  return [
    lens.drawings.sistema.node,
    el(
      'div',
      { class: 'lens-text' },
      lens.title(title),
      ...events.flatMap(({ line, before, said, type, name, message }) => [
        line
          ? el('p', { class: 'call-line' }, el('code', {}, line))
          : type === 'errore'
            ? el(
                'p',
                { class: 'call-line' },
                el('code', {}, [name, cut(message, 80)].filter(Boolean).join(': ')),
              )
            : null,
        el('p', {}, before ? before + ' ' : '', said),
      ]),
      total
        ? el(
            'p',
            { class: 'lens-note' },
            it`Chiamate di sistema fin qui: ${listed.join(', ')}. Le righe sono scritte come le elenca strace su Linux, con un processore ${lens.processor?.architecture ?? 'x86-64'}; nel laboratorio il ruolo del kernel è svolto dal browser.`,
          )
        : null,
      lens.link('sistema'),
    ),
  ];
}
