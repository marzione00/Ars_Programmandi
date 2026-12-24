// The drawing of the machine: memory, processor and screen as solids seen from above, in the style of the
// symbols of the site, with flat labels where a value must be read. It shows one scene of story.mjs at a
// time; the caller decides how much of the scene has passed.
import { it } from '../../common/i18n.mjs';
import { DATA, TEXT } from '../asm/text.mjs';
import { COLOURS, MONO, Packet, appear, colour, cut, layers, line, plane, prism, round, s } from './draw.mjs';
import { rowOf, showContent } from './scene-content.mjs';
import { TALL, TOP, WIDE } from './scene-layout.mjs';
import { pathBetween, pathToMemory, pathToScreen } from './scene-paths.mjs';
import {
  arithmeticUnit,
  controlUnit,
  flagLamps,
  formulaPlate,
  lanes,
  monitor,
  pins,
  registerTiles,
  shelf,
} from './scene-solids.mjs';

export const PHASES = ['Fetch', 'Decode', 'Execute', 'Memory', 'Write back', 'PC'];

export class Scene {
  // processor: what x86/processor.mjs or arm/processor.mjs say of the simulated one.
  constructor(host, processor) {
    this.host = host;
    this.processor = processor;
    this.flags = processor.flags.map(([key]) => key);
    this.arrange(null);
    this.layout = null;
    this.view = null;
    this.svg = s('svg', { class: 'machine-drawing', 'aria-hidden': 'true', focusable: 'false' });
    this.air = layers(this.svg);
    host.append(this.air.node);
    new ResizeObserver(() => this.fit()).observe(host);
  }
  fit() {
    const { width } = this.host.getBoundingClientRect();
    if (!width) return;
    const layout = width < 640 ? TALL : WIDE;
    if (layout !== this.layout) {
      this.layout = layout;
      this.build();
      if (this.view) this.show(this.view, true);
    }
  }

  // The registers have sixteen places: which ones are drawn can depend on the program.
  arrange(program) {
    this.tiles = this.processor.tiles(program);
    this.spots = new Map(
      this.tiles.flatMap(([, registers], k) =>
        registers.map(r => [r, [96 + (k % 4) * 36, 14 + Math.floor(k / 4) * 36]]),
      ),
    );
    this.arranged = program;
  }

  // ---- What never changes for a program
  build() {
    const { width, height, chip, plates } = this.layout;
    this.at = plane(...chip);
    this.parts = new Map();
    this.digits = new Map();
    this.rows = {};
    const shelves = Object.entries(plates).map(([name, plate]) => shelf(this, name, plate));
    this.trunk = s('path', { class: 'bus' });
    this.flows = s('g', { class: 'flows' });
    this.labels = s('g', { class: 'labels' });
    formulaPlate(this);
    const paths = ['istruzioni', 'dati', 'stack'].map(name => line(pathToMemory(this, name))).join('');
    this.trunk.setAttribute('d', paths + line(pathToScreen(this)));
    this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.svg.classList.toggle('tall', this.layout === TALL);
    const names = this.layout.names.map(([text, x, y, small]) =>
      s('text', { x, y, class: small ? 'small' : undefined }, text),
    );
    this.svg.replaceChildren(
      s('g', { class: 'names' }, ...names),
      this.trunk,
      ...shelves,
      pins(this),
      this.part('chip', ...prism(this.at, 0, 0, 0, 250, 250, TOP)),
      lanes(this),
      ...flagLamps(this),
      ...registerTiles(this),
      controlUnit(this),
      this.flows,
      arithmeticUnit(this),
      monitor(this),
      this.formulaLine,
      this.formula,
      this.labels,
    );
  }
  /** A solid that can be lit by its name. */
  part(name, ...nodes) {
    const node = s('g', { class: 'solid' }, ...nodes);
    this.parts.set(name, node);
    return node;
  }
  /** A point on the upper face of the processor. */
  top(x, y, z = 0) {
    return this.at(x, y, TOP + z);
  }

