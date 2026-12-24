// The drawing of the operating system: above the border the program and its library, in user mode; below the
// kernel, the only one that reaches the devices. An exception of the language stays above and goes back along
// the calls; one of the processor crosses the border.
import { LOCALE, it } from '../../common/i18n.mjs';
import { colour, cut, s } from '../drawing/draw.mjs';
import { DEVICES } from './calls.mjs';
import { Sketch } from './sketch.mjs';

const PROGRAM = [6, 20, 182];
const BETWEEN = [208, 20, 186];
const ALONE = [6, 20, 388];
const KERNEL = [6, 112, 388];
const BORDER = 90;
const ROOM = 78;
// Under each device, in the order of DEVICES.
const NAMES = [it`schermo`, it`tastiera`, 'file', it`memoria`, it`processi`];

export class SystemDrawing extends Sketch {
  constructor() {
    super('system');
  }
  get parts() {
    return this.view?.events.length ?? 1;
  }
  // view: {events, waiting, host, source}: what calls.mjs says of the step, and the text of the line.
  show(view) {
    this.set(view, view.events.map(({ said }) => said).join(' '));
  }
  get event() {
    return this.view.events[this.index];
  }
  draw() {
    this.size(400, 240);
    const { event } = this;
    if (event.type === 'errore') {
      this.climb(event);
      return;
    }
    this.border(BORDER);
    const { view } = this;
    const { host } = view;
    const alone = !host.between;
    const program = alone ? ALONE : PROGRAM;
    const call = event.type === 'chiamata';
    const down = 300;
    const up = 150;
    const device = DEVICES.indexOf(event.device);
    const kill = event.over || event.type === 'eccezione';
    const calm = !call && event.type !== 'eccezione';
    // The program and who asks for it.
    const mine = this.sheet(program, it`Il tuo programma`);
    this.write(
      mine,
      program,
      event.start && event.name === 'execve'
        ? [
            [0, ''],
            [0.86, it`pronto a partire`],
          ]
        : kill
          ? [
              [0, view.source],
              [0.97, it`processo chiuso`],
            ]
          : view.source || it`non ancora partito`,
    );
    let library = null;
    if (!alone) {
      const last = this.index === this.parts - 1;
      const text = event.buffer
        ? 'buffer: ' + event.buffer
        : event.type === 'attesa' || (last && view.waiting)
          ? `buffer: ${view.waiting.replace(/\n/g, '↵')}`
          : event.type === 'memoria'
            ? it`gestore della memoria`
            : '';
      library = this.sheet(BETWEEN, host.between);
      this.write(library, BETWEEN, text);
    }
    const kernel = this.sheet(
      KERNEL,
      'Kernel',
      call ? event.name : event.type === 'eccezione' ? event.mark : '',
      calm ? 'over' : '',
    );
    const centre = ROOM / 2 + device * ROOM + 4;
    this.write(
      kernel,
      KERNEL,
      calm
        ? it`non interviene`
        : event.type === 'eccezione'
          ? [
              [0, ''],
              [0.42, event.title + it`, segnale ` + event.signal],
            ]
          : [
              [0, ''],
              [0.42, event.asks ?? ''],
            ],
    );
    const cubes = DEVICES.map((name, k) => {
      const x = ROOM / 2 + k * ROOM + 4;
      this.lane([x, 158], [x, 184]);
      const cube = this.cube(x, 188, 20, '');
      const text = this.label(x, 230, NAMES[k], { 'text-anchor': 'middle' });
      if (calm || k !== device) {
        cube.classList.add('over');
        text.classList.add('over');
      }
      return cube;
    });
    const into = alone ? null : this.lane([PROGRAM[0] + PROGRAM[2], 43], [BETWEEN[0], 43]);
    const ask = this.lane([down, 66], [down, 112]);
    const answer = this.lane([up, 112], [up, 66]);
    const reach = [
      [centre, 158],
      [centre, 184],
    ];
    const at = (from, node, phase) => this.lights.push([from, node, 'lit', colour(phase)]);
    if (event.type === 'attesa' || event.type === 'memoria') {
      at(0.7, library.firstChild, event.type === 'attesa' ? 'Stampa' : 'Crea');
      this.send(into, event.type === 'attesa' ? 'Stampa' : 'Crea', [0.1, 0.65]);
      return;
    }
    if (event.type === 'eccezione') {
      at(0, mine.firstChild, 'Errore');
      at(0.4, kernel.firstChild, 'Errore');
      this.send(ask, 'Errore', [0.1, 0.38], event.vector, 'value', true);
      this.send(answer, 'Errore', [0.6, 0.94], event.signal, 'address', true);
      return;
    }
    if (!call) return;
    if (event.start && event.name === 'execve') {
      // The program comes from the disk: the kernel puts it in memory.
      const disk = DEVICES.indexOf('file');
      const x = ROOM / 2 + disk * ROOM + 4;
      cubes[disk].classList.remove('over');
      at(0.02, cubes[disk], 'Legge');
      at(0.4, kernel.firstChild, 'Chiama');
      at(0.88, mine.firstChild, 'Assegna');
      this.send(
        [
          [x, 184],
          [x, 158],
        ],
        'Legge',
        [0.06, 0.36],
      );
      this.send(answer, 'Assegna', [0.5, 0.86], it`istruzioni`, 'value', true);
      return;
    }
    if (library) at(0.1, library.firstChild, 'Legge');
    at(0.4, kernel.firstChild, event.refused ? 'Errore' : 'Chiama');
    at(0.62, cubes[device], event.refused ? 'Errore' : 'Stampa');
    if (into) this.send(into, 'Legge', [0.01, 0.12]);
    this.send(ask, 'Legge', [0.14, 0.38], cut(event.asks ?? '', 16), 'address', true);
    if (!event.refused) this.send(reach, 'Chiama', [0.44, 0.62]);
    if (!event.over) {
      at(0.95, mine.firstChild, event.refused ? 'Errore' : 'Assegna');
      this.send(
        answer,
        event.refused ? 'Errore' : 'Assegna',
        [0.68, 0.94],
        cut(event.answers ?? '', 16),
        'value',
        true,
      );
    }
  }
  border(y) {
    this.label(8, 12, it`modalità utente`);
    this.svg.append(s('path', { class: 'gate', d: `M4 ${y}H396` }));
    this.label(8, y + 15, it`modalità kernel`);
  }
  // An exception of the language, from the function where it is born back to the one that takes it.
  climb({ name, phase, frames, at, hidden }) {
    // Of many calls: the first one, those around the exception, and how many are not shown.
    const open = frames.slice(0, at + 1);
    const away = open.length > 3 || hidden ? hidden + Math.max(0, open.length - 3) : 0;
    const shown = [
      ...open.slice(0, 1),
      ...(away ? [{ gap: away }] : []),
      ...(open.length > 3 ? open.slice(-2) : open.slice(1)),
    ].map(frame => ({ ...frame }));
    const last = shown.length - 1;
    shown.push(
      ...frames
        .slice(at + 1, at + 1 + Math.max(1, 5 - shown.length))
        .map(frame => ({ ...frame, gone: true })),
    );
    this.label(8, 12, it`modalità utente: funzioni in corso`);
    const x = 250;
    const row = k => 33 + k * 30;
    const here = at < 0 ? 14 : row(last);
    const taken = phase === 'raccolta' ? 'Assegna' : 'Errore';
    const arrives = phase === 'risale' ? 0.8 : 0;
    shown.forEach((frame, k) => {
      if (frame.gap) {
        this.label(
          22,
          row(k) + 4,
          frame.gap === 1 ? it`un’altra chiamata` : it`altre ${frame.gap.toLocaleString(LOCALE)} chiamate`,
        );
        return;
      }
      const mark = frame.gone
        ? it`tolta`
        : k < last
          ? it`in attesa`
          : { nasce: it`qui nasce`, risale: it`la riceve`, raccolta: it`la raccoglie` }[phase];
      const group = this.sheet(
        [6, row(k) - 13, 222, 26],
        cut(frame.name, k === last ? 13 : 18),
        '',
        frame.gone ? 'over' : '',
      );
      group.append(s('text', { x: 218, y: row(k) + 4, 'text-anchor': 'end', class: 'road-note' }, mark));
      if (k === last) this.lights.push([arrives || 0.2, group.firstChild, 'lit', colour(taken)]);
    });
    this.lane([x, 20], [x, Math.max(row(shown.length - 1) + 11, 46)]);
    this.label(x + 20, here + 4, cut(name, 16), { class: 'row-text' });
    if (phase === 'risale')
      this.send(
        [
          [x, here + 30],
          [x, here],
        ],
        'Errore',
        [0.1, 0.8],
      );
    this.lights.push([arrives, this.cube(x, here - 6, 14), 'lit', colour(taken)]);
    const y = Math.max(180, 28 + shown.length * 30);
    this.svg.append(s('path', { class: 'gate', d: `M4 ${y}H396` }));
    this.label(8, y + 15, it`modalità kernel`);
    const kernel = this.sheet([140, y + 8, 254, 26], 'Kernel', '', 'over');
    kernel.append(
      s('text', { x: 384, y: y + 25, 'text-anchor': 'end', class: 'road-note' }, it`non interviene`),
    );
  }
}
