// The drawing of a program: the objects, as sequences, fields or tables.
import { it } from '../../common/i18n.mjs';
import { COS, cut, face, line, plane, plate, prism, s } from '../drawing/draw.mjs';
import { drawRow, shownRows } from './board-stack.mjs';
import { CELL, HEAD, PLATE, ROW, TITLE, cellsOf, short } from './plan.mjs';

export function drawObject(board, object, plan) {
  const place = board.where.get(object.id);
  const shape = plan.shapes.get(object.id);
  if (place === undefined) return null;
  const { heap } = board.layout;
  const x = heap.x;
  const y = board.top + place;
  const group = s('g', { class: 'object' });
  const key = 'oggetto:' + object.id;
  const said = `${object.title}${object.form === 'campi' || (object.where && object.size === 1) || /\[\d+\]$/.test(object.title) ? '' : object.size === 1 ? it`, 1 elemento` : it`, ${object.size} elementi`}${object.where ? ', ' + object.where : ''}`;
  if (shape.cubes) {
    const { side, pitch, across, down, rise } = shape;
    const most = across * down;
    const wanted = lastTouched(board, object);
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
      const arrow = item.to || (item.ref && board.state.heap.has(item.ref));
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
      board.mark(name, cube, cx - x, cy - y, item.text);
      board.parts.set(name, [cube]);
      board.places.set(name, [cx, cy + side / 2 - 6, cy - 17]);
      board.places.set('uscita:' + name, [
        [cx, cy + side / 2 - 12],
        [cx, cy + side + 3],
      ]);
    });
    const count = Math.min(across, Math.max(1, shown.length));
    const middle = y + 34 + side / 2 - 4;
    board.parts.set(key, solids);
    board.places.set(key, [x, middle]);
    board.places.set('retro:' + key, [x + count * pitch - 4, middle]);
    return board.mark(key, group, x, y);
  }
  if (shape.table) return drawTable(board, object, shape, x, y, key, group);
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
  const shown = shownRows(
    board,
    object.items,
    shape.rows,
    object.size - object.items.length,
    item => `parte:${object.id}:${object.items.indexOf(item)}`,
  );
  shown.items.forEach((item, r) => {
    const name = `parte:${object.id}:${object.items.indexOf(item)}`;
    const at = y + TITLE + r * ROW;
    drawRow(board, group, name, item, left, at, w - 56, 'right');
    board.places.set('uscita:' + name, [[left + w - 56, at + 9]]);
    board.places.set(name, [left, at + 9]);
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
  board.parts.set(key, [block]);
  board.places.set(key, [x, y + 18]);
  board.places.set('retro:' + key, [left + w - 56, y + 12]);
  return board.mark(key, group, x, y);
}
function drawTable(board, object, { columns, rows, wide }, x, y, key, group) {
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
    missing > 0 ? s('text', { x: x + last?.[0] + last?.[1] + 4, y: line - 5, class: 'table-head' }, '…') : '',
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
    board.parts.set(name, [back]);
    board.places.set(name, [x, top + 9]);
  });
  if (!total)
    group.append(s('text', { x: x + 9, y: y + TITLE + HEAD + 13, class: 'row-text more' }, it`nessuna riga`));
  else if (size > total)
    group.append(
      s(
        'text',
        { x: end - 8, y: y + 15, 'text-anchor': 'end', class: 'index' },
        it`qui le prime ${total} righe`,
      ),
    );
  board.parts.set(key, [slab]);
  board.places.set(key, [x, y + 12]);
  board.places.set('retro:' + key, [x + wide, y + 12]);
  return board.mark(key, group, x, y);
}
// The last part of an object that the scene uses, to keep it in sight in a long sequence.
function lastTouched(board, object) {
  const scenes = board.view.whole ? (board.view.scenes ?? []) : [board.view.scenes?.[board.view.index]];
  const prefix = `parte:${object.id}:`;
  return Math.max(
    0,
    ...scenes
      .flatMap(scene => scene?.lit ?? [])
      .filter(name => name.startsWith(prefix))
      .map(name => Number(name.slice(prefix.length))),
  );
}
