// Where the values travel in the drawing of the machine: the lanes inside the processor, the bus outside.
import { SLOPE, plane } from './draw.mjs';
import { rowOf } from './scene-content.mjs';
import { LANE, ROW, TOP } from './scene-layout.mjs';

// ---- Paths. Inside the processor they follow the lanes; outside, the bus.
function pathInside(scene, name) {
  const { port } = scene.layout;
  const [kind, which] = name.split(':');
  if (kind === 'reg') {
    const [x, y] = scene.spots.get(Number(which)).map(value => value + 15);
    return [
      [x, y, 8],
      [x + 18, y, 0],
      [x + 18, LANE, 0],
    ];
  }
  if (kind === 'flag') {
    const y = 8 + scene.flags.indexOf(which) * 24 + 10;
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
export function pathToMemory(scene, name) {
  const { plates, trunk, port } = scene.layout;
  const [area, address] = name.split(':');
  const plate = plates[area];
  const [px, py] = scene.at(...port, TOP / 2);
  const right = scene.layout.side === 'right';
  const row = rowOf(scene, area, address);
  const y = row ? scene.rows[area][row - 1].y : plate.y + 12;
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
export function pathToScreen(scene) {
  const {
    screen: [x, y, k],
    ground,
  } = scene.layout;
  const [px, py] = scene.at(...scene.layout.port, TOP / 2);
  const turn = py + Math.abs(px - scene.layout.trunk) * (scene.layout.side === 'right' ? SLOPE : -SLOPE);
  const [ex, ey] = plane(x, y, k)(28, 40, 0);
  return [
    [scene.layout.trunk, turn],
    [scene.layout.trunk, ground],
    [ex - (ground - ey) * 0, ground],
    [ex, ey],
  ];
}
export function pathBetween(scene, from, to) {
  const inside = name => pathInside(scene, name)?.map(([x, y, z]) => scene.at(x, y, TOP + z));
  const a = inside(from);
  const b = inside(to);
  const port = inside('porta');
  if (a && b) {
    if ((from === 'porta' && to === 'controllo') || (from === 'controllo' && to === 'porta')) {
      const way =
        scene.layout.port[1] === 250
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
      const points = way.map(([x, y, z]) => scene.at(x, y, TOP + z));
      return from === 'porta' ? points : points.reverse();
    }
    return [...a, ...b.reverse()];
  }
  const near = name =>
    name === 'schermo'
      ? [...pathToMemory(scene, 'dati').slice(0, 1), ...pathToScreen(scene)]
      : pathToMemory(scene, name);
  if (a) {
    const start =
      from === 'porta'
        ? [port[0]]
        : from === 'controllo'
          ? pathBetween(scene, 'controllo', 'porta')
          : [...a, ...port.slice().reverse()];
    return [...start, ...near(to)];
  }
  if (b) {
    const finish =
      to === 'porta'
        ? [port[0]]
        : to === 'controllo'
          ? pathBetween(scene, 'porta', 'controllo')
          : [...port, ...b.slice().reverse()];
    return [...near(from).reverse(), ...finish];
  }
  // From the memory to the screen, or back: along the bus, without entering the processor.
  const [memory, screen] = from === 'schermo' ? [to, from] : [from, to];
  const way = [...pathToMemory(scene, memory).slice(2).reverse(), ...pathToScreen(scene).slice(1)];
  return screen === from ? way.reverse() : way;
}
