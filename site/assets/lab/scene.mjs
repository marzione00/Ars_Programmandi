// The drawing of the machine: memory, processor and screen as solids seen from above, in the style of the
// symbols of the site, with flat labels where a value must be read. It shows one scene of story.mjs at a
// time; the caller decides how much of the scene has passed.
import { it } from '../i18n.mjs';
import { DATA, TEXT } from './asm/text.mjs';
import { STACK_TOP, EXIT } from './asm/computer.mjs';
import { hex, place, real, short } from './asm/values.mjs';
import {
  s,
  line,
  round,
  plane,
  face,
  prism,
  cut,
  plate as sheet,
  colour,
  COLOURS,
  Packet,
  layers,
  appear,
  COS,
  SLOPE,
  MONO,
} from './draw.mjs';

export const PHASES = ['Fetch', 'Decode', 'Execute', 'Memory', 'Write back', 'PC'];

// Two arrangements: side by side, and one above the other for a phone or a narrow panel.
const WIDE = {
  width: 880,
  height: 492,
  chip: [648, 14, 1],
  trunk: 398,
  port: [50, 250],
  side: 'right',
  slab: { x: 74, k: 1 },
  plates: {
    istruzioni: { x: 150, y: 14, w: 226, rows: 6 },
    dati: { x: 150, y: 186, w: 226, rows: 5 },
    stack: { x: 150, y: 342, w: 226, rows: 6 },
  },
  chars: 25,
  screen: [748, 398, 1.04],
  text: [13, 16, 5],
  formula: { x: 424, y: 384, w: 262 },
  ground: 474,
  names: [
    ['RAM', 12, 146],
    [it`istruzioni e dati insieme`, 12, 161, true],
    ['CPU', 446, 44],
    ['bus', 406, 330, true],
  ],
};
const TALL = {
  width: 400,
  height: 496,
  chip: [212, 196, 0.82],
  trunk: 10,
  port: [0, 190],
  side: 'left',
  slab: { x: 346, k: 0.62 },
  plates: {
    istruzioni: { x: 26, y: 4, w: 262, rows: 4 },
    dati: { x: 26, y: 88, w: 180, rows: 4, plain: true, chars: 19 },
    stack: { x: 212, y: 88, w: 184, rows: 4, plain: true, below: 176, chars: 20 },
  },
  chars: 29,
  screen: [316, 446, 0.6],
  text: [9, 24, 3],
  formula: { x: 4, y: 452, w: 226 },
  ground: 442,
  names: [
    ['CPU', 24, 226],
    ['RAM', 330, 80],
  ],
};
const ROW = 18;
const LANE = 165;
const TOP = 16;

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
    const { width, height, chip, plates, slab } = this.layout;
    const at = (this.at = plane(...chip));
    this.parts = new Map();
    this.digits = new Map();
    this.rows = {};
    const part = (name, ...nodes) => {
      const node = s('g', { class: 'solid' }, ...nodes);
      this.parts.set(name, node);
      return node;
    };
    const word = (text, [x, y], name = 'on-top') =>
      s('text', { x: round(x), y: round(y), class: name, 'text-anchor': 'middle' }, text);
    const top = (x, y, z = 0) => at(x, y, TOP + z);
    // Pins under the visible edges, then the body of the processor.
    const pins = s('g', { class: 'pins' });
    for (let i = 1; i < 13; i++)
      for (const [x, y] of [
        [250, i * 19.2],
        [i * 19.2, 250],
      ]) {
        const [px, py] = at(x, y);
        pins.append(
          s('path', {
            d: line([
              [px, py - 2],
              [px, py + 9 * chip[2]],
            ]),
          }),
        );
      }
    const registers = this.tiles.map(([name, held]) => {
      const [x, y] = this.spots.get(held[0]);
      const tile = part(
        'reg:' + held[0],
        ...prism(at, x, y, TOP, 30, 30, 6),
        word(name, top(x + 15, y + 15, 1.5)),
      );
      for (const r of held) this.parts.set('reg:' + r, tile);
      return tile;
    });
    const flags = this.processor.flags.map(([key, name], k) => {
      const x = 34;
      const y = 8 + k * 24;
      const lamp = part(
        'flag:' + key,
        ...prism(at, x, y, TOP, 20, 20, 9),
        word('0', top(x + 10, y + 10, 5.5)),
        word(name, top(x - 11, y + 19, 3), 'on-chip'),
      );
      this.digits.set(key, lamp.children[3]);
      return lamp;
    });
    const alu = [
      [0, 0],
      [42, 0],
      [51, 15],
      [60, 0],
      [102, 0],
      [80, 56],
      [22, 56],
    ].map(([x, y]) => [x + 126, y + 182]);
    const h = 20;
    const body = part(
      'alu',
      face('side-l', [top(...alu[6], h), top(...alu[5], h), top(...alu[5]), top(...alu[6])]),
      face('side-r', [top(...alu[4], h), top(...alu[5], h), top(...alu[5]), top(...alu[4])]),
      face(
        'top',
        alu.map(point => top(...point, h)),
      ),
      word('ALU', top(177, 216, h - 4), 'on-big'),
    );
    const control = part(
      'controllo',
      ...prism(at, 16, 140, TOP, 62, 90, 14),
      word(it`controllo`, top(47, 185, 11), 'on-big'),
    );
    this.instruction = s('text', {
      class: 'on-control',
      'text-anchor': 'middle',
      x: round(top(47, 185, 11)[0]),
      y: round(top(47, 185, 11)[1] + 15),
    });
    control.append(this.instruction);
    const lanes = s('path', {
      class: 'lane',
      d:
        line([top(87, 14), top(87, 240)]) +
        line([top(20, LANE - 19), top(87, LANE - 19)]) +
        line([top(87, LANE), top(236, LANE)]),
    });
    const shelves = Object.entries(plates).map(([name, plate]) => this.shelf(name, plate, slab, part));
    const monitor = this.monitor(part);
    this.trunk = s('path', { class: 'bus' });
    this.flows = s('g', { class: 'flows' });
    this.labels = s('g', { class: 'labels' });
    const { formula } = this.layout;
    this.formula = s(
      'g',
      { class: 'formula-plate' },
      s('rect', { x: formula.x, y: formula.y, width: formula.w, height: 34 }),
      s('text', { x: formula.x + formula.w / 2, y: formula.y + 22, 'text-anchor': 'middle' }),
    );
    this.formulaLine = s('path', {
      class: 'leader',
      d: line([[formula.x + formula.w - 24, formula.y], top(177, 238)]),
    });
    const drawTrunk = ['istruzioni', 'dati', 'stack'].map(name => line(this.outside(name))).join('');
    this.trunk.setAttribute('d', drawTrunk + line(this.toScreen()));
    this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.svg.classList.toggle('tall', this.layout === TALL);
    const names = s(
      'g',
      { class: 'names' },
      ...this.layout.names.map(([text, x, y, small]) =>
        s('text', { x, y, class: small ? 'small' : undefined }, text),
      ),
    );
    this.svg.replaceChildren(
      names,
      this.trunk,
      ...shelves,
      pins,
      part('chip', ...prism(at, 0, 0, 0, 250, 250, TOP)),
      lanes,
      ...flags,
      ...registers,
      control,
      this.flows,
      body,
      monitor,
      this.formulaLine,
      this.formula,
      this.labels,
    );
  }
  // One of the three parts of the memory in use: a solid and the plate where its content can be read.
  shelf(name, plate, { x, k }, part) {
    const height = plate.rows * ROW + 8;
    const middle = plate.y + height / 2;
    const at = plane(x, middle - (name === 'stack' ? 14 : 34) * k - 4, k);
    const TITLES = { istruzioni: it`Istruzioni`, dati: it`Dati`, stack: it`Stack, dalla cima` };
    const solid = part('ram:' + name);
    this.parts.set('ram-at:' + name, at);
    if (name !== 'stack') {
      solid.append(...prism(at, 0, 0, 0, 84, 72, 16));
      for (let r = 0; r < 2; r++)
        for (let c = 0; c < 4; c++) {
          const cell = s(
            'g',
            { class: 'solid cell' },
            face('top', [
              at(6 + c * 19, 8 + r * 31, 16),
              at(21 + c * 19, 8 + r * 31, 16),
              at(21 + c * 19, 33 + r * 31, 16),
              at(6 + c * 19, 33 + r * 31, 16),
            ]),
          );
          this.parts.set(`cell:${name}:${r * 4 + c}`, cell);
          solid.append(cell);
        }
    }
    const side = this.layout.side === 'right';
    const edge = side ? plate.x : plate.x + plate.w;
    const [lx, ly] = side ? at(84, 0, 8) : at(0, 72, 8);
    const rows = (this.rows[name] = Array.from({ length: plate.rows - 1 }, (_, r) => {
      const y = plate.y + ROW * (r + 1) + 4;
      return {
        y: y + ROW / 2,
        chars: plate.chars ?? this.layout.chars,
        back: s('rect', { class: 'row', x: plate.x + 3, y, width: plate.w - 6, height: ROW }),
        text: s('text', { x: plate.x + 10, y: y + 13.5, class: 'row-text' }),
        end: s('text', { x: plate.x + plate.w - 9, y: y + 13.5, 'text-anchor': 'end', class: 'row-end' }),
      };
    }));
    return s(
      'g',
      { class: 'shelf' },
      ...(plate.plain
        ? []
        : [
            s('path', {
              class: 'leader',
              d: line([
                [lx, ly],
                [edge, ly],
              ]),
            }),
            solid,
          ]),
      sheet(plate.x, plate.y, plate.w, height),
      s('text', { x: plate.x + 10, y: plate.y + 15, class: 'plate-title' }, TITLES[name]),
      ...rows.flatMap(row => [row.back, row.text, row.end]),
    );
  }
  monitor(part) {
    const [x, y, k] = this.layout.screen;
    const at = plane(x, y, k);
    const front = (u, v) => at(u, 22, v);
    this.screenText = s('g', {
      class: 'screen-text',
      transform: `matrix(${round(COS * k * 100) / 100} ${round(50 * k) / 100} 0 ${k} ${front(8, 112).map(round).join(' ')})`,
    });
    return part(
      'schermo',
      ...prism(at, 28, -6, 0, 84, 46, 5),
      ...prism(at, 58, 6, 5, 22, 14, 22),
      ...prism(at, 0, 0, 24, 140, 22, 96),
      face('glass', [front(6, 114), front(134, 114), front(134, 30), front(6, 30)]),
      this.screenText,
    );
  }

  // ---- Paths. Inside the processor they follow the lanes; outside, the bus.
  exit(name) {
    const { port } = this.layout;
    const [kind, which] = name.split(':');
    if (kind === 'reg') {
      const [x, y] = this.spots.get(Number(which)).map(value => value + 15);
      return [
        [x, y, 8],
        [x + 18, y, 0],
        [x + 18, LANE, 0],
      ];
    }
    if (kind === 'flag') {
      const y = 8 + this.flags.indexOf(which) * 24 + 10;
      return [
        [44, y, 9],
        [87, y, 0],
        [87, LANE, 0],
      ];
    }
    if (kind === 'controllo')
      return [
        [78, 185, 6],
        [87, 185, 0],
        [87, LANE, 0],
      ];
    if (name === 'alu.a')
      return [
        [147, 186, 20],
        [147, LANE, 0],
      ];
    if (name === 'alu.b')
      return [
        [207, 186, 20],
        [207, LANE, 0],
      ];
    if (name === 'alu.r')
      return [
        [177, 236, 14],
        [177, 244, 0],
        [240, 244, 0],
        [240, LANE, 0],
      ];
    if (kind === 'porta')
      return port[1] === 250
        ? [
            [50, 250, 0],
            [50, 240, 0],
            [87, 240, 0],
            [87, LANE, 0],
          ]
        : [
            [0, 190, 0],
            [8, 190, 0],
            [8, LANE - 26, 0],
            [87, LANE - 26, 0],
            [87, LANE, 0],
          ];
    return null;
  }
  // From the edge of the processor to a part of the memory, or to the row that holds an address.
  outside(name) {
    const { plates, trunk, port } = this.layout;
    const [area, address] = name.split(':');
    const plate = plates[area];
    const [px, py] = this.at(...port, TOP / 2);
    const right = this.layout.side === 'right';
    const row = this.rowOf(area, address);
    const y = row ? this.rows[area][row - 1].y : plate.y + 12;
    const joint = [trunk, py + Math.abs(px - trunk) * (right ? SLOPE : -SLOPE)];
    if (plate.below)
      return [
        [px, py],
        joint,
        [trunk, plate.below],
        [plate.x + 30, plate.below],
        [plate.x + 30, plate.y + plate.rows * ROW + 8],
      ];
    return [[px, py], joint, [trunk, y], [right ? plate.x + plate.w : plate.x, y]];
  }
  toScreen() {
    const {
      screen: [x, y, k],
      ground,
    } = this.layout;
    const [px, py] = this.at(...this.layout.port, TOP / 2);
    const turn = py + Math.abs(px - this.layout.trunk) * (this.layout.side === 'right' ? SLOPE : -SLOPE);
    const [ex, ey] = plane(x, y, k)(28, 40, 0);
    return [
      [this.layout.trunk, turn],
      [this.layout.trunk, ground],
      [ex - (ground - ey) * 0, ground],
      [ex, ey],
    ];
  }
  route(from, to) {
    const inside = name => this.exit(name)?.map(([x, y, z]) => this.at(x, y, TOP + z));
    const a = inside(from);
    const b = inside(to);
    const port = inside('porta');
    if (a && b) {
      if ((from === 'porta' && to === 'controllo') || (from === 'controllo' && to === 'porta')) {
        const way =
          this.layout.port[1] === 250
            ? [
                [50, 250, 0],
                [50, 232, 0],
                [50, 218, 14],
              ]
            : [
                [0, 190, 0],
                [14, 190, 0],
                [26, 190, 14],
              ];
        const points = way.map(([x, y, z]) => this.at(x, y, TOP + z));
        return from === 'porta' ? points : points.reverse();
      }
      return [...a, ...b.reverse()];
    }
    const near = name =>
      name === 'schermo' ? [...this.outside('dati').slice(0, 1), ...this.toScreen()] : this.outside(name);
    if (a) {
      const start =
        from === 'porta'
          ? [port[0]]
          : from === 'controllo'
            ? this.route('controllo', 'porta')
            : [...a, ...port.slice().reverse()];
      return [...start, ...near(to)];
    }
    if (b) {
      const finish =
        to === 'porta'
          ? [port[0]]
          : to === 'controllo'
            ? this.route('porta', 'controllo')
            : [...port, ...b.slice().reverse()];
      return [...near(from).reverse(), ...finish];
    }
    // From the memory to the screen, or back: along the bus, without entering the processor.
    const [memory, screen] = from === 'schermo' ? [to, from] : [from, to];
    const way = [...this.outside(memory).slice(2).reverse(), ...this.toScreen().slice(1)];
    return screen === from ? way.reverse() : way;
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
    this.content(machine, done, whole || !scenes.length);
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
              d: line(this.route(from, to)),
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
          this.air.add(new Packet({ ...move, points: this.route(move.from, move.to), phase: scene.phase })),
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
        this.content(machine, new Set(scenes.slice(0, index + 1).flatMap(item => item.done)), false);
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
        const row = this.rowOf(area, address);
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

  // The registers, the flags and the memory as they are once the parts in `done` have happened.
  content(machine, done, whole) {
    const before = machine.last;
    const past = name => whole || !before || done.has(name);
    const { program } = machine;
    const { sp, fp, pc, names, bare } = this.processor;
    const regs = machine.regs.map((value, r) => (past('reg:' + r) ? value : before.regs[r]));
    const flags = past('flags') ? machine : before.flags;
    const old = past('memory') ? [] : before.writes;
    for (const key of this.flags) {
      this.parts.get('flag:' + key).classList.toggle('on', flags[key]);
      this.digits.get(key).textContent = Number(flags[key]);
    }
    const running = past('pc')
      ? machine.status === 'pronto' || machine.status === 'ingresso' || machine.status === 'errore'
        ? machine.instruction
        : null
      : before.instruction;
    const shown = running ?? machine.last?.instruction ?? program.instructions[0];
    this.instruction.textContent = cut(
      (machine.status === 'errore' ? shown : (before?.instruction ?? shown)).name,
      9,
    );
    // Instructions around the current one.
    const { instructions } = program;
    const at = shown.index;
    const count = this.rows.istruzioni.length;
    const from = Math.max(0, Math.min(at - Math.floor((count - 1) / 2), instructions.length - count));
    // The path of the fetch ends at the instruction that was read, also when the pc already points to the next.
    this.fetched = (before?.instruction && machine.status !== 'errore' ? before.instruction : shown).address;
    const read = (program.at.get(this.fetched)?.index ?? -1) - from + 1;
    this.fetchRow = read > 0 && read <= count ? read : null;
    this.rows.istruzioni.forEach((row, r) => {
      const item = instructions[from + r];
      this.row(
        row,
        item ? String(item.line).padStart(3) + ' ' + bare(item.source) : '',
        item === running ? pc : '',
        item === running ? 'now' : item === before?.instruction ? 'past' : '',
      );
    });
    // Memory before the instruction has written: the old bytes take the place of the new ones.
    const byte = (view, offset) => {
      let value = view.getUint8(offset);
      for (let w = old.length - 1; w >= 0; w--) {
        const [where, start, bytes] = old[w];
        if (where === view && offset >= start && offset < start + bytes.length) value = bytes[offset - start];
      }
      return value;
    };
    const word = (view, offset, size) => {
      let value = 0n;
      for (let k = size - 1; k >= 0; k--) value = (value << 8n) | BigInt(byte(view, offset + k));
      return value;
    };
    this.dataRows(machine, byte, word);
    // A push has already written below the top of the stack, which moves a moment later: the new cell is shown as well.
    const low = STACK_TOP - BigInt(machine.stack.length);
    const pushed = past('memory')
      ? before?.writes
          .map(([, , , address]) => address)
          .find(address => address < regs[sp] && address >= regs[sp] - 64n && address >= machine.regs[sp])
      : undefined;
    const top = pushed ?? regs[sp];
    this.stackFrom = top;
    this.rows.stack.forEach((row, r) => {
      const address = top + BigInt(r) * 8n;
      if (address < low || address + 8n > STACK_TOP) {
        this.row(row, '', '', '');
        return;
      }
      const value = word(machine.stackView, Number(address - low), 8);
      const where = place(program, value);
      this.row(
        row,
        '…' +
          hex(address).slice(-4) +
          ' ' +
          (where?.area === 'istruzioni'
            ? (row.chars < 22 ? '→ ' : it`torna a `) + where.name.replace(/^.*, /, '')
            : short(program, value)),
        address === regs[sp] ? names[sp] : address === regs[fp] ? names[fp] : '',
        address === regs[sp] ? 'top' : '',
      );
    });
    this.pile(Number((STACK_TOP - 64n - top) / 8n));
    // The last lines of the screen.
    const written = machine.screen(past('screen'));
    const [columns, tall, rows] = this.layout.text;
    const lines = written
      .split('\n')
      .flatMap(text => (text.length ? text.match(new RegExp(`.{1,${columns}}`, 'gu')) : ['']))
      .slice(-rows);
    this.screenText.replaceChildren(
      ...lines.map((text, i) => s('text', { x: 0, y: tall - 1 + i * tall }, text)),
    );
  }
  // text: a string, or the text before, the part to mark and the text after.
  row(row, text, end, mark) {
    const said = [text, end].flat().join('|');
    if (this.gradual && row.said !== undefined && row.said !== said) appear(row.text);
    row.said = said;
    if (Array.isArray(text))
      row.text.replaceChildren(text[0], s('tspan', { class: 'marked' }, text[1]), text[2]);
    else row.text.textContent = cut(text, row.chars - (end ? end.length + 1 : 0) + (end ? 0 : 2));
    row.end.textContent = end;
    row.back.setAttribute('class', 'row ' + mark);
  }
  // A line for each name of the program, in groups: the one used by the instruction is always there.
  dataRows(machine, byte, word) {
    const { program } = machine;
    const size = program.data.length;
    const rows = this.rows.dati;
    const labels = [...program.symbols]
      .filter(([, at]) => at >= DATA && at < DATA + BigInt(size))
      .sort((a, b) => (a[1] < b[1] ? -1 : 1));
    const starts = labels.length ? labels : size ? [[it`dati`, DATA]] : [];
    const touched =
      [
        ...(machine.last?.reads ?? []),
        ...(machine.last?.writes ?? []).map(([, , , address]) => ({ address })),
      ]
        .map(item => item.address)
        .find(address => address >= DATA && address < DATA + BigInt(size)) ??
      (machine.last?.service?.bytes ? machine.last.regs[machine.arch.call[2]] : undefined);
    const which = touched === undefined ? -1 : starts.findLastIndex(([, at]) => at <= touched);
    const first = Math.max(0, Math.min(which - 1, starts.length - rows.length));
    this.dataShown = [];
    rows.forEach((row, r) => {
      const item = starts[first + r];
      if (!item) {
        this.row(row, !size && !r ? it`nessun dato` : '', '', '');
        return;
      }
      const [label, at] = item;
      const start = Number(at - DATA);
      const end = first + r + 1 < starts.length ? Number(starts[first + r + 1][1] - DATA) : size;
      const cell = program.cells.get(start) ?? 1;
      const name = cut(label.replace(/^.+(?=\.)/, ''), 10);
      const room = row.chars - name.length - 1;
      const skip =
        which === first + r
          ? Math.max(0, Math.floor((Number(touched - DATA) - start) / cell) - (cell > 1 ? 1 : 4))
          : 0;
      const parts = [];
      let used = 0;
      let k = start + skip * cell;
      // The element used by the instruction stands out from the others of the same name.
      const target = which === first + r ? Number(touched - DATA) : -1;
      let mark = -1;
      if (cell === 1) {
        let text = '';
        while (k < end && text.length < room - 3) {
          const code = byte(machine.dataView, k);
          if (k === target) mark = text.length;
          k++;
          text += code >= 32 && code < 127 ? String.fromCharCode(code) : '·';
        }
        text = (skip ? '…"' : '"') + text + (k < end ? '"…' : '"');
        this.row(
          row,
          mark < 0 || end - start === 1
            ? name + ' ' + text
            : [
                name + ' ' + text.slice(0, mark + (skip ? 2 : 1)),
                text[mark + (skip ? 2 : 1)],
                text.slice(mark + (skip ? 3 : 2)),
              ],
          '',
          '',
        );
      } else {
        if (skip) parts.push('…');
        while (k + cell <= end) {
          const bits = word(machine.dataView, k, cell);
          const text = program.points?.has(k) ? real(BigInt(bits), cell) : short(program, bits, cell);
          if (used + text.length > room - 1) {
            parts.push('…');
            break;
          }
          if (target >= k && target < k + cell) mark = parts.length;
          parts.push(text);
          used += text.length + 1;
          k += cell;
        }
        this.row(
          row,
          mark < 0 || parts.length < 2
            ? name + ' ' + parts.join(' ')
            : [
                [name, ...parts.slice(0, mark)].join(' ') + ' ',
                parts[mark],
                ' ' + parts.slice(mark + 1).join(' '),
              ],
          '',
          '',
        );
      }
      this.dataShown.push([at, DATA + BigInt(end)]);
    });
  }
  // The row of a place, if it can be seen. Without an address: that of the instruction that was read.
  rowOf(area, where) {
    if (where === undefined) return area === 'istruzioni' ? this.fetchRow : null;
    const address = BigInt(where);
    if (area === 'dati') {
      const r = (this.dataShown ?? []).findIndex(([from, to]) => address >= from && address < to);
      return r < 0 ? null : r + 1;
    }
    if (area === 'stack' && this.stackFrom !== undefined) {
      const r = Number((address - this.stackFrom) / 8n);
      return address >= this.stackFrom && r < this.rows.stack.length ? r + 1 : null;
    }
    return null;
  }
  // The stack is a pile: a plate for every value pushed, up to eight.
  pile(depth) {
    const solid = this.parts.get('ram:stack');
    const at = this.parts.get('ram-at:stack');
    const count = Math.max(1, Math.min(9, depth + 2));
    solid.replaceChildren(
      ...Array.from({ length: count }, (_, k) => {
        const plate = s('g', { class: 'solid' }, ...prism(at, 4, 4, k * 8 - 18, 72, 62, 5));
        if (k === count - 1) this.parts.set('stack-top', plate);
        return plate;
      }),
    );
  }
}
