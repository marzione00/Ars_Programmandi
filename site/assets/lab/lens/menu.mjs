// The choice of what to look at. Six levels, from the text of the program down to the whole computer; each has
// a few views, and one line says what the open one shows.
import { button, el } from '../../common/dom.mjs';
import { it } from '../../common/i18n.mjs';
import { line, plane, prism, s } from '../drawing/draw.mjs';

const narrow = matchMedia('(max-width: 900px)');
const LEVELS = [
  [
    'programma',
    it`Programma`,
    [
      ['disegno', it`Disegno`, it`I nomi, gli oggetti e i loro valori.`],
      ['perche', it`Perché`, it`Il motivo di ciò che accade in questa fase.`],
      ['lavoro', it`Lavoro`, it`Righe e operazioni contate fin qui.`],
    ],
  ],
  [
    'processore',
    it`Processore`,
    [
      ['istruzioni', it`Istruzioni`, it`Le istruzioni in cui si trasforma la riga.`],
      ['bit', it`Bit`, it`Un valore così come sta in memoria.`],
      ['nucleo', it`Nucleo`, it`I reparti del nucleo che lavorano adesso.`],
    ],
  ],
  [
    'memoria',
    it`Memoria`,
    [
      ['cache', 'Cache', it`Dove vengono trovati i dati, livello per livello.`],
      ['ram', 'RAM', it`Il banco, la riga e la colonna dell’ultimo dato.`],
    ],
  ],
  ['kernel', it`Sistema`, [['sistema', it`Sistema operativo`, it`Che cosa il programma chiede al kernel.`]]],
  [
    'dispositivi',
    it`Dispositivi`,
    [
      ['disco', it`Disco`, it`La strada di un file fra il disco e la RAM.`],
      ['schermo', it`Schermo`, it`Dalle lettere ai punti luminosi.`],
      ['tastiera', it`Tastiera`, it`Dal tasto premuto al carattere.`],
    ],
  ],
  [
    'calcolatore',
    it`Calcolatore`,
    [
      ['scheda', it`Scheda madre`, it`Tutto il calcolatore al lavoro.`],
      ['corrente', it`Corrente`, it`Dalla presa ai nuclei.`],
      ['tempi', it`Tempi`, it`Quanto dura ogni cosa.`],
      ['accensione', it`Accensione`, it`Dal pulsante al tuo programma.`],
    ],
  ],
];
export const NAMES = Object.fromEntries(
  LEVELS.flatMap(([, , views]) => views.map(([id, name]) => [id, name])),
);
const levelOf = id => LEVELS.find(([, , views]) => views.some(([view]) => view === id))[0];

// The symbols: small solids like those of the drawings.
const SYMBOLS = {
  programma: at => [
    ...prism(at, 0, 0, 0, 26, 20, 2),
    ...[4, 9, 14].map((y, k) =>
      s('path', { class: 'stroke', d: line([at(4, y, 2), at([20, 14, 18][k], y, 2)]) }),
    ),
  ],
  processore: at => [
    ...[3, 9, 15, 21].flatMap(p => [
      s('path', { class: 'stroke', d: line([at(p, -4), at(p, 28)]) }),
      s('path', { class: 'stroke', d: line([at(-4, p), at(28, p)]) }),
    ]),
    ...prism(at, 0, 0, 0, 24, 24, 4),
    ...prism(at, 7, 7, 4, 10, 10, 3).map(node => {
      node.classList.add('bright');
      return node;
    }),
  ],
  memoria: at => [
    ...prism(at, 2, -4, -2, 3, 32, 15),
    ...[0, 8, 16].map(y =>
      s('path', {
        class: 'chip',
        d: line([at(5, y - 1, 1), at(5, y + 5, 1), at(5, y + 5, 9), at(5, y - 1, 9)]) + 'Z',
      }),
    ),
  ],
  kernel: at =>
    [0, 7, 14].flatMap((z, k) =>
      prism(at, k * 3, k * 3, z - 4, 24 - k * 6, 24 - k * 6, 4).map(node => {
        if (k === 2) node.classList.add('bright');
        return node;
      }),
    ),
  dispositivi: at => [
    ...prism(at, 2, 6, -2, 8, 12, 2),
    ...prism(at, 4, -3, 3, 3, 30, 18),
    s('path', { class: 'bright', d: line([at(7, 0, 6), at(7, 24, 6), at(7, 24, 18), at(7, 0, 18)]) + 'Z' }),
  ],
  calcolatore: at => [
    ...prism(at, -3, -3, 0, 34, 28, 2),
    ...prism(at, 3, 3, 2, 10, 10, 4).map(node => {
      node.classList.add('bright');
      return node;
    }),
    ...prism(at, 17, 2, 2, 3, 16, 9),
    ...prism(at, 23, 2, 2, 3, 16, 9),
    ...prism(at, 3, 18, 2, 14, 3, 6),
  ],
};
const symbol = id =>
  s(
    'svg',
    { viewBox: '-26 -16 58 48', class: 'level-symbol solid', 'aria-hidden': 'true', focusable: 'false' },
    ...SYMBOLS[id](plane(2, 2, 1)),
  );

