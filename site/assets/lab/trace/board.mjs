// The drawing of a recorded program: on the left the calls in progress with their names, the expression that
// is being computed and the screen; on the right the objects in memory, in the middle on a phone. An arrow joins a name to its object.
// Every object keeps its place for as long as it lives. A recording with operations on whole vectors also has
// a bench at the top, with the operands one above the other and the result below them.
import { it } from '../../i18n.mjs';
import {
  s,
  line,
  plane,
  face,
  prism,
  cut,
  plate,
  colour,
  COLOURS,
  Packet,
  layers,
  appear,
  slide,
  COS,
} from '../draw.mjs';

const ROW = 18;
const TITLE = 22;
const GAP = 14;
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
const PLATE = 300;
const HEAD = 19;
const CELL = 7.3;
const TILE = 26;
const SUM = 36;
const LOW = GAP + SUM + GAP;

// Decided once for the whole recording: how each object is drawn and where it stands at every step.
class Plan {
  constructor(recording, layout) {
    this.shapes = new Map();
    this.places = [];
    this.heap = 0;
    this.right = layout.heap.x;
    const { frames, heap } = layout;
    const { states, steps } = recording;
    const known = new Map();
    for (const { heap: objects } of states) {
      for (const [id, object] of objects) {
        const seen = known.get(id) ?? { size: 0, width: 0, form: object.form, rows: 0, columns: [] };
        if (object.items !== seen.last) {
          seen.last = object.items;
          seen.size = Math.max(seen.size, object.size);
          seen.rows = Math.max(seen.rows, object.items.length);
          for (const { text, ref } of object.items) seen.width = Math.max(seen.width, ref ? 1 : text.length);
          if (object.form === 'tabella')
            for (const cells of [object.where, ...object.items.map(({ text }) => text)].map(cellsOf))
              cells.forEach((cell, j) => {
                seen.columns[j] = Math.max(seen.columns[j] ?? 2, cell.length);
              });
        }
        known.set(id, seen);
      }
    }
    for (const [id, { size, width, form, rows, columns }] of known)
      this.shapes.set(
        id,
        form === 'tabella' ? tableOf(columns, rows, heap) : shapeOf(form, size, width, rows, heap),
      );
    // An object takes the first free room, from the top, and keeps it. When there is none, the objects that
    // the program has not used for the longest time leave theirs to those of the current step.
    const taken = new Map();
    const used = new Map();
    let shared = new Map();
    states.forEach(({ heap: objects }, k) => {
      const past = k ? states[k - 1].heap : objects;
      const step = steps[k - 1];
      const now = new Set(step ? step.values.map(({ ref }) => ref).filter(ref => objects.has(ref)) : []);
      let moved = false;
      for (const [id, object] of objects) if (past.get(id)?.items !== object.items) now.add(id);
      for (const id of [...taken.keys()])
        if (!objects.has(id) && !past.has(id)) {
          taken.delete(id);
          moved = true;
        }
      for (const id of now) used.set(id, k);
      for (const id of [...now, ...objects.keys()]) {
        if (taken.has(id)) continue;
        const y = this.room(
          taken,
          id,
          heap.most,
          now.has(id)
            ? [...taken.keys()]
                .filter(other => !now.has(other))
                .sort((a, b) => (used.get(a) ?? 0) - (used.get(b) ?? 0))
            : [],
        );
        if (y === null) continue;
        taken.set(id, y);
        moved = true;
        this.heap = Math.max(this.heap, y + this.shapes.get(id).height);
        this.right = Math.max(this.right, heap.x + this.shapes.get(id).wide);
      }
      if (moved || !k) shared = new Map(taken);
      this.places.push(shared);
    });
    this.stack = Math.max(
      0,
      ...states.map(({ stack, hidden }) =>
        Math.min(
          frames.most,
          stack.reduce((sum, frame) => sum + tallness(frame, frames.rows) + GAP, hidden ? 16 : 0),
        ),
      ),
    );
  }
  room(taken, id, most, leaving) {
    const { height } = this.shapes.get(id);
    for (;;) {
      const busy = [...taken]
        .map(([other, y]) => [y, y + this.shapes.get(other).height])
        .sort((a, b) => a[0] - b[0]);
      let y = 0;
      for (const [from, to] of busy) if (y + height > from && y < to) y = to;
      if (y + height <= most) return y;
      if (!leaving.length) return null;
      taken.delete(leaving.shift());
    }
  }
}
// The height of a call with its names.
const rowsOf = ({ vars, rest }, most) => Math.max(1, Math.min(most, vars.length + rest));
const tallness = (frame, most) => TITLE + rowsOf(frame, most) * ROW + 4;
// Short values stand on cubes, one beside the other; longer ones, attributes and keys go on the rows of a plate.
function shapeOf(form, size, width, rows, { w, rows: most }) {
  if ((form === 'sequenza' || form === 'insieme') && width <= 9) {
    const side = width <= 5 ? 30 : width <= 6 ? 34 : 44;
    const pitch = side * COS * 2 + 4;
    const across = Math.floor(w / pitch);
    const down = Math.max(1, Math.min(3, Math.ceil(Math.min(size, across * 3) / across)));
    const rise = side + 12 + (form === 'sequenza' ? 21 : 9);
    const columns = Math.min(across, Math.max(1, size));
    return {
      cubes: true,
      side,
      pitch,
      across,
      down,
      rise,
      wide: columns * pitch,
      height: 32 + down * rise + GAP - 6,
    };
  }
  const shown = Math.max(1, Math.min(most, rows));
  return { cubes: false, rows: shown, wide: PLATE, height: TITLE + shown * ROW + 4 + GAP };
}

