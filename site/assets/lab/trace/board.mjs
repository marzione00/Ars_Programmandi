// The drawing of a recorded program: on the left the calls in progress with their names, the expression that
// is being computed and the screen; on the right the objects in memory, in the middle on a phone. An arrow joins a name to its object.
// Every object keeps its place for as long as it lives. A recording with operations on whole vectors also has
// a bench at the top, with the operands one above the other and the result below them.
import { it } from '../../common/i18n.mjs';
import { COLOURS, Packet, appear, colour, cut, layers, line, plate, s, slide } from '../drawing/draw.mjs';
import { drawArrows } from './board-arrows.mjs';
import { drawObject } from './board-objects.mjs';
import { drawOperands } from './board-operands.mjs';
import { drawStack } from './board-stack.mjs';
import { GAP, Plan, ROW, TITLE } from './plan.mjs';

// Side by side, and one above the other for a phone or a narrow panel. trunk: the ways of the values, first
// those of the names and then those of the objects. near and far: the ways of the arrows, on the two sides.
const WIDE = {
  width: 880,
  frames: { x: 12, w: 304, rows: 9, most: 400 },
  trunk: [326, 334],
  near: [364, 344],
  heap: { x: 378, w: 462, most: 600, rows: 7 },
  far: [850, 874],
  lines: 4,
  bench: { x: 12, w: 850, label: 196, row: 46, height: 172 },
};
const TALL = {
  width: 400,
  frames: { x: 46, w: 348, rows: 6, most: 260 },
  trunk: [36, 42],
  near: [30, 8],
  heap: { x: 62, w: 304, most: 480, rows: 6 },
  far: [374, 396],
  lines: 3,
  tall: true,
  bench: { x: 8, w: 384, label: 30, row: 62, height: 216, above: true },
};
const SUM = 36;
const LOW = GAP + SUM + GAP;

// A part of a sequence is reached from above, so that the way does not cross the values before it.
const entry = ([x, y, above], lane) =>
  above === undefined
    ? [
        [x, y],
        [lane, y],
      ]
    : [
        [x, y],
        [x, above],
        [lane, above],
      ];

