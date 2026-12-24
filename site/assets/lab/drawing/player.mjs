// The part shared by the panels that show an execution: the bar of the time, the speed, the phases with
// their text, and the scenes that follow one another. Each panel adds its own drawing and its own words.
import { button, el } from '../../common/dom.mjs';
import { LOCALE, it, word } from '../../common/i18n.mjs';
import { Road } from '../lens/road.mjs';
import { everyNote, noteAt } from '../lessons/notes.mjs';
import { appear, colour } from './draw.mjs';

// Milliseconds for each scene of a step, or for a whole step, and for each character of its text: a sentence
// stays as long as it takes to read it.
const SPEEDS = [
  ['lenta', it`Lenta, per leggere`, 3800, 64],
  ['media', it`Media`, 2500, 36],
  ['veloce', it`Veloce`, 1000, 0],
  ['istruzioni', it`Un’istruzione alla volta`, 800, 0],
  ['rapida', it`Rapida`, 90, 0],
];
const WHOLE = ['istruzioni', 'rapida'];
const still = matchMedia('(prefers-reduced-motion:reduce)');

export class Player {
  #playing = null;
  // unit: how a step is called. phases: their names, in order. empty: what to say before an execution. lens:
  // what else can be watched, beside the drawing. preface: what happens before the first step.
  constructor(host, { unit, phases, empty, seek, drawing, lens, preface }) {
    this.host = host;
    this.names = phases;
    this.scenes = [];
    this.speed = 'media';
    this.lens = lens;
    this.preface = preface;
    this.road = new Road(lens.language);
    this.count = el('span', { class: 'count' });
    this.time = el('input', {
      type: 'range',
      min: 0,
      max: 0,
      value: 0,
      step: 1,
      class: 'time',
      'aria-label': unit + (unit === it`Istruzione` ? it` mostrata` : it` mostrato`),
      oninput: () => {
        this.hurry();
        seek(Number(this.time.value));
      },
    });
    this.pace = el(
      'select',
      {
        'aria-label': it`Velocità del rallentatore`,
        onchange: () => {
          this.speed = this.pace.value;
          this.hurry();
        },
      },
      ...SPEEDS.map(([id, name]) => el('option', { value: id, selected: id === this.speed }, name)),
    );
    this.code = el('p', { class: 'step-code' });
    this.phases = el('div', { class: 'phases', role: 'group', 'aria-label': it`Fasi dell’istruzione` });
    this.words = el('p', { class: 'step-words' });
    this.next = el('p', { class: 'step-next' });
    this.note = el('p', { class: 'step-note', hidden: true });
    this.text = el(
      'div',
      { class: 'step-text', 'aria-live': 'polite' },
      el('div', { class: 'step-head' }, this.code, this.phases),
      this.note,
      this.words,
      this.next,
    );
    this.stage = el('div', { class: 'machine-scene' });
    this.tables = el('div');
    this.empty = el('div', { class: 'empty' }, ...empty);
    this.body = el(
      'div',
      { class: 'player', hidden: true },
      el(
        'div',
        { class: 'machine-bar' },
        el('label', { class: 'timeline' }, this.count, this.time),
        el('label', {}, it`Velocità `, this.pace),
      ),
      this.text,
      lens.bar,
      this.road.node,
      el('div', { class: 'sight-frame' }, el('div', { class: 'sight' }, lens.body, this.stage)),
      this.tables,
    );
    host.replaceChildren(this.empty, this.body);
    this.unit = unit;
    this.drawing = drawing(this.stage);
  }
  // first and last: the steps that can be shown.
  clock(now, first, last) {
    const number = value => value.toLocaleString(LOCALE);
    this.time.min = first;
    this.time.max = last;
    this.time.value = now;
    this.time.disabled = first === last;
    this.count.textContent = `${this.unit} ${number(now)}` + (last > now ? it` di ${number(last)}` : '');
    this.time.setAttribute('aria-valuetext', this.count.textContent);
  }
  heading(source, line) {
    this.code.replaceChildren(...(source ? [el('code', {}, source), el('span', {}, ' ' + line)] : []));
  }
  // What the author of the program wrote about this line. The longest comment decides the room for all.
  comment(program, line) {
    const grammar = this.lens.language;
    const { note } = this;
    const said = program && line ? noteAt(program, grammar, line) : '';
    const write = text =>
      note.replaceChildren(...(text ? [el('strong', {}, it`Il commento: `), text] : ['\u00a0']));
    note.hidden = false;
    const width = note.offsetWidth;
    if (program !== this.written || width !== this.span) {
      this.written = program;
      this.span = width;
      this.notes = program ? everyNote(program, grammar) : [];
      note.style.minHeight = '';
      let most = 0;
      for (const text of this.notes.toSorted((a, b) => b.length - a.length).slice(0, 3)) {
        write(text);
        most = Math.max(most, note.offsetHeight);
      }
      note.style.minHeight = Math.min(most, 120) + 'px';
    }
    write(said);
    note.hidden = !this.notes.length;
  }
  say(text, failed = false) {
    this.words.className = 'step-words' + (failed ? ' failed-text' : '');
    if (this.words.textContent !== text && this.#playing) appear(this.words, 380);
    this.words.textContent = text;
  }
  // The sentences of a step have different lengths: the longest one decides the room for all, and what is below
  // does not move. The room grows with the program and never shrinks.
  room(scenes) {
    const { words } = this;
    const width = words.offsetWidth;
    const said = words.textContent;
    if (!width) return;
    if (width !== this.wide) {
      this.wide = width;
      this.tallest = 0;
    }
    words.style.minHeight = '';
    for (const { text } of scenes) {
      words.textContent = text;
      this.tallest = Math.max(this.tallest, words.offsetHeight);
    }
    words.textContent = said;
    words.style.minHeight = Math.min(this.tallest, 170) + 'px';
  }
  // The phases, each with its colour. Those that this step does not need stay in their place.
  chips(index) {
    const items = [];
    const failed = this.scenes.some(({ phase }) => phase === 'Errore');
    const place = phase =>
      this.names.includes(phase)
        ? this.names.indexOf(phase)
        : this.names.findIndex(name => colour(name) === colour(phase));
    let next = 0;
    const skip = to => {
      for (; next < to; next++)
        if (!failed && !this.scenes.some(({ phase }) => place(phase) === next))
          items.push(
            el(
              'span',
              { class: 'phase unused ' + colour(this.names[next]) },
              word(this.names[next]),
              el('span', { class: 'sr-only' }, it`, non usata`),
            ),
          );
    };
    this.scenes.forEach(({ phase }, k) => {
      skip(place(phase));
      items.push(
        button(
          word(phase),
          () => {
            this.hurry();
            this.play(k, k + 1);
          },
          {
            class: `phase ${colour(phase)}${index < 0 || k < index ? ' over' : ''}`,
            'aria-pressed': String(k === index),
          },
        ),
      );
    });
    if (this.scenes.length) skip(this.names.length);
    this.phases.replaceChildren(...items);
    this.text.className = 'step-text ' + (this.scenes[index] ? colour(this.scenes[index].phase) : '');
  }
  // Plays the scenes of the last step, or one of them. Resolves at the end, or when hurry() cuts it.
  play(from = 0, to = this.scenes.length, live = true) {
    this.hurry();
    const { scenes } = this;
    const [, , pace, letter] = SPEEDS.find(([id]) => id === this.speed);
    const single = to - from === 1 && scenes.length > 1;
    this.text.setAttribute('aria-live', live ? 'polite' : 'off');
    if (!scenes.length) return Promise.resolve();
    if (!single && WHOLE.includes(this.speed)) return this.#wait(pace);
    return new Promise(resolve => {
      // The open view may need more time than the scenes: its movements are more than one.
      let index = from - 1;
      let start = 0;
      let length = 0;
      let frame = 0;
      let gone = 0;
      const times = scenes
        .slice(from, to)
        .map(({ text, moves }) => Math.max(pace, text.length * letter) * (moves.length ? 1 : 0.85));
      const usual = times.reduce((sum, time) => sum + time, 0);
      const wanted = single ? 0 : (this.lens.need * pace) / 2500;
      const all = Math.max(usual, Math.min(wanted, usual * 4));
      const slower = all / usual;
      if (!single) {
        let sum = 0;
        this.lens.pace(
          times.map(time => {
            const at = sum / usual;
            sum += time;
            return at;
          }),
        );
      }
      const enter = now => {
        index++;
        start = now;
        length = times[index - from] * slower;
        this.scene(index, still.matches);
        this.lens.scene(index);
        this.chips(index);
        this.say(scenes[index].text, scenes[index].phase === 'Errore');
        this.next.hidden = true;
      };
      const end = rest => {
        cancelAnimationFrame(frame);
        this.#playing = null;
        this.road.rest();
        this.lens.rest();
        if (rest) {
          this.whole();
          this.lens.scene(-1);
        }
        resolve();
      };
      const tick = now => {
        // The movement takes the first part of the scene; what remains is for reading.
        const time = (now - start) / Math.min(length * 0.72, 3000 * slower);
        this.drawing.pass(still.matches ? 1 : Math.min(1, time));
        if (!single && !still.matches) {
          const whole = Math.min(1, (gone + Math.min(length, now - start)) / all);
          this.road.pass(whole);
          this.lens.pass(whole);
        }
        if (now - start >= length) {
          gone += length;
          if (index + 1 >= to) {
            end(!single);
            return;
          }
          enter(now);
        }
        frame = requestAnimationFrame(tick);
      };
      this.title();
      this.room(scenes.slice(from, to));
      this.#playing = end;
      enter(performance.now());
      frame = requestAnimationFrame(tick);
    });
  }
  // What comes before the first step: a compiler that translates the whole text, or an interpreter that opens
  // the script. Resolves at the end, or when hurry() cuts it.
  open() {
    this.hurry();
    const [, , pace, letter] = SPEEDS.find(([id]) => id === this.speed);
    if (still.matches || WHOLE.includes(this.speed)) return Promise.resolve();
    return new Promise(resolve => {
      const length = Math.max(
        pace * 2.4,
        this.preface.length * letter,
        Math.min((this.lens.need * pace) / 2500, pace * 5),
      );
      const start = performance.now();
      let frame = 0;
      const end = () => {
        cancelAnimationFrame(frame);
        this.#playing = null;
        this.road.rest();
        this.lens.rest();
        this.whole();
        resolve();
      };
      const tick = now => {
        const time = (now - start) / length;
        const part = Math.max(0, Math.min(1, time));
        this.road.pass(part, true);
        this.lens.pass(part, true);
        if (time >= 1.2) {
          end();
          return;
        }
        frame = requestAnimationFrame(tick);
      };
      this.say(this.preface);
      this.next.hidden = true;
      this.#playing = end;
      frame = requestAnimationFrame(tick);
    });
  }
  #wait(time) {
    return new Promise(resolve => {
      const timer = setTimeout(() => {
        this.#playing = null;
        resolve();
      }, time);
      this.#playing = () => {
        clearTimeout(timer);
        this.#playing = null;
        resolve();
      };
    });
  }
  hurry() {
    this.#playing?.(true);
  }
}