// A table: a row for each case, a column for each variable. Those that do not fit are announced.
const cellsOf = text => (text === '' ? [] : text.split('\u001f'));
function tableOf(widths, rows, { w, tall }) {
  const names = 46;
  const columns = [];
  let x = names;
  for (const [j, length] of widths.entries()) {
    const wide = Math.min(14, length) * CELL + 13;
    if (x + wide > w - 6 - (j < widths.length - 1 ? 16 : 0)) break;
    columns.push([x, wide]);
    x += wide;
  }
  const shown = Math.max(1, rows);
  return {
    table: true,
    columns,
    rows: shown,
    wide: Math.max(x + (columns.length < widths.length ? 20 : 4), 150),
    height: TITLE + HEAD + shown * ROW + 14 + GAP,
  };
}
// A number that does not fit loses its last digits, not its size.
const short = (text, room) => {
  if (text.length <= room) return text;
  const value = Number(text);
  if (text.trim() && Number.isFinite(value))
    for (let digits = room; digits > 0; digits--) {
      const said = String(Number(value.toPrecision(digits)));
      if (said.length <= room) return said;
    }
  return cut(text, room);
};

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
    const stack = this.stack(state);
    const objects = [...state.heap.values()].map(object => this.object(object, plan)).filter(Boolean);
    const hidden = state.heap.size - objects.length;
    const arrows = this.arrows(state);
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
      this.screen(state, floor, screen, side),
      recording.bench ? this.bench(4) : '',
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
  stack({ stack, hidden }) {
    const { frames, tall } = this.layout;
    const total = stack.reduce((sum, frame) => sum + tallness(frame, frames.rows) + GAP, hidden ? 16 : 0);
    const open = new Set();
    // Without room for everything, the call in progress and the file keep theirs; the others show only their name.
    let room = frames.most - stack.length * (TITLE + 6);
    for (const frame of total <= frames.most
      ? stack
      : [stack.at(-1), stack[0], ...stack.slice(1, -1).toReversed()]) {
      const need = tallness(frame, frames.rows) + GAP - TITLE - 6;
      if (total <= frames.most || need <= room) {
        open.add(frame.id);
        room -= need;
      }
    }
    let y = 4 + this.lift;
    const out = [];
    stack.forEach((frame, k) => {
      const { id, name, vars, rest } = frame;
      const current = k === stack.length - 1;
      const whole = open.has(id);
      const rows = whole ? rowsOf(frame, frames.rows) : 0;
      const height = TITLE + rows * ROW + (whole ? 4 : -2);
      const { x, w } = frames;
      const sheet = plate(x, y, w, height);
      const group = s(
        'g',
        { class: 'call' + (current ? ' current' : '') },
        sheet,
        s('text', { x: x + 11, y: y + 15, class: 'plate-title' }, cut(name, Math.floor((w - 24) / 7.4))),
      );
      this.parts.set('riquadro:' + id, [sheet]);
      this.places.set('riquadro:' + id, [tall ? x : x + w, y + 11]);
      const shown = whole
        ? this.window(vars, rows, rest, item => `nome:${id}:${item.label}`)
        : { items: [], rest: 0 };
      shown.items.forEach((item, r) =>
        this.row(group, `nome:${id}:${item.label}`, item, x, y + TITLE + r * ROW, w, tall ? 'left' : 'right'),
      );
      if (shown.rest)
        group.append(
          s(
            'text',
            { x: x + 11, y: y + TITLE + (rows - 1) * ROW + 13, class: 'row-text more' },
            shown.rest === 1 ? it`… un altro nome` : it`… altri ${shown.rest} nomi`,
          ),
        );
      if (whole && !vars.length)
        group.append(
          s('text', { x: x + 11, y: y + TITLE + 13, class: 'row-text more' }, it`ancora nessun nome`),
        );
      if (!whole)
        for (const { label } of vars) this.places.set(`nome:${id}:${label}`, [tall ? x : x + w, y + 11]);
      out.push(this.mark('riquadro:' + id, group, x, y));
      y += height + (whole ? GAP : 8);
      if (!k && hidden) {
        out.push(
          s(
            'text',
            { x: x + 11, y: y + 4, class: 'row-text more' },
            it`… altre ${hidden} chiamate in attesa`,
          ),
        );
        y += 16;
      }
    });
    return out;
  }
  // The rows that fit, among which there is always the one used by the scene.
  window(items, rows, rest, name) {
    const total = items.length + rest;
    if (total <= rows) return { items, rest: 0 };
    const wanted = new Set(
      (this.view.whole ? (this.view.scenes ?? []) : [this.view.scenes?.[this.view.index]]).flatMap(scene =>
        scene ? [...scene.lit, ...scene.moves.flatMap(({ from, to }) => [from, to])] : [],
      ),
    );
    const kept = items.slice(0, rows - 1);
    for (const item of items.slice(rows - 1))
      if (wanted.has(name(item))) {
        const free = kept.findLastIndex(other => !wanted.has(name(other)));
        if (free >= 0) kept.splice(free, 1, item);
      }
    return { items: items.filter(item => kept.includes(item)), rest: total - kept.length };
  }
  // Where the arrow of a value goes: another name, an element of an object or the whole object.
  target({ ref, to, part }) {
    return to ? `nome:${to[0]}:${to[1]}` : part !== undefined ? `parte:${ref}:${part}` : 'oggetto:' + ref;
  }
  row(sheet, place, item, x, y, w, side) {
    // Inside its plate a row has its own place, that follows the plate.
    const group = s('g', {});
    const top = this.rowsFrom?.get(sheet) ?? y;
    (this.rowsFrom ??= new WeakMap()).set(sheet, top);
    sheet.append(group);
    this.mark(place, group, 0, y - top, item.text);
    const { label, text, ref, to, at, own, head } = item;
    const arrow = to || (ref && this.state.heap.has(ref));
    const left = x + (side === 'left' && arrow ? 20 : 11) + (at ? 34 : 0);
    const back = s('rect', { class: 'row', x: x + 3, y, width: w - 6, height: ROW });
    const room = Math.floor((x + w - left - 15) / 7.9);
    const name = cut(label, Math.max(6, room - 7));
    group.append(
      back,
      at ? s('text', { x: left - 34, y: y + 13.5, class: 'address' }, '…' + at.toString(16).slice(-3)) : '',
      s('text', { x: left, y: y + 13.5, class: 'row-text' }, name),
    );
    if (head) {
      group.append(
        s(
          'text',
          { x: x + w - 9, y: y + 13.5, 'text-anchor': 'end', class: 'row-value quiet' },
          cut(text, Math.max(3, room - name.length - 1)),
        ),
      );
    } else if (!arrow) {
      group.append(
        s(
          'text',
          { x: x + w - 9, y: y + 13.5, 'text-anchor': 'end', class: 'row-value' },
          cut(text, Math.max(3, room - name.length - 1)),
        ),
      );
    } else {
      const px = side === 'left' ? x + 10 : x + w - 11;
      if (!own) group.append(s('circle', { class: 'port', cx: px, cy: y + 9, r: 3.6 }));
      if (side === 'right' && at && !own)
        group.append(
          s(
            'text',
            { x: x + w - 20, y: y + 13.5, 'text-anchor': 'end', class: 'row-value quiet' },
            cut(text, Math.max(3, room - name.length - 3)),
          ),
        );
      if (side === 'left')
        group.append(
          s(
            'text',
            { x: x + w - 9, y: y + 13.5, 'text-anchor': 'end', class: 'row-value quiet' },
            cut(
              at && !own ? text : (this.state.heap.get(ref)?.title ?? text),
              Math.max(3, room - name.length - 3),
            ),
          ),
        );
    }
    this.parts.set(place, [back]);
    this.places.set(place, [side === 'left' ? x : x + w, y + 9]);
  }
  object(object, plan) {
    const place = this.where.get(object.id);
    const shape = plan.shapes.get(object.id);
    if (place === undefined) return null;
    const { heap } = this.layout;
    const x = heap.x;
    const y = this.top + place;
    const group = s('g', { class: 'object' });
    const key = 'oggetto:' + object.id;
    const said = `${object.title}${object.form === 'campi' || (object.where && object.size === 1) || /\[\d+\]$/.test(object.title) ? '' : object.size === 1 ? it`, 1 elemento` : it`, ${object.size} elementi`}${object.where ? ', ' + object.where : ''}`;
    if (shape.cubes) {
      const { side, pitch, across, down, rise } = shape;
      const most = across * down;
      const wanted = this.touched(object);
      const from = Math.max(0, Math.min(object.items.length - most, Math.max(0, wanted - most + 2)));
      const shown = object.items.slice(from, from + most);
      const solids = [];
      group.append(
        s(
          'text',
          { x, y: y + 12, class: 'plate-title' },
          said + (object.size > shown.length ? it`, qui da ${from} a ${from + shown.length - 1}` : ''),
        ),
      );
      if (!shown.length) {
        const tray = s(
          'g',
          { class: 'solid hollow' },
          ...prism(plane(x + side * COS, y + 34), 0, 0, 0, side, side, 6),
        );
        group.append(tray);
        solids.push(tray);
      }
      shown.forEach((item, i) => {
        const cx = x + side * COS + (i % across) * pitch;
        const cy = y + 34 + Math.floor(i / across) * rise;
        const at = plane(cx, cy);
        const cube = s('g', { class: 'solid' }, ...prism(at, 0, 0, 0, side, side, 12));
        const arrow = item.to || (item.ref && this.state.heap.has(item.ref));
        cube.append(
          arrow
            ? s('circle', { class: 'port', cx, cy: cy + side / 2 - 12, r: 3.6 })
            : s(
                'text',
                { x: cx, y: cy + side / 2 - 8, class: 'on-top', 'text-anchor': 'middle' },
                cut(item.text, side < 34 ? 5 : side < 40 ? 6 : 9),
              ),
        );
        if (item.label)
          group.append(
            s('text', { x: cx, y: cy + side + 12, class: 'index', 'text-anchor': 'middle' }, item.label),
          );
        group.append(cube);
        solids.push(cube);
        const name = `parte:${object.id}:${from + i}`;
        this.mark(name, cube, cx - x, cy - y, item.text);
        this.parts.set(name, [cube]);
        this.places.set(name, [cx, cy + side / 2 - 6, cy - 17]);
        this.places.set('uscita:' + name, [
          [cx, cy + side / 2 - 12],
          [cx, cy + side + 3],
        ]);
      });
      const count = Math.min(across, Math.max(1, shown.length));
      const middle = y + 34 + side / 2 - 4;
      this.parts.set(key, solids);
      this.places.set(key, [x, middle]);
      this.places.set('retro:' + key, [x + count * pitch - 4, middle]);
      return this.mark(key, group, x, y);
    }
    if (shape.table) return this.table(object, shape, x, y, key, group);
    const w = PLATE;
    const block = s('g', { class: 'solid' }, ...prism(plane(x + 22, y + 6), 0, 0, 0, 25, 25, 9));
    const left = x + 56;
    const height = TITLE + shape.rows * ROW + 4;
    const sheet = plate(left, y, w - 56, height);
    group.append(
      s('path', {
        class: 'leader',
        d: line([
          [x + 44, y + 14],
          [left, y + 14],
        ]),
      }),
      block,
      sheet,
      s('text', { x: left + 11, y: y + 15, class: 'plate-title' }, cut(said, 30)),
    );
    const shown = this.window(
      object.items,
      shape.rows,
      object.size - object.items.length,
      item => `parte:${object.id}:${object.items.indexOf(item)}`,
    );
    shown.items.forEach((item, r) => {
      const name = `parte:${object.id}:${object.items.indexOf(item)}`;
      const at = y + TITLE + r * ROW;
      this.row(group, name, item, left, at, w - 56, 'right');
      this.places.set('uscita:' + name, [[left + w - 56, at + 9]]);
      this.places.set(name, [left, at + 9]);
    });
    if (shown.rest)
      group.append(
        s(
          'text',
          { x: left + 11, y: y + TITLE + (shape.rows - 1) * ROW + 13, class: 'row-text more' },
          it`… altri ${shown.rest}`,
        ),
      );
    if (!object.items.length)
      group.append(s('text', { x: left + 11, y: y + TITLE + 13, class: 'row-text more' }, it`vuoto`));
    this.parts.set(key, [block]);
    this.places.set(key, [x, y + 18]);
    this.places.set('retro:' + key, [left + w - 56, y + 12]);
    return this.mark(key, group, x, y);
  }
  table(object, { columns, rows, wide }, x, y, key, group) {
    const { size, items, title } = object;
    const head = cellsOf(object.where);
    const total = Math.min(rows, items.length);
    const height = TITLE + HEAD + Math.max(1, total) * ROW + 5;
    const deep = 6;
    const end = x + wide - deep;
    const low = y + height;
    const slab = s(
      'g',
      { class: 'solid table' },
      face('side-l', [
        [x, low],
        [end, low],
        [end + deep, low + deep],
        [x + deep, low + deep],
      ]),
      face('side-r', [
        [end, y],
        [end + deep, y + deep],
        [end + deep, low + deep],
        [end, low],
      ]),
      face('top', [
        [x, y],
        [end, y],
        [end, low],
        [x, low],
      ]),
    );
    const last = columns.at(-1);
    const missing = head.length - columns.length;
    const line = y + TITLE + HEAD - 2;
    group.append(
      slab,
      s('text', { x: x + 9, y: y + 15, class: 'plate-title' }, cut(title, Math.floor((wide - 20) / 7.4))),
      s('path', { class: 'grid-line', d: `M${x + 4} ${line}H${end - 4}` }),
      ...columns.map(([left, room], j) =>
        s(
          'text',
          { x: x + left + room - 7, y: line - 5, 'text-anchor': 'end', class: 'table-head' },
          cut(head[j] ?? '', Math.floor((room - 10) / CELL)),
        ),
      ),
      missing > 0
        ? s('text', { x: x + last?.[0] + last?.[1] + 4, y: line - 5, class: 'table-head' }, '…')
        : '',
    );
    items.slice(0, rows).forEach((item, i) => {
      const top = y + TITLE + HEAD + i * ROW;
      const back = s('rect', { class: 'row', x: x + 3, y: top, width: end - x - 6, height: ROW });
      const cells = cellsOf(item.text);
      const name = `parte:${object.id}:${i}`;
      group.append(
        back,
        s('text', { x: x + 9, y: top + 13, class: 'index' }, cut(item.label, 5)),
        ...columns.map(([left, room], j) =>
          s(
            'text',
            { x: x + left + room - 7, y: top + 13, 'text-anchor': 'end', class: 'row-value' },
            short(cells[j] ?? '', Math.floor((room - 10) / CELL)),
          ),
        ),
      );
      this.parts.set(name, [back]);
      this.places.set(name, [x, top + 9]);
    });
    if (!total)
      group.append(
        s('text', { x: x + 9, y: y + TITLE + HEAD + 13, class: 'row-text more' }, it`nessuna riga`),
      );
    else if (size > total)
      group.append(
        s(
          'text',
          { x: end - 8, y: y + 15, 'text-anchor': 'end', class: 'index' },
          it`qui le prime ${total} righe`,
        ),
      );
    this.parts.set(key, [slab]);
    this.places.set(key, [x, y + 12]);
    this.places.set('retro:' + key, [x + wide, y + 12]);
    return this.mark(key, group, x, y);
  }
  // The operands of an operation, each element above the one it works with. ghost: an element that R repeats.
  bench(y) {
    const { scenes = [], index, whole } = this.view;
    const { x, w, label, row, height, above } = this.layout.bench;
    const scene = whole ? scenes.findLast(({ bench }) => bench) : scenes[index];
    const bench = scene?.bench;
    const group = s(
      'g',
      { class: 'bench' + (scene ? ' ' + colour(scene.phase) : '') },
      plate(x, y, w, height),
    );
    group.append(
      s(
        'text',
        { x: x + 11, y: y + 15, class: 'plate-title' },
        bench ? it`Banco: ` + cut(bench.title, Math.floor((w - 90) / 7.4)) : it`Banco`,
      ),
    );
    if (!bench) {
      group.append(
        s(
          'text',
          { x: x + 11, y: y + TITLE + 16, class: 'row-text more' },
          it`qui le operazioni su interi vettori`,
        ),
      );
      return group;
    }
    const pitch = TILE * COS * 2 + 5;
    const room = Math.floor((x + w - 6 - x - label) / pitch);
    const rows = [...bench.rows.map((item, r) => [item, r]), [bench.result, 'r']];
    rows.forEach(([item, r], k) => {
      const top = y + TITLE + k * row + (above ? 25 : 4);
      const last = r === 'r';
      const ready = !last || this.revealed || whole;
      const cells = item.cells;
      const many = item.size > Math.min(room, cells.length) && (cells.length >= 12 || cells.length > room);
      const shown = cells.slice(0, many ? Math.min(room - 1, cells.length) : room);
      const name = (last ? '' : item.table ? it`righe di ` : '') + item.name;
      group.append(
        above
          ? s('text', { x: x + 11, y: top - 10, class: 'sum-label' }, cut(last ? it`risultato` : name, 46))
          : s(
              'text',
              { x: x + label - 36, y: top + TILE / 2 + 1, 'text-anchor': 'end', class: 'sum-label' },
              cut(last ? it`risultato` : name, 20),
            ),
      );
      const sign = last ? '=' : k === 1 || bench.rows.length === 1 ? bench.sign : '';
      if (sign)
        group.append(
          s(
            'text',
            {
              x: x + label - 16,
              y: top + TILE / 2 + (sign.length > 2 ? 1 : 3),
              'text-anchor': 'middle',
              class: sign.length > 2 ? 'sum-word' : 'sum-sign',
            },
            cut(sign, above ? 4 : 6),
          ),
        );
      shown.forEach((cell, i) => {
        const cx = x + label + TILE * COS + i * pitch;
        const cube = s(
          'g',
          {
            class:
              'solid cell' +
              (cell.ghost ? ' ghost' : '') +
              (cell.out && ready ? ' out-of' : '') +
              (last && ready ? ' lit ' + colour(scene.phase) : '') +
              (last && !ready ? ' hollow' : ''),
          },
          ...prism(plane(cx, top), 0, 0, 0, TILE, TILE, 7),
          ready
            ? s(
                'text',
                { x: cx, y: top + TILE / 2 - 3, class: 'on-top', 'text-anchor': 'middle' },
                short(cell.text, 5),
              )
            : '',
        );
        if (last && ready && this.gradual) appear(cube);
        group.append(cube);
        this.places.set(`banco:${r}:${i}`, [cx, top + TILE / 2 - 7]);
      });
      if (many)
        group.append(
          s(
            'text',
            { x: x + label + shown.length * pitch + 8, y: top + TILE / 2 + 1, class: 'sum-label' },
            `… ${item.size}`,
          ),
        );
      else if (last && ready && !cells.length)
        group.append(
          s(
            'text',
            { x: x + label, y: top + TILE / 2 + 1, class: 'sum-label' },
            item.size ? it`${item.size} valori` : it`vuoto`,
          ),
        );
    });
    return group;
  }
  // The last part of an object that the scene uses, to keep it in sight in a long sequence.
  touched(object) {
    const scenes = this.view.whole ? (this.view.scenes ?? []) : [this.view.scenes?.[this.view.index]];
    const prefix = `parte:${object.id}:`;
    return Math.max(
      0,
      ...scenes
        .flatMap(scene => scene?.lit ?? [])
        .filter(name => name.startsWith(prefix))
        .map(name => Number(name.slice(prefix.length))),
    );
  }
  // One path for each object: the names of the same object meet on it.
  arrows(state) {
    const {
      near: [near, wide],
      far: [, outer],
    } = this.layout;
    const inner = Math.min(outer - 20, this.plan(this.view.recording).right + 14);
    const group = s('g', { class: 'arrows' });
    const into = (from, key) => {
      const list = from.get(key) ?? [];
      from.set(key, list);
      return list;
    };
    const front = new Map();
    const back = new Map();
    for (const { id, vars } of state.stack)
      for (const item of vars) {
        const name = `nome:${id}:${item.label}`;
        const at = this.places.get(name);
        const to = this.target(item);
        if ((item.ref || item.to) && at && this.places.has(to)) into(front, to).push([[at], name, item]);
      }
    for (const object of state.heap.values())
      object.items.forEach((item, i) => {
        const name = `parte:${object.id}:${i}`;
        const at = this.places.get('uscita:' + name);
        const to = this.target(item);
        if ((item.ref || item.to) && at && this.places.has(to)) into(back, to).push([at, name, item]);
      });
    const draw = (targets, side) =>
      [...targets]
        .sort(([a], [b]) => this.places.get(a)[1] - this.places.get(b)[1])
        .forEach(([to, sources], k, all) => {
          const place = this.places.get((side && this.places.has('retro:' + to) ? 'retro:' : '') + to);
          const toName = to.startsWith('nome:');
          const step = Math.min(6, Math.abs(side ? outer - inner : near - wide) / Math.max(1, all.length));
          const lane = side ? inner + step * k : near - step * k;
          const [tx, ty, above] = place;
          const back = toName && !this.layout.tall;
          const own = sources.every(([, , item]) => item.own);
          for (const [from, name, item] of sources) {
            // To an element of a sequence the way comes from above; to a name of the left column it goes back.
            const start = from.at(-1);
            const end =
              above === undefined
                ? [
                    [lane, ty],
                    [tx + (side ? 7 : back ? 7 : -7), ty],
                  ]
                : [
                    [lane, above],
                    [tx, above],
                    [tx, ty - 13],
                  ];
            const points = [...from, [lane, start[1]], ...end];
            const path = s('path', {
              class: 'arrow' + (item.alias ? ' alias' : item.own ? ' own' : ''),
              d: line(points),
            });
            group.append(path);
            this.parts.set('freccia:' + name, [path]);
            this.mark('freccia:' + name, path, 0, 0, line(points));
          }
          const d = side || back ? -1 : 1;
          if (!own)
            group.append(
              above !== undefined
                ? s('path', {
                    class: 'arrow-head',
                    d:
                      line([
                        [tx - 5, ty - 17],
                        [tx, ty - 9],
                        [tx + 5, ty - 17],
                      ]) + 'Z',
                  })
                : s('path', {
                    class: 'arrow-head',
                    d:
                      line([
                        [tx - 8 * d, ty - 5],
                        [tx, ty],
                        [tx - 8 * d, ty + 5],
                      ]) + 'Z',
                  }),
            );
        });
    draw(front, false);
    draw(back, true);
    return group;
  }
  screen(state, y, height, side) {
    const {
      frames: { x, w },
      lines,
    } = this.layout;
    const text = this.view.recording.printed(0, state.out);
    const room = Math.floor((w - 22) / 7.9);
    const rows = text
      .split('\n')
      .flatMap(row => (row.length ? row.match(new RegExp(`.{1,${room}}`, 'gu')) : ['']));
    if (rows.length > 1 && rows.at(-1) === '') rows.pop();
    const fresh = this.linked && text !== this.written;
    this.written = text;
    const sheet = plate(x, y, w, height);
    this.parts.set('schermo', [sheet]);
    this.places.set('schermo', [side, y + height / 2]);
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