export class Menu {
  // choose(id): someone has asked for a view. drawing: what the first view of all shows.
  constructor({ choose, drawing }) {
    this.last = {};
    this.buttons = new Map();
    this.levels = new Map();
    this.rows = new Map();
    this.hints = Object.fromEntries(LEVELS.flatMap(([, , views]) => views.map(([id, , hint]) => [id, hint])));
    if (drawing) this.hints.disegno = drawing;
    for (const [level, name, views] of LEVELS) {
      const item = button('', () => choose(this.busyIn(level) ?? this.last[level] ?? views[0][0]), {
        class: 'level',
        'data-level': level,
        'aria-pressed': 'false',
      });
      item.replaceChildren(symbol(level), el('span', {}, name));
      this.levels.set(level, item);
      const row = views.map(([id, title]) => {
        const node = button(title, () => choose(id), { 'data-view': id, 'aria-pressed': 'false' });
        this.buttons.set(id, node);
        return node;
      });
      this.rows.set(
        level,
        el('div', { class: 'views', role: 'group', 'aria-label': it`Viste: ` + name, hidden: true }, ...row),
      );
    }
    this.hint = el('p', { class: 'view-hint' });
    this.node = el(
      'div',
      { class: 'lens-bar' },
      el('div', { class: 'levels', role: 'group', 'aria-label': it`Dove guardare` }, ...this.levels.values()),
      el('div', { class: 'view-row' }, ...this.rows.values(), this.hint),
    );
    this.show('disegno');
  }
  // The device at work in this step, when the level is asked for.
  busyIn(level) {
    return this.open && levelOf(this.open) === level
      ? null
      : (LEVELS.find(([id]) => id === level)[2].find(([id]) => this.working?.has(id))?.[0] ?? null);
  }
  show(id) {
    this.open = id;
    const level = levelOf(id);
    this.last[level] = id;
    for (const [key, node] of this.buttons) node.setAttribute('aria-pressed', String(key === id));
    for (const [key, node] of this.levels) node.setAttribute('aria-pressed', String(key === level));
    for (const [key, node] of this.rows) node.hidden = key !== level;
    this.hint.textContent = this.hints[id];
    // On a small screen the row of the views may be wider than its place.
    const row = this.rows.get(level);
    if (narrow.matches && row.scrollWidth > row.clientWidth)
      row.scrollLeft = this.buttons.get(id).offsetLeft - row.offsetLeft - 60;
  }
  // working: the views that have something to show in this step, also while another one is open.
  mark(working) {
    this.working = working;
    for (const [level, , views] of LEVELS) {
      const busy = views.some(([id]) => working.has(id));
      const item = this.levels.get(level);
      item.classList.toggle('busy', busy);
      item.title = busy ? it`In questo passaggio succede qualcosa` : '';
    }
    for (const [id, node] of this.buttons) node.classList.toggle('busy', working.has(id));
  }
}
