// The solids of the drawing of the machine: what never changes for a program.
import { it } from '../../common/i18n.mjs';
import { COS, face, line, plane, prism, round, s, plate as sheet } from './draw.mjs';
import { LANE, ROW, TOP } from './scene-layout.mjs';

// A name written on a solid.
const engraved = (text, [x, y], name = 'on-top') =>
  s('text', { x: round(x), y: round(y), class: name, 'text-anchor': 'middle' }, text);

// Pins under the visible edges of the processor.
export function pins(scene) {
  const pins = s('g', { class: 'pins' });
  for (let i = 1; i < 13; i++)
    for (const [x, y] of [
      [250, i * 19.2],
      [i * 19.2, 250],
    ]) {
      const [px, py] = scene.at(x, y);
      const ends = [
        [px, py - 2],
        [px, py + 9 * scene.layout.chip[2]],
      ];
      pins.append(s('path', { d: line(ends) }));
    }
  return pins;
}
export function registerTiles(scene) {
  return scene.tiles.map(([name, held]) => {
    const [x, y] = scene.spots.get(held[0]);
    const tile = scene.part(
      'reg:' + held[0],
      ...prism(scene.at, x, y, TOP, 30, 30, 6),
      engraved(name, scene.top(x + 15, y + 15, 1.5)),
    );
    for (const r of held) scene.parts.set('reg:' + r, tile);
    return tile;
  });
}
export function flagLamps(scene) {
  return scene.processor.flags.map(([key, name], k) => {
    const x = 34;
    const y = 8 + k * 24;
    const lamp = scene.part(
      'flag:' + key,
      ...prism(scene.at, x, y, TOP, 20, 20, 9),
      engraved('0', scene.top(x + 10, y + 10, 5.5)),
      engraved(name, scene.top(x - 11, y + 19, 3), 'on-chip'),
    );
    scene.digits.set(key, lamp.children[3]);
    return lamp;
  });
}
// The arithmetic and logic unit, with the shape that it has in every book.
export function arithmeticUnit(scene) {
  const height = 20;
  const corners = [
    [0, 0],
    [42, 0],
    [51, 15],
    [60, 0],
    [102, 0],
    [80, 56],
    [22, 56],
  ].map(([x, y]) => [x + 126, y + 182]);
  const low = corners.map(corner => scene.top(...corner));
  const high = corners.map(corner => scene.top(...corner, height));
  return scene.part(
    'alu',
    face('side-l', [high[6], high[5], low[5], low[6]]),
    face('side-r', [high[4], high[5], low[5], low[4]]),
    face('top', high),
    engraved('ALU', scene.top(177, 216, height - 4), 'on-big'),
  );
}
export function controlUnit(scene) {
  const [x, y] = scene.top(47, 185, 11);
  scene.instruction = s('text', {
    class: 'on-control',
    'text-anchor': 'middle',
    x: round(x),
    y: round(y + 15),
  });
  return scene.part(
    'controllo',
    ...prism(scene.at, 16, 140, TOP, 62, 90, 14),
    engraved(it`controllo`, [x, y], 'on-big'),
    scene.instruction,
  );
}
// The roads inside the processor, along which the values travel.
export function lanes(scene) {
  const roads = [
    [scene.top(87, 14), scene.top(87, 240)],
    [scene.top(20, LANE - 19), scene.top(87, LANE - 19)],
    [scene.top(87, LANE), scene.top(236, LANE)],
  ];
  return s('path', { class: 'lane', d: roads.map(line).join('') });
}
export function formulaPlate(scene) {
  const { x, y, w } = scene.layout.formula;
  scene.formula = s(
    'g',
    { class: 'formula-plate' },
    s('rect', { x, y, width: w, height: 34 }),
    s('text', { x: x + w / 2, y: y + 22, 'text-anchor': 'middle' }),
  );
  scene.formulaLine = s('path', { class: 'leader', d: line([[x + w - 24, y], scene.top(177, 238)]) });
}
// One of the three parts of the memory in use: a solid and the plate where its content can be read.
export function shelf(scene, name, plate) {
  const { x, k } = scene.layout.slab;
  const height = plate.rows * ROW + 8;
  const middle = plate.y + height / 2;
  const at = plane(x, middle - (name === 'stack' ? 14 : 34) * k - 4, k);
  const TITLES = { istruzioni: it`Istruzioni`, dati: it`Dati`, stack: it`Stack, dalla cima` };
  const solid = scene.part('ram:' + name);
  scene.parts.set('ram-at:' + name, at);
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
        scene.parts.set(`cell:${name}:${r * 4 + c}`, cell);
        solid.append(cell);
      }
  }
  const side = scene.layout.side === 'right';
  const edge = side ? plate.x : plate.x + plate.w;
  const [lx, ly] = side ? at(84, 0, 8) : at(0, 72, 8);
  const rows = (scene.rows[name] = Array.from({ length: plate.rows - 1 }, (_, r) => {
    const y = plate.y + ROW * (r + 1) + 4;
    return {
      y: y + ROW / 2,
      chars: plate.chars ?? scene.layout.chars,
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
export function monitor(scene) {
  const [x, y, k] = scene.layout.screen;
  const at = plane(x, y, k);
  const front = (u, v) => at(u, 22, v);
  scene.screenText = s('g', {
    class: 'screen-text',
    transform: `matrix(${round(COS * k * 100) / 100} ${round(50 * k) / 100} 0 ${k} ${front(8, 112).map(round).join(' ')})`,
  });
  return scene.part(
    'schermo',
    ...prism(at, 28, -6, 0, 84, 46, 5),
    ...prism(at, 58, 6, 5, 22, 14, 22),
    ...prism(at, 0, 0, 24, 140, 22, 96),
    face('glass', [front(6, 114), front(134, 114), front(134, 30), front(6, 30)]),
    scene.screenText,
  );
}
