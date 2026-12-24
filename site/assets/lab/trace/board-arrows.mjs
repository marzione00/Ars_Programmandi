// The drawing of a program: the arrows from a name to what it refers to.
import { line, s } from '../drawing/draw.mjs';

// Where the arrow of a value goes: another name, an element of an object or the whole object.
function arrowEnd(board, { ref, to, part }) {
  return to ? `nome:${to[0]}:${to[1]}` : part !== undefined ? `parte:${ref}:${part}` : 'oggetto:' + ref;
}
// One path for each object: the names of the same object meet on it.
export function drawArrows(board, state) {
  const {
    near: [near, wide],
    far: [, outer],
  } = board.layout;
  const inner = Math.min(outer - 20, board.plan(board.view.recording).right + 14);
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
      const at = board.places.get(name);
      const to = arrowEnd(board, item);
      if ((item.ref || item.to) && at && board.places.has(to)) into(front, to).push([[at], name, item]);
    }
  for (const object of state.heap.values())
    object.items.forEach((item, i) => {
      const name = `parte:${object.id}:${i}`;
      const at = board.places.get('uscita:' + name);
      const to = arrowEnd(board, item);
      if ((item.ref || item.to) && at && board.places.has(to)) into(back, to).push([at, name, item]);
    });
  const draw = (targets, side) =>
    [...targets]
      .sort(([a], [b]) => board.places.get(a)[1] - board.places.get(b)[1])
      .forEach(([to, sources], k, all) => {
        const place = board.places.get((side && board.places.has('retro:' + to) ? 'retro:' : '') + to);
        const toName = to.startsWith('nome:');
        const step = Math.min(6, Math.abs(side ? outer - inner : near - wide) / Math.max(1, all.length));
        const lane = side ? inner + step * k : near - step * k;
        const [tx, ty, above] = place;
        const back = toName && !board.layout.tall;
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
          board.parts.set('freccia:' + name, [path]);
          board.mark('freccia:' + name, path, 0, 0, line(points));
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