  // ---- What the machine contains
  // view: {machine, scenes, index, whole}. Scenes before index have happened; whole: the instruction is over.
  show(view, still = false) {
    this.view = view;
    if (!this.layout) {
      this.fit();
      if (!this.layout) return;
    }
    if (this.arranged !== view.machine.program) {
      const old = this.tiles;
      this.arrange(view.machine.program);
      if (this.tiles.some(([name], k) => name !== old[k][0])) this.build();
    }
    const { machine, scenes, index, whole } = view;
    const scene = whole ? null : scenes[index];
    const done = new Set((whole ? scenes : scenes.slice(0, index)).flatMap(item => item.done));
    this.flows.replaceChildren();
    this.air.clear();
    this.labels.replaceChildren();
    this.gradual = Boolean(scene) && !still && !view.still && index > 0;
    this.moving = [];
    this.revealed = false;
    for (const node of this.parts.values()) node.classList?.remove('lit', 'written', 'wrong', ...COLOURS);
    // The first scene goes back to the state before the instruction: only what follows changes gradually.
    showContent(this, machine, done, whole || !scenes.length);
    this.gradual = Boolean(scene) && !still && !view.still;
    // At the end of the instruction every part keeps the colour of the phase in which it has worked, and the
    // paths of all the phases stay side by side.
    if (scene) this.light(scene.lit, scene.phase);
    else
      for (const item of scenes)
        this.light(
          item.phase === 'PC' || item.phase === 'Fetch'
            ? item.lit.filter(name => name !== 'controllo')
            : item.lit,
          item.phase,
        );
    if (!scene)
      for (const { phase, moves } of scenes)
        for (const { from, to } of moves) {
          const shift = (PHASES.indexOf(phase) - 2) * 2.4;
          this.flows.append(
            s('path', {
              class: 'trace ' + colour(phase),
              d: line(pathBetween(this, from, to)),
              transform: `translate(${shift} ${shift})`,
            }),
          );
        }
    const formula = scene
      ? scene.alu
      : (scenes
          .map(item => item.alu)
          .filter(Boolean)
          .at(-1) ?? '');
    this.compute(formula);
    const tags = scene
      ? scene.tags.filter(tag => !tag.done)
      : scenes.flatMap(item => item.tags).filter(tag => tag.done && tag.at !== 'controllo');
    this.tag(tags, scene?.phase ?? 'Write back');
    if (scene) {
      for (const move of scene.moves) {
        this.moving.push(
          this.air.add(
            new Packet({ ...move, points: pathBetween(this, move.from, move.to), phase: scene.phase }),
          ),
        );
      }
      this.pass(still || view.still ? 1 : 0);
    }
  }
  // How much of the scene has passed, from 0 to 1.
  pass(time) {
    for (const packet of this.moving) packet.pass(time, this.layout.width);
    if (time >= 0.9 && !this.revealed) {
      this.revealed = true;
      const { machine, scenes, index } = this.view;
      const scene = scenes[index];
      if (scene.done.length) {
        showContent(this, machine, new Set(scenes.slice(0, index + 1).flatMap(item => item.done)), false);
        this.light(scene.lit, scene.phase);
        this.tag(
          scene.tags.filter(tag => tag.done),
          scene.phase,
        );
      }
    }
  }
  light(names, phase) {
    const paint = (node, mark) => {
      if (node) {
        node.classList.remove(...COLOURS);
        node.classList.add(mark, colour(phase));
      }
    };
    for (const name of names) {
      const wrong = name.startsWith('errore:');
      const written = name.startsWith('scritto:');
      const key = name.replace(/^(?:errore|scritto):/, '');
      const mark = wrong ? 'wrong' : written ? 'written' : 'lit';
      const [area, address] = key.split(':');
      if (key === 'ram') {
        for (const part of ['istruzioni', 'dati', 'stack']) paint(this.parts.get('ram:' + part), 'wrong');
        continue;
      }
      if (area === 'istruzioni' || area === 'dati' || area === 'stack') {
        const from = area === 'dati' ? DATA : TEXT;
        const where = address === undefined ? (area === 'istruzioni' ? this.fetched : null) : BigInt(address);
        const cell = area === 'stack' || where === null ? null : Number((where - from) / 8n) % 8;
        paint(
          cell === null
            ? area === 'stack'
              ? this.parts.get('stack-top')
              : null
            : this.parts.get(`cell:${area}:${cell}`),
          mark,
        );
        const row = rowOf(this, area, address);
        if (row) paint(this.rows[area][row - 1].back, mark);
        continue;
      }
      paint(this.parts.get(key), mark);
    }
  }
  tag(tags, phase) {
    const taken = [];
    this.labels.replaceChildren(
      ...tags.map(({ at, text, done }) => {
        const [kind, which] = at.split(':');
        const [left0, top0] = this.spots.get(Number(which)) ?? [];
        const [x, y] = kind === 'reg' ? this.at(left0 + 15, top0 + 15, TOP + 8) : this.at(47, 185, TOP + 16);
        const shown = cut(text, 16);
        const width = shown.length * 13 * MONO + 12;
        const left = Math.min(Math.max(x - width / 2, 2), this.layout.width - width - 2);
        // A label that would cover another one goes higher.
        let up = y - 34;
        while (taken.some(([l, r, t]) => left < r + 3 && left + width > l - 3 && Math.abs(up - t) < 22))
          up -= 22;
        taken.push([left, left + width, up]);
        const label = s(
          'g',
          { class: `tag ${colour(phase)}${done ? ' done' : ''}` },
          s('path', {
            class: 'leader',
            d: line([
              [x, y - 4],
              [x, up + 20],
            ]),
          }),
          s('rect', { x: round(left), y: round(up), width, height: 20 }),
          s('text', { x: round(left + width / 2), y: round(up + 14.5), 'text-anchor': 'middle' }, shown),
        );
        if (this.gradual) appear(label);
        return label;
      }),
    );
  }
  compute(text) {
    this.formula.lastChild.textContent = cut(
      text || it`La ALU non lavora`,
      Math.floor((this.layout.formula.w - 12) / (13 * MONO)),
    );
    this.formula.classList.toggle('on', Boolean(text));
    this.formulaLine.classList.toggle('on', Boolean(text));
  }
}
