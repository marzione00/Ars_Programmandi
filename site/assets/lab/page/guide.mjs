// The list of commands and keys beside the files.
import { $, el, scrollable } from '../../common/dom.mjs';
import { both, it } from '../../common/i18n.mjs';
import { BESIDE } from '../languages/index.mjs';
import { lab, language } from './state.mjs';

// Another page for the same language, where there is one.
export const beside = () =>
  language.aside
    ? [
        el('h3', {}, language.aside.title),
        el('p', {}, language.aside.text),
        el('a', { class: 'button', href: language.aside.href }, language.aside.link),
      ]
    : [];
export function renderGuide() {
  const list = el('div', {});
  const search = el('input', {
    type: 'search',
    id: 'guide-search',
    autocomplete: 'off',
    oninput: () => fill(search.value),
  });
  const code = text => lab.study.code(text);
  const fill = query => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const fits = text => words.every(word => text.toLowerCase().includes(word));
    const cards = [language.guide[0], ...BESIDE, ...language.guide.slice(1)]
      .filter(item => fits(item.join(' ')))
      .map(([title, sample, text]) =>
        el('article', { class: 'entry' }, el('h3', {}, title), code(sample), el('p', {}, text)),
      );
    const tables = (language.reference ?? [])
      .map(([group, rows]) => [group, rows.filter(([name, text]) => fits(name + ' ' + text))])
      .filter(([, rows]) => rows.length)
      .map(([group, rows]) =>
        el(
          'table',
          { class: 'data reference' },
          el('caption', {}, group),
          el(
            'tbody',
            {},
            ...rows.map(([name, text]) => el('tr', {}, el('th', { scope: 'row' }, name), el('td', {}, text))),
          ),
        ),
      );
    list.replaceChildren(
      ...(cards.length || tables.length
        ? [...cards, ...tables]
        : [el('p', { class: 'empty' }, it`Nessuna voce corrisponde alla ricerca.`)]),
    );
  };
  fill('');
  scrollable($('panel-guide'));
  $('panel-guide').replaceChildren(
    el('p', { class: 'eyebrow' }, it`Guida`),
    el('h2', {}, it`In breve: ` + language.name),
    el('label', { for: 'guide-search' }, it`Cerca nella guida`),
    search,
    list,
    el('h3', {}, it`Limiti del laboratorio`),
    el('p', {}, language.limits),
    ...beside(),
    el(
      'p',
      { class: 'about' },
      it`Ars Programmandi, di Marzio De Corato, 2026. `,
      el('a', { href: both('crediti.html', 'credits.html') }, it`Licenza e crediti`),
      '.',
    ),
  );
}