export class Board {
  constructor(host) {
    this.host = host;
    this.view = null;
    this.layout = null;
    this.plans = new Map();
    this.moving = [];
    this.svg = s('svg', { class: 'machine-drawing board', 'aria-hidden': 'true', focusable: 'false' });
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
      this.plans.clear();
      if (this.view) this.show(this.view);
    }
  }
  plan(recording) {
    if (this.recording !== recording) {
      this.plans.clear();
      this.recording = recording;
    }
    if (!this.plans.has(this.layout)) this.plans.set(this.layout, new Plan(recording, this.layout));
    return this.plans.get(this.layout);
  }

  // view: {recording, n, state, scenes, index, whole}. With whole, the state after the step with the paths
  // of all its scenes; otherwise the scene number index, whose state changes when the movement ends.
  show(view) {
    this.view = view;
    if (!this.layout) {
      this.fit();
      if (!this.layout) return;
    }
    const { scenes = [], index, whole, still } = view;
    const scene = whole ? null : scenes[index];
    this.revealed = !scene;
    this.gradual = Boolean(scene) && !still;
    this.linked = this.linked && this.gradual;
    this.air.clear();
    this.draw(scene ? scene.from : view.state, scene?.to);
    if (scene) {
      this.light(scene.lit, scene.phase);
      this.compute(scene.formula, scene.phase);
      for (const move of scene.moves) {
        const points = this.route(move.from, move.to);
        if (!points) continue;
        this.moving.push(
          this.air.add(
            new Packet({ ...move, points, phase: scene.phase, below: this.moving.length % 2 === 1 }),
          ),
        );
      }
      this.pass(still ? 1 : 0);
    } else {
      for (const item of scenes)
        this.light(
          item.lit.filter(name => name !== 'conto'),
          item.phase,
        );
      const last = scenes.findLast(({ formula }) => formula);
      this.compute(last?.formula ?? '', last?.phase);
      for (const { phase, moves } of scenes)
        for (const { from, to } of moves) {
          const points = from.startsWith('banco:') ? null : this.route(from, to);
          if (points) this.flows.append(s('path', { class: 'trace ' + colour(phase), d: line(points) }));
        }
    }
  }
  pass(time) {
    for (const packet of this.moving) packet.pass(time, this.layout.width);
    if (time < 0.9 || this.revealed) return;
    this.revealed = true;
    const { scenes, index } = this.view;
    const scene = scenes[index];
    if (scene.to === scene.from && !scene.bench) return;
    this.draw(scene.to, null, true);
    this.light(scene.lit, scene.phase);
    this.compute(scene.formula, scene.phase);
  }

  // ---- A state: calls, objects, arrows, expression and screen
  // moving: the values on their way stay where they are.
  draw(state, next, moving = false) {
    const { layout } = this;
    const { recording } = this.view;
    const plan = this.plan(recording);
    const { width, frames, heap, lines, tall } = layout;
    const screen = TITLE + lines * ROW + 4;
    const low = LOW + screen + 8;
    const head = recording.bench ? layout.bench.height + GAP : 0;
    const lift = head && head + SUM + GAP;
    const under = head ? GAP + screen + 8 : low;
    const height = tall
      ? lift + plan.stack + 38 + Math.max(plan.heap, 24) + under
      : Math.max(lift + plan.stack + under, head + plan.heap + 30);
    this.state = state;
    this.where = plan.places[this.view.n - recording.first];
    this.places = new Map();
    this.parts = new Map();
    if (!moving) this.moving = [];
    this.flows = s('g', { class: 'flows' });
    const before = this.marks ?? new Map();
    this.marks = new Map();
    this.lift = lift;
    this.top = tall ? lift + plan.stack + 38 : head + 28;
    this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.svg.classList.toggle('tall', Boolean(tall));
    this.air.moving.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const stack = drawStack(this, state);
    const objects = [...state.heap.values()].map(object => drawObject(this, object, plan)).filter(Boolean);
    const hidden = state.heap.size - objects.length;
    const arrows = drawArrows(this, state);
    // The expression and the screen stay at the bottom, whatever is above them. With a bench, the
    // expression is right below it.
    const floor = height - 8 - screen;
    const sum = head ? head + 4 : floor - GAP - SUM;
    const side = tall ? frames.x : frames.x + frames.w;
    this.formula = s(
      'g',
      { class: 'formula-plate' },
      s('rect', { x: frames.x, y: sum, width: frames.w, height: SUM }),
      s('text', { x: frames.x + frames.w / 2, y: sum + 23, 'text-anchor': 'middle' }),
    );
    this.places.set('conto', [side, sum + SUM / 2]);
    this.svg.replaceChildren(
      s(
        'g',
        { class: 'names' },
        s('text', { x: heap.x, y: this.top - 12 }, this.view.heading ?? it`Oggetti in memoria`),
        state.heap.size
          ? null
          : s('text', { x: heap.x, y: this.top + 14, class: 'small' }, it`nessuno, per ora`),
        hidden > 0
          ? s(
              'text',
              { x: heap.x + heap.w, y: this.top - 12, class: 'small', 'text-anchor': 'end' },
              hidden === 1 ? it`e un altro` : it`e altri ${hidden}`,
            )
          : null,
      ),
      arrows,
      ...stack,
      ...objects,
      this.formula,
      drawScreen(this, state, floor, screen, side),
      recording.bench ? drawOperands(this, 4) : '',
      this.flows,
    );
    // The state of a scene continues that of the scene before it; a step at rest is not followed by its beginning.
    if (this.linked && this.drawn === layout) this.follow(before);
    this.drawn = layout;
    this.linked = this.gradual;
  }
  // From a state to the next one: what is new comes in, what has moved slides, what is over goes away.
  mark(key, node, x, y, said) {
    this.marks.set(key, { node, x, y, said });
    return node;
  }
  follow(before) {
    for (const [key, { node, x, y, said }] of this.marks) {
      const old = before.get(key);
      if (!old) appear(node);
      else if (old.x !== x || old.y !== y) slide(node, old.x - x, old.y - y);
      else if (old.said !== said) appear(key.startsWith('freccia:') ? node : node.lastChild);
    }
    for (const [key, { node }] of before)
      if (!this.marks.has(key) && /^(?:riquadro|oggetto):/.test(key)) this.air.leave(node);
  }

  // ---- Movements
  route(from, to) {
    const {
      trunk: [first, second],
    } = this.layout;
    const a = this.places.get(from);
    const b = this.places.get(to);
    const middle = this.places.get('conto');
    if (!a || !b) return null;
    if (from.startsWith('banco:') && to.startsWith('banco:')) return [a, b];
    if (from !== 'conto' && to !== 'conto') return this.route(from, 'conto').concat(this.route('conto', to));
    const other = from === 'conto' ? b : a;
    const lane = /^(?:parte|oggetto)/.test(from === 'conto' ? to : from) ? second : first;
    const points = [...entry(other, lane), [lane, middle[1]], middle];
    return from === 'conto' ? points.toReversed() : points;
  }
  light(places, phase) {
    const before = this.shining;
    this.shining = new Set();
    for (const name of places)
      for (const key of [name, 'freccia:' + name])
        for (const node of this.parts.get(key) ?? []) {
          node.classList.remove(...COLOURS);
          node.classList.add('lit', colour(phase));
          this.shining.add(key + phase);
          if (this.gradual && !before?.has(key + phase)) appear(node);
        }
  }
  compute(text, phase) {
    const { frames } = this.layout;
    const node = this.formula;
    if (this.linked && text && text !== this.computed) appear(node.lastChild);
    this.computed = text;
    node.lastChild.textContent = cut(text || it`nessun calcolo`, Math.floor((frames.w - 14) / 7.9));
    node.classList.remove(...COLOURS);
    node.classList.toggle('on', Boolean(text));
    if (text && phase) node.classList.add(colour(phase));
  }
}
function drawScreen(board, state, y, height, side) {
  const {
    frames: { x, w },
    lines,
  } = board.layout;
  const text = board.view.recording.printed(0, state.out);
  const room = Math.floor((w - 22) / 7.9);
  const rows = text
    .split('\n')
    .flatMap(row => (row.length ? row.match(new RegExp(`.{1,${room}}`, 'gu')) : ['']));
  if (rows.length > 1 && rows.at(-1) === '') rows.pop();
  const fresh = board.linked && text !== board.written;
  board.written = text;
  const sheet = plate(x, y, w, height);
  board.parts.set('schermo', [sheet]);
  board.places.set('schermo', [side, y + height / 2]);
  return s(
    'g',
    { class: 'screen' },
    sheet,
    s('text', { x: x + 11, y: y + 15, class: 'plate-title' }, it`Schermo`),
    ...rows.slice(-lines).map((row, i, all) => {
      const node = s('text', { x: x + 11, y: y + TITLE + 13 + i * ROW, class: 'row-text shown' }, row);
      if (fresh && i === all.length - 1) appear(node);
      return node;
    }),
  );
}
