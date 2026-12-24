// What a program writes, the line it asks for, and the explanation of an error.
import { button, el } from '../../common/dom.mjs';
import { it } from '../../common/i18n.mjs';

const MAX_SHOWN = 300000;
export class OutputView {
  // options: host, scroller, form (label, input, end button), notes, reveal(place)
  constructor(options) {
    Object.assign(this, options);
    this.size = 0;
    this.last = null;
    this.answer = null;
    this.following = true;
    // The panel follows the last lines until the user goes back to read the earlier ones.
    this.scroller.addEventListener(
      'scroll',
      () => {
        const { scrollTop, clientHeight, scrollHeight } = this.scroller;
        this.following = scrollTop + clientHeight >= scrollHeight - 60;
      },
      { passive: true },
    );
    this.form.addEventListener('submit', event => {
      event.preventDefault();
      this.#reply(this.field.value);
    });
    this.end.addEventListener('click', () => this.#reply(null));
  }
  // Once for each frame: asking for the height after every line would make a long output very slow.
  #follow() {
    if (!this.following || this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.scroller.scrollTop = this.scroller.scrollHeight;
    });
  }
  clear() {
    this.following = true;
    for (const image of this.host.querySelectorAll('img')) URL.revokeObjectURL(image.src);
    this.cut = false;
    this.host.replaceChildren();
    this.notes.replaceChildren();
    this.notes.hidden = true;
    this.size = 0;
    this.last = null;
  }
  write(kind, text) {
    if (!text) return;
    if (this.size > MAX_SHOWN) {
      if (!this.cut) {
        this.cut = true;
        this.line('note', it`Il resto dell’uscita non viene mostrato.`);
      }
      return;
    }
    this.size += text.length;
    // Pieces of the same kind join, so that a screen reader and a selection see whole lines.
    if (this.last?.dataset.kind === kind) {
      this.last.append(text);
    } else {
      this.last = el('span', { class: 'out-' + kind, data: { kind } }, text);
      this.host.append(this.last);
    }
    this.#follow();
  }
  line(kind, text) {
    this.last = null;
    this.host.append(el('div', { class: 'out-' + kind }, text));
    this.#follow();
  }
  image(png) {
    const url = URL.createObjectURL(new Blob([png], { type: 'image/png' }));
    const number = this.host.querySelectorAll('figure').length + 1;
    this.last = null;
    this.host.append(
      el(
        'figure',
        {},
        el('img', { src: url, alt: it`Figura ` + number + it` prodotta dal programma` }),
        el(
          'figcaption',
          {},
          it`Figura ` + number,
          ' · ',
          el('a', { href: url, download: 'figura-' + number + '.png' }, it`Scarica`),
        ),
      ),
    );
    this.#follow();
  }
  // Waits for a line. The promise gives the text, null at the end of the input, undefined if abandoned.
  ask() {
    this.form.hidden = false;
    this.field.value = '';
    this.field.focus({ preventScroll: true });
    this.following = true;
    this.#follow();
    return new Promise(resolve => {
      this.answer = resolve;
    });
  }
  #reply(value) {
    const answer = this.answer;
    if (!answer) return;
    this.answer = null;
    this.form.hidden = true;
    this.write('in', value === null ? it`[fine dell’ingresso]\n` : value + '\n');
    this.last = null;
    answer(value);
  }
  abandon() {
    const answer = this.answer;
    this.answer = null;
    this.form.hidden = true;
    answer?.(undefined);
  }
  // {title,text,places,advice}
  explain({ title, text, place, mild = false, extra = [] }) {
    this.notes.hidden = false;
    this.notes.append(
      el(
        'div',
        { class: mild ? 'explanation mild' : 'explanation' },
        el('strong', {}, title),
        el('p', {}, text),
        place &&
          button(it`Vai alla riga ${place.line}${place.other ? it` di ` + place.other : ''}`, () =>
            this.reveal(place),
          ),
        ...extra,
      ),
    );
    this.#follow();
  }
}
// The first known message of the language that appears in the text.
export function explanation(language, text) {
  for (const [pattern, title, help] of language.errors) {
    const match = pattern.exec(text);
    if (match) return { title, text: typeof help === 'function' ? help(match) : help };
  }
  return null;
}
