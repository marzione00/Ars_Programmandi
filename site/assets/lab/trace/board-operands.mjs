// The drawing of a program: the operands of a vector operation, each element above the one it works with.
import { it } from '../../common/i18n.mjs';
import { COS, appear, colour, cut, plane, plate, prism, s } from '../drawing/draw.mjs';
import { TITLE, short } from './plan.mjs';

const TILE = 26;
// The operands of an operation, each element above the one it works with. ghost: an element that R repeats.
export function drawOperands(board, y) {
  const { scenes = [], index, whole } = board.view;
  const { x, w, label, row, height, above } = board.layout.bench;
  const scene = whole ? scenes.findLast(({ bench }) => bench) : scenes[index];
  const bench = scene?.bench;
  const group = s('g', { class: 'bench' + (scene ? ' ' + colour(scene.phase) : '') }, plate(x, y, w, height));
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
    const ready = !last || board.revealed || whole;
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
      if (last && ready && board.gradual) appear(cube);
      group.append(cube);
      board.places.set(`banco:${r}:${i}`, [cx, top + TILE / 2 - 7]);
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
