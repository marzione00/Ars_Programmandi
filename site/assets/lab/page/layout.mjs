// The page around the program: tabs, areas of the phone, the link to the other language, which buttons can be used.
import { $, el } from '../../common/dom.mjs';
import { both, it } from '../../common/i18n.mjs';
import { themeButton } from '../../common/theme-button.mjs';
import { LANGUAGES } from '../languages/index.mjs';
import { exerciseOf } from './exercises.mjs';
import { isSource } from './files.mjs';
import { info, lab, language, state, tracer } from './state.mjs';

export function area(name, focus) {
  $('lab').dataset.area = name;
  for (const item of document.querySelectorAll('.areas-bar button'))
    item.setAttribute('aria-pressed', String(item.dataset.area === name));
  if (focus) $(focus)?.focus({ preventScroll: true });
}
export function show(id) {
  const chosen = $(id);
  for (const tab of chosen.closest('[role=tablist]').querySelectorAll('[role=tab]')) {
    const active = tab === chosen;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    $(tab.getAttribute('aria-controls')).hidden = !active;
  }
  if (id === 'tab-examples') lab.gallery?.show();
}
export function controls() {
  $('run').disabled = state.running || !lab.project.active || !isSource(lab.project.active);
  for (const id of ['stop', 'stop-here']) $(id).hidden = !state.running && !state.paused;
  $('check').hidden = !exerciseOf(lab.project.active);
  $('check').disabled = state.running;
  if (tracer) {
    $('watch').disabled = !isSource(lab.project.active) || (state.running && !state.watching);
    $('watch').textContent = state.watching ? it`Pausa` : it`Al rallentatore`;
    $('step').disabled = state.running || !isSource(lab.project.active);
    $('back').disabled = state.running || !tracer.machine?.history.length;
    $('resume').disabled = state.running || !state.paused;
    for (const copy of $('near-steps').children) {
      copy.disabled = $(copy.dataset.for).disabled;
      copy.textContent = $(copy.dataset.for).textContent;
    }
  }
  $('console').hidden = !language.console || state.running || !$('answer').hidden;
}
// The drawing needs room: the lessons can leave theirs.
export function widen(wide) {
  $('lab').dataset.wide = String(wide);
  $('widen').textContent = wide ? it`Mostra lezioni ed esempi` : it`Allarga il disegno`;
}

export function connect() {
  document.title = `${language.name} · Ars Programmandi`;
  $('title').textContent = it`Laboratorio di ` + language.name;
  $('languages').append(
    ...LANGUAGES.map(item =>
      el('a', { href: item.href, 'aria-current': item.id === info.id ? 'page' : null }, item.name),
    ),
  );
  // On a phone the row is longer than the screen: the language in use must be in sight.
  {
    const row = $('languages');
    const here = row.querySelector('[aria-current]');
    row.scrollLeft = here.offsetLeft + here.offsetWidth - row.clientWidth;
  }
  themeButton($('theme'));
  // The same laboratory in the other language, at the same lesson.
  {
    const link = $('tongue');
    const here = link.getAttribute('href');
    const aim = () => {
      link.href =
        here +
        both('?language=', '?linguaggio=') +
        info.id +
        (lab.study?.path ? both('&lesson=', '&lezione=') + encodeURIComponent(lab.study.path) : '');
    };
    aim();
    link.addEventListener('click', aim);
  }
  for (const item of document.querySelectorAll('.areas-bar button'))
    item.onclick = () => area(item.dataset.area);
  // Tabs: one at a time in the order of the keyboard, the arrows move between them.
  for (const list of document.querySelectorAll('[role=tablist]')) {
    const tabs = () => [...list.querySelectorAll('[role=tab]')].filter(tab => !tab.hidden);
    list.addEventListener('click', event => {
      const tab = event.target.closest('[role=tab]');
      if (tab) show(tab.id);
    });
    list.addEventListener('keydown', event => {
      const all = tabs();
      const at = all.indexOf(document.activeElement);
      if (at < 0) return;
      const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: all.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const tab = all[(next + all.length) % all.length];
      show(tab.id);
      tab.focus();
    });
  }
  $('widen').onclick = () => {
    state.sized = true;
    widen($('lab').dataset.wide !== 'true');
  };
}
