// The solids of the drawings of a computer, seen from above: boxes, faces, texts that lie on a face, bundles
// of copper. What is drawn first stays behind.
import { COS, line, plane, prism, s } from '../drawing/draw.mjs';

export class Ground {
  // parts: what can light up, by name. ox, oy: where the corner of the board falls.
  constructor({ ox = 600, oy = 400, level = 10 } = {}) {
    this.at = plane(ox, oy);
    this.level = level;
    this.node = s('g', {});
    this.parts = {};
  }
  points(list) {
    return list.map(([x, y, z = this.level]) => this.at(x, y, z));
  }
  group(id, name, ...children) {
    const node = s('g', { class: 'solid ' + (name ?? '') }, ...children);
    if (id) this.parts[id] = node;
    this.node.append(node);
    return node;
  }
  box(id, x, y, z, w, d, h, name) {
    return this.group(id, name, ...prism(this.at, x, y, z, w, d, h));
  }
  boxes(id, name, list) {
    return this.group(id, name, ...list.flatMap(item => prism(this.at, ...item)));
  }
  flat(name, points) {
    return s('path', { class: name, d: line(this.points(points)) + 'Z' });
  }
  wire(name, points) {
    return s('path', { class: name, d: line(this.points(points)) });
  }
  // A text on a horizontal face, or on the side that looks to the right.
  onTop([x, y, z], text, size = 13, name = 'ink') {
    const [px, py] = this.at(x, y, z);
    return s(
      'text',
      { class: name, 'font-size': size, transform: `matrix(${COS} .5 ${-COS} .5 ${px} ${py})` },
      text,
    );
  }
  onRight([x, y, z], text, size = 13, name = 'ink') {
    const [px, py] = this.at(x, y, z);
    return s(
      'text',
      { class: name, 'font-size': size, transform: `matrix(${COS} -.5 0 1 ${px} ${py})` },
      text,
    );
  }
  // A circle on a horizontal face, or on the side that looks to the left.
  ring([x, y, z], r, name, side = false) {
    return this.flat(
      name,
      Array.from({ length: 40 }, (_, k) => {
        const a = (k / 20) * Math.PI;
        const c = Math.cos(a) * r;
        const q = Math.sin(a) * r;
        return side ? [x + c, y, z + q] : [x + c, y + q, z];
      }),
    );
  }
  // A fan: the frame, the hub and its blades.
  fan(at, r, blades = 9, side = false) {
    const [x, y, z] = at;
    const edge = (a, c) =>
      side ? [x + Math.cos(a) * c, y, z + Math.sin(a) * c] : [x + Math.cos(a) * c, y + Math.sin(a) * c, z];
    return [
      this.ring(at, r, 'fan', side),
      this.ring(at, r / 4, 'hub', side),
      ...Array.from({ length: blades }, (_, k) => {
        const a = (k / blades) * 2 * Math.PI;
        return this.wire('blade', [edge(a, r / 3.2), edge(a + 0.5, r * 0.92)]);
      }),
    ];
  }
  // Lines of copper that run side by side. make(k): the points of the line k.
  copper(id, n, make) {
    const node = s(
      'g',
      { class: 'copper' },
      ...Array.from({ length: n }, (_, k) =>
        this.wire(
          '',
          make(k).map(([x, y]) => [x, y, this.level]),
        ),
      ),
    );
    this.node.append(node);
    this.parts[id] = node;
    return node;
  }
  cable(id, ...points) {
    const [a, b, c, d] = this.points(points).map(point => point.map(Math.round));
    const node = s('path', { class: 'cable', d: `M${a}C${b} ${c} ${d}` });
    this.node.append(node);
    if (id) this.parts[id] = node;
    return node;
  }
  // The board with its grid and the holes for the screws.
  board(w, d, step = 40) {
    const h = this.level;
    this.group('board', 'board', ...prism(this.at, 0, 0, 0, w, d, h));
    const lines = [];
    for (let x = step; x < w; x += step)
      lines.push(
        this.wire('', [
          [x, 0],
          [x, d],
        ]),
      );
    for (let y = step; y < d; y += step)
      lines.push(
        this.wire('', [
          [0, y],
          [w, y],
        ]),
      );
    this.node.append(
      s('g', { class: 'etch' }, ...lines),
      ...[
        [16, 16],
        [w - 16, 16],
        [16, d - 16],
        [w - 16, d - 16],
      ].map(([x, y]) => this.ring([x, y, h], 7, 'hole')),
    );
  }
  // The monitor stands behind the board and shows what the program writes.
  monitor(x, y0, y1, z0, z1) {
    this.boxes(null, 'dark', [
      [x - 20, (y0 + y1) / 2 - 40, -20, 40, 90, 6],
      [x - 8, (y0 + y1) / 2 - 3, -14, 12, 16, z0 + 14],
    ]);
    const node = this.group(
      'monitor',
      'screen',
      ...prism(this.at, x - 10, y0, z0, 10, y1 - y0, z1 - z0),
      this.flat('glass', [
        [x, y1 - 8, z0 + 10],
        [x, y0 + 8, z0 + 10],
        [x, y0 + 8, z1 - 8],
        [x, y1 - 8, z1 - 8],
      ]),
    );
    for (let z = z0 + 24; z < z1 - 10; z += 14)
      node.append(
        this.wire('scan', [
          [x, y1 - 8, z],
          [x, y0 + 8, z],
        ]),
      );
    this.shown = [0, 1, 2].map(k => this.onRight([x, y1 - 24, z1 - 44 - k * 34], '', 26, 'shown'));
    node.append(...this.shown);
  }
  keyboard(x, y, z, columns = 13) {
    const node = this.box('keyboard', x, y, z, 16 + columns * 18, 96, 12, 'card');
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < columns; k++) {
        const key = s(
          'g',
          { class: 'key' },
          ...prism(this.at, x + 8 + k * 18, y + 8 + r * 21, z + 12, 14, 15, 5),
        );
        node.append(key);
        if (r === 1 && k === 6) this.parts.key = key;
      }
  }
}
