// The collection of examples of a language, by theme: short complete programs, each with what it writes. They
// are read by the same module as the lessons, open in the editor in the same way and can be watched too.
import { button, el, markup, symbol } from '../../common/dom.mjs';
import { LANG, it } from '../../common/i18n.mjs';
import { readCollection } from './lesson.mjs';
import { Study } from './study.mjs';

const BASE = new URL(`../../../content/${LANG}/examples/`, import.meta.url).href;
// For the search: without accents, capital letters and signs, but for those of the names of the languages.
const plain = text =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export class Gallery extends Study {
  #themes = null;
  #asked = '';
  async text(path) {
    const answer = await fetch(BASE + this.language.id + '/' + path);
    if (!answer.ok) throw Error(it`Raccolta non raggiungibile. Controlla la connessione e riprova.`);
    return answer.text();
  }
  // The collection is read when someone looks for it.
  show() {
    if (!this.current && !this.host.querySelector('.card')) return this.index();
  }
  async themes() {
    return (this.#themes ??= JSON.parse(await this.text('indice.json')));
  }
  // The first page: a card for each theme, or the examples that contain the words that were typed.
  async index() {
    let themes;
    try {
      themes = await this.themes();
    } catch (error) {
      this.host.replaceChildren(
        el('p', { class: 'empty' }, error.message),
        button(it`Riprova`, () => this.index()),
      );
      return;
    }
    this.current = null;
    const total = themes.reduce((sum, { esempi }) => sum + esempi.length, 0);
    const found = el('div', { role: 'region', 'aria-label': it`Esempi trovati` });
    const count = el('p', { class: 'found', role: 'status' });
    const field = el('input', {
      type: 'search',
      id: 'example-search',
      placeholder: it`ciclo, media, puntatore…`,
      autocomplete: 'off',
      spellcheck: false,
      value: this.#asked,
      maxLength: 60,
      oninput: () => {
        this.#asked = field.value;
        list();
      },
    });
    const list = () => {
      const words = plain(this.#asked).split(/\s+/).filter(Boolean);
      if (!words.length) {
        count.textContent = '';
        found.replaceChildren(
          el(
            'ol',
            { class: 'lesson-list' },
            ...themes.map(({ file, titolo, obiettivo, simbolo, esempi }) =>
              el(
                'li',
                {},
                el(
                  'button',
                  { type: 'button', class: 'card', onclick: () => this.open(file) },
                  symbol(simbolo),
                  el(
                    'span',
                    {},
                    el('span', { class: 'k' }, it`${esempi.length} ESEMPI`),
                    el('span', { class: 'v' }, titolo),
                    el('span', { class: 'w' }, obiettivo),
                  ),
                ),
              ),
            ),
          ),
        );
        return;
      }
      const hits = themes
        .flatMap(({ file, titolo, esempi }) =>
          esempi.map(([id, title, text]) => ({
            file,
            id,
            title,
            text,
            theme: titolo,
            all: plain([title, text, titolo].join(' ')),
          })),
        )
        .filter(({ all }) => words.every(word => all.includes(word)));
      count.textContent =
        hits.length === 0
          ? it`Nessun esempio con queste parole.`
          : hits.length === 1
            ? it`Un esempio.`
            : it`${hits.length} esempi.`;
      found.replaceChildren(
        el(
          'ol',
          { class: 'lesson-list' },
          ...hits
            .slice(0, 60)
            .map(({ file, id, title, text, theme }) =>
              el(
                'li',
                {},
                el(
                  'button',
                  { type: 'button', class: 'card slim', onclick: () => this.open(file, true, id) },
                  el(
                    'span',
                    {},
                    el('span', { class: 'k' }, theme.toUpperCase()),
                    el('span', { class: 'v' }, title),
                    el('span', { class: 'w' }, text),
                  ),
                ),
              ),
            ),
        ),
      );
    };
    this.host.replaceChildren(
      el('p', { class: 'eyebrow' }, it`Raccolta di esempi`),
      el('h2', { tabIndex: -1 }, it`${total} programmi in ${this.language.name}`),
      el(
        'p',
        {},
        it`Programmi completi, divisi per tema e commentati riga per riga: all’inizio che cosa fa il programma, poi che cosa fa ogni istruzione. Ciascuno si apre nell’editor, dove puoi cambiarlo` +
          (this.follow ? it`, e si può seguire al rallentatore.` : '.'),
      ),
      el('div', { class: 'search' }, el('label', { for: 'example-search' }, it`Cerca`), field),
      count,
      found,
    );
    list();
  }
  async lesson(file) {
    if (!this.cache.has(file))
      this.cache.set(file, readCollection(await this.text(file), this.language, file.replace(/\.md$/, '')));
    return this.cache.get(file);
  }
  // A theme with all its examples. at: the one to show.
  async open(file, focus = true, at = '') {
    let theme;
    let themes;
    try {
      themes = await this.themes();
      theme = await this.lesson(file);
    } catch (error) {
      this.host.replaceChildren(
        el('p', { class: 'empty' }, error.message),
        button(it`Torna ai temi`, () => this.index()),
      );
      return;
    }
    this.current = theme;
    const here = themes.findIndex(item => item.file === file);
    const title = el('h2', { tabIndex: -1 }, theme.title);
    const step = (k, name) => themes[k] && button(name, () => this.open(themes[k].file));
    const places = new Map();
    const go = id => {
      const place = places.get(id);
      place.scrollIntoView({ block: 'start' });
      place.focus({ preventScroll: true });
    };
    this.host.replaceChildren(
      el(
        'nav',
        { class: 'lesson-nav', 'aria-label': it`Temi` },
        button(it`← Temi`, () => this.index()),
        step(here - 1, it`Precedente`),
        step(here + 1, it`Successivo`),
      ),
      el(
        'div',
        { class: 'lesson-head' },
        el('span', { class: 'stand' }, symbol(themes[here]?.simbolo ?? 'terminale', 58)),
        el(
          'div',
          {},
          el('p', { class: 'eyebrow' }, it`${theme.items.length} esempi`),
          title,
          el('p', {}, theme.goal),
        ),
      ),
      el(
        'ul',
        { class: 'example-index' },
        ...theme.items.map(item =>
          el(
            'li',
            {},
            button(item.title, () => go(item.id), { class: 'quiet' }),
          ),
        ),
      ),
      ...theme.items.map((item, k) => {
        const name = el('h3', { tabIndex: -1 }, item.title);
        const slow = this.follow && (!('errore' in item.attributes) || 'vista' in item.attributes);
        places.set(item.id, name);
        return el(
          'section',
          { class: 'sample-program' },
          name,
          el('div', { class: 'prose' }, markup(item.text)),
          ...Object.entries(item.files).map(([path, text]) =>
            el(
              'div',
              { class: 'example' },
              el('p', { class: 'caption' }, 'File ' + path),
              this.code(text.trimEnd(), ''),
            ),
          ),
          el(
            'div',
            { class: 'example' },
            this.program(item.code.trimEnd()),
            el(
              'div',
              { class: 'example-tools' },
              button(it`Prova nell’editor`, () => this.openExample(theme, k + 1, item), {
                'aria-label': it`Prova nell’editor: ` + item.title,
              }),
              slow &&
                button(it`Al rallentatore`, () => this.follow(theme, k + 1, item), {
                  'aria-label': it`Segui al rallentatore: ` + item.title,
                }),
            ),
          ),
          ...item.shown.map(part => this.block(part)),
        );
      }),
    );
    this.top();
    if (at && places.has(at)) go(at);
    else if (focus) title.focus({ preventScroll: true });
  }
}
