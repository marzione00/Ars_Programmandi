// How long things take in a computer, from an addition to the start of the whole machine. The times differ by
// a factor of a hundred billion: a drawing can show them only counting how many times each is ten times longer.
import { LOCALE, it } from '../../common/i18n.mjs';
import { colour, line, plane, prism, round, s } from '../drawing/draw.mjs';
import { Sketch } from '../lens/sketch.mjs';
import { TIMES } from './journey.mjs';

const tidy = (value, digits = 3) => value.toLocaleString(LOCALE, { maximumSignificantDigits: digits });
export function real(ns) {
  return ns < 1e3
    ? `${tidy(ns)} ns`
    : ns < 1e6
      ? `${tidy(ns / 1e3)} µs`
      : ns < 1e9
        ? `${tidy(ns / 1e6)} ms`
        : ns < 2e9
          ? it`1 secondo`
          : it`${tidy(ns / 1e9)} secondi`;
}
// If a cycle lasted one second.
export function human(cycles) {
  const units = [
    [31557600, it`un anno`, it`anni`],
    [86400, it`un giorno`, it`giorni`],
    [3600, it`un’ora`, it`ore`],
    [60, it`un minuto`, it`minuti`],
    [1, it`un secondo`, it`secondi`],
  ];
  for (const [size, one, many] of units)
    if (cycles >= size * 0.95) {
      const n = cycles / size;
      return n < 1.05 ? one : `${n < 10 && size > 1 ? tidy(n, 2) : tidy(Math.round(n))} ${many}`;
    }
  return it`meno di un secondo`;
}
// The rows of the table: what it is, the cycles, the colour, how a step uses it.
export function scale(small) {
  const ghz = small ? 2.4 : 4;
  const at = ns => Math.round(ns * ghz);
  return [
    ['registro', it`Un calcolo fra registri`, 1, 'Valuta'],
    ['l1', it`Cache L1`, 4, 'Legge'],
    ['l2', it`Cache L2`, 14, 'Legge'],
    ['l3', it`Cache L3`, 50, 'Legge'],
    ['ram', 'RAM', 200, 'Crea'],
    ['kernel', it`Una richiesta al kernel`, at(TIMES.chiamata), 'Chiama'],
    ['disco', small ? it`Scheda microSD` : it`Disco SSD`, at(small ? TIMES.scheda : TIMES.disco), 'Crea'],
    ['tasto', it`Un tasto premuto`, at(TIMES.tasto), 'Stampa'],
    ['schermo', it`Una nuova immagine`, at(TIMES.schermo), 'Stampa'],
    ['avvio', it`L’accensione`, at(TIMES.avvio), 'Errore'],
  ].map(([id, name, cycles, phase]) => ({ id, name, cycles, ns: cycles / ghz, phase }));
}
// Which rows a step uses, and how many times.
export function uses(accesses, events) {
  const found = new Map();
  const add = (id, n = 1) => found.set(id, (found.get(id) ?? 0) + n);
  for (const { blocks, count = 0 } of accesses) {
    for (const { level } of blocks) add(['l1', 'l2', 'l3', 'ram'][level]);
    if (count > blocks.length) add('l1', count - blocks.length);
  }
  for (const { type, device, name, refused } of events) {
    if (type !== 'chiamata' && type !== 'eccezione') continue;
    add('kernel');
    if (device === 'schermo') add('schermo');
    if (device === 'tastiera') add('tasto');
    if (
      (device === 'file' && !refused && !['close', 'write', 'pwrite64'].includes(name)) ||
      name === 'execve'
    )
      add('disco');
  }
  if (!found.size) add('registro');
  return found;
}
// A tower for each time: every floor lasts ten times the one below.
export class TimesDrawing extends Sketch {
  constructor() {
    super('times');
  }
  show(rows, used, said) {
    this.set({ rows, used }, said);
  }
  draw() {
    const { rows, used } = this.view;
    const width = 33;
    const step = 39;
    const floor = 17;
    const ground = 292;
    this.size(400, 340);
    this.svg.append(
      s('path', {
        class: 'lane',
        d: line([
          [4, ground + 7],
          [396, ground + 7],
        ]),
      }),
    );
    for (let power = 0; power <= 11; power++) {
      const y = ground - power * floor - 9;
      this.svg.append(
        s('path', {
          class: 'level-line',
          d: line([
            [4, y],
            [396, y],
          ]),
        }),
      );
    }
    rows.forEach(({ id, cycles, phase }, k) => {
      const x = 20 + k * step;
      const at = plane(x, ground);
      const height = Math.log10(cycles) * floor + 3;
      const lit = used.has(id);
      const group = s(
        'g',
        { class: 'solid tower' },
        ...prism(at, -width * 0.29, -width * 0.29, 0, width * 0.58, width * 0.58, height),
      );
      for (let floorAt = floor; floorAt < height; floorAt += floor)
        group.append(
          s('path', {
            class: 'floor',
            d: line([
              at(-width * 0.29, width * 0.29, floorAt),
              at(width * 0.29, width * 0.29, floorAt),
              at(width * 0.29, -width * 0.29, floorAt),
            ]),
          }),
        );
      this.svg.append(group);
      if (lit) this.lights.push([0.06 * k, group, 'lit', colour(phase)]);
      this.label(
        x,
        ground + 26 + (k % 2) * 15,
        ['1', '4', '14', '50', '200', 'kernel', it`disco`, it`tasto`, it`schermo`, it`avvio`][k],
        { 'text-anchor': 'middle', class: 'road-note tiny' + (lit ? ' now' : '') },
      );
      this.svg.append(
        s('path', {
          class: 'lane',
          d: line([
            [x, ground + 10],
            [x, ground + 15 + (k % 2) * 15],
          ]),
        }),
      );
      if (lit)
        this.label(
          x,
          round(ground - height - 20),
          used.get(id) > 1 ? '×' + used.get(id).toLocaleString(LOCALE) : it`ora`,
          { 'text-anchor': 'middle', class: 'road-note now' },
        );
    });
    this.label(4, 12, it`ogni piano dura dieci volte quello sotto`);
  }
}
