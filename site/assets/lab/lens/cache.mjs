// The drawing of the levels of the memory: a value is looked for in L1, then in L2, in L3 and at last in the
// RAM; the block of 64 bytes that contains it comes up and stays in every level it goes through.
import { both, it } from '../../common/i18n.mjs';
import { colour, cut, s } from '../drawing/draw.mjs';
import { LEVELS } from './levels.mjs';
import { Sketch } from './sketch.mjs';

const ROWS = [
  [6, 46, 352],
  [6, 96, 352],
  [6, 146, 352],
  [6, 196, 352],
];
const CELLS = 88;
const SPAN = 258;
const LANE = 380;
const MOST = 4;
const ORIGIN = 22;

export class CacheDrawing extends Sketch {
  constructor() {
    super('levels');
    this.h = 44;
  }
  get parts() {
    return Math.max(1, this.view?.chosen.length ?? 1);
  }
  // view: {memory, step, name(block)}: the levels after the step, what it has read and written, and how to call
  // a block of the RAM.
  show(view) {
    const { step } = view;
    const first =
      step.length > MOST ? new Set([...step].sort((a, b) => b.level - a.level).slice(0, MOST)) : null;
    this.set(
      { ...view, chosen: first ? step.filter(item => first.has(item)) : step },
      step.length
        ? step
            .slice(0, 6)
            .map(
              ({ what, write, level }) =>
                `${write ? it`Scrive` : both('Legge', 'Reads')} ${what}: ${level === 3 ? it`arriva dalla RAM` : it`trovato in ` + LEVELS[level].name}.`,
            )
            .join(' ')
        : it`Nessun accesso alla memoria in questo passaggio.`,
    );
  }
  draw() {
    const { memory, chosen, name, code } = this.view;
    const access = chosen[this.index] ?? null;
    const block = access?.blocks[0];
    const level = block?.level ?? -1;
    const when = [0.1, 0.2, 0.3, 0.42];
    this.size(400, 248);
    this.lane([LANE, ORIGIN], [LANE, ROWS[3][1] + 22]);
    for (const [x, y, w] of ROWS) this.lane([x + w, y + 22], [LANE, y + 22]);
    // What is still to come is not yet in its place.
    const later = new Set(
      chosen
        .slice(this.index)
        .flatMap(item =>
          item.blocks.flatMap(({ entered }) =>
            entered.map(([k, slot]) => `${k}:${slot}:${Boolean(item.code) && !k}`),
          ),
        ),
    );
    const cpu = this.worker([26, -4], it`Processore`, [
      [
        0,
        access
          ? `${access.write ? it`scrive` : it`legge`} ${cut(access.what, 34)}`
          : it`nessun accesso alla memoria`,
      ],
    ]);
    if (access) this.lights.push([0, cpu, 'lit', colour(access.write ? 'Assegna' : 'Legge')]);
    [...LEVELS.slice(0, 3)].forEach(({ name: title, rows, cycles }, k) => {
      const [x, y] = ROWS[k];
      const group = this.sheet(ROWS[k], title);
      const found = level === k;
      const seen = level > k;
      const held = k ? memory.shared[k - 1] : null;
      const note = s('text', { x: x + 11, y: y + 35, class: 'road-note' });
      group.append(note);
      this.words.push([
        note,
        [[0, cycles + it` cicli`], ...(found || seen ? [[when[k], found ? it`trovato` : it`manca`]] : [])],
      ]);
      if (found || seen)
        this.lights.push([when[k], group.firstChild, 'lit', colour(found ? 'Assegna' : 'Legge')]);
      const cells = (held, from, span, lines, code = false) => {
        const columns = rows / lines;
        const step = span / columns;
        group.append(
          ...held.slots.map((item, slot) => {
            const entered = later.has(`${k}:${slot}:${code}`);
            const mine = item && access && (k || Boolean(access.code) === code) && item.block === block.block;
            const cell = s('rect', {
              x: from + (slot % columns) * step,
              y: y + (lines > 1 ? 9 + Math.floor(slot / columns) * 15 : 15),
              width: step - Math.min(3, step * 0.25),
              height: lines > 1 ? 11 : 14,
              class: 'tick' + (item && !entered ? (item.dirty ? ' dirty' : ' read') : ''),
            });
            if (
              entered &&
              access.blocks.some(({ entered: list }) =>
                list.some(([level, at]) => level === k && at === slot),
              )
            )
              this.lights.push([0.9 - 0.08 * k, cell, item?.dirty ? 'dirty' : 'read']);
            if (mine) this.lights.push([found ? when[k] : 0.9 - 0.08 * k, cell, 'now']);
            return cell;
          }),
        );
      };
      if (k || !code) {
        cells(held ?? memory.data, CELLS, k ? SPAN : SPAN * 0.6, k === 2 ? 2 : 1);
      } else {
        cells(memory.data, CELLS, 120, 1);
        cells(memory.instructions, CELLS + 140, 120, 1, true);
        group.append(
          s('text', { x: CELLS, y: y + 41, class: 'road-note tiny' }, it`dati`),
          s('text', { x: CELLS + 140, y: y + 41, class: 'road-note tiny' }, it`istruzioni`),
        );
      }
    });
    // The block in the RAM, byte by byte.
    const [x, y] = ROWS[3];
    const group = this.sheet(ROWS[3], 'RAM');
    const note = s('text', { x: x + 11, y: y + 35, class: 'road-note' });
    group.append(note);
    this.words.push([
      note,
      [[0, LEVELS[3].cycles + it` cicli`], ...(level === 3 ? [[when[3], it`trovato`]] : [])],
    ]);
    if (level === 3) this.lights.push([when[3], group.firstChild, 'lit', colour('Assegna')]);
    if (access) {
      const at = Number(BigInt(access.address) - block.block * 64n);
      const step = SPAN / 64;
      group.append(
        ...Array.from({ length: 64 }, (_, k) =>
          s('rect', {
            x: CELLS + k * step,
            y: y + 9,
            width: step - 0.9,
            height: 12,
            class: 'tick ' + (k >= at && k < at + access.size ? 'now' : 'near'),
          }),
        ),
        s(
          'text',
          { x: CELLS + SPAN, y: y + 35, class: 'road-note tiny', 'text-anchor': 'end' },
          it`${name(block.block)}, 64 byte`,
        ),
      );
      const depth = ROWS[level][1] + 22;
      this.send(
        [
          [LANE, ORIGIN],
          [LANE, depth],
        ],
        'Legge',
        [0.02, when[level]],
        cut(access.what, 16),
        'address',
      );
      this.send(
        [
          [LANE, depth],
          [LANE, ORIGIN],
        ],
        'Assegna',
        [when[level] + 0.08, 0.92],
        level ? it`64 byte` : '',
      );
    }
  }
}
