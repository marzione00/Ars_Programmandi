// Where the parts of the drawing of a program go, and how much room they take.
import { COS, cut } from '../drawing/draw.mjs';

export const ROW = 18;
export const TITLE = 22;
export const GAP = 14;
export const PLATE = 300;
export const HEAD = 19;
export const CELL = 7.3;

// Decided once for the whole recording: how each object is drawn and where it stands at every step.
export class Plan {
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
export const rowsOf = ({ vars, rest }, most) => Math.max(1, Math.min(most, vars.length + rest));
export const tallness = (frame, most) => TITLE + rowsOf(frame, most) * ROW + 4;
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
export const cellsOf = text => (text === '' ? [] : text.split('\u001f'));
function tableOf(widths, rows, { w }) {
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
export const short = (text, room) => {
  if (text.length <= room) return text;
  const value = Number(text);
  if (text.trim() && Number.isFinite(value))
    for (let digits = room; digits > 0; digits--) {
      const said = String(Number(value.toPrecision(digits)));
      if (said.length <= room) return said;
    }
  return cut(text, room);
};
