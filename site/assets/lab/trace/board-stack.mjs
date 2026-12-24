// The drawing of a program: the frames of the calls, with their variables a row each.
import { it } from '../../common/i18n.mjs';
import { cut, plate, s } from '../drawing/draw.mjs';
import { GAP, ROW, TITLE, rowsOf, tallness } from './plan.mjs';

export function drawStack(board, { stack, hidden }) {
  const { frames, tall } = board.layout;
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
  let y = 4 + board.lift;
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
    board.parts.set('riquadro:' + id, [sheet]);
    board.places.set('riquadro:' + id, [tall ? x : x + w, y + 11]);
    const shown = whole
      ? shownRows(board, vars, rows, rest, item => `nome:${id}:${item.label}`)
      : { items: [], rest: 0 };
    shown.items.forEach((item, r) =>
      drawRow(
        board,
        group,
        `nome:${id}:${item.label}`,
        item,
        x,
        y + TITLE + r * ROW,
        w,
        tall ? 'left' : 'right',
      ),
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
      for (const { label } of vars) board.places.set(`nome:${id}:${label}`, [tall ? x : x + w, y + 11]);
    out.push(board.mark('riquadro:' + id, group, x, y));
    y += height + (whole ? GAP : 8);
    if (!k && hidden) {
      out.push(
        s('text', { x: x + 11, y: y + 4, class: 'row-text more' }, it`… altre ${hidden} chiamate in attesa`),
      );
      y += 16;
    }
  });
  return out;
}
// The rows that fit, among which there is always the one used by the scene.
export function shownRows(board, items, rows, rest, name) {
  const total = items.length + rest;
  if (total <= rows) return { items, rest: 0 };
  const wanted = new Set(
    (board.view.whole ? (board.view.scenes ?? []) : [board.view.scenes?.[board.view.index]]).flatMap(scene =>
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
export function drawRow(board, sheet, place, item, x, y, w, side) {
  // Inside its plate a row has its own place, that follows the plate.
  const group = s('g', {});
  const top = board.rowsFrom?.get(sheet) ?? y;
  (board.rowsFrom ??= new WeakMap()).set(sheet, top);
  sheet.append(group);
  board.mark(place, group, 0, y - top, item.text);
  const { label, text, ref, to, at, own, head } = item;
  const arrow = to || (ref && board.state.heap.has(ref));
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
            at && !own ? text : (board.state.heap.get(ref)?.title ?? text),
            Math.max(3, room - name.length - 3),
          ),
        ),
      );
  }
  board.parts.set(place, [back]);
  board.places.set(place, [side === 'left' ? x : x + w, y + 9]);
}
