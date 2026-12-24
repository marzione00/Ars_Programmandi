// What the small drawings beside the program have in common: they are made of plates and cubes, they show a
// step at rest, and they move while it plays. The big drawing of the program is another matter.
import { el } from '../../common/dom.mjs';
import { Packet, cut, layers, line, plane, plate, prism, s } from '../drawing/draw.mjs';

const LETTER = 7.85;

export class Sketch {
  // name: the class of the drawing.
  constructor(name) {
    this.svg = s('svg', { class: 'machine-drawing ' + name, 'aria-hidden': 'true', focusable: 'false' });
    this.said = el('p', { class: 'sr-only' });
    this.air = layers(this.svg);
    this.node = el('div', { class: 'sketch-scene' }, this.air.node, this.said);
    this.view = null;
    this.time = null;
    this.index = 0;
    this.width = 400;
    this.h = 46;
    this.pace = 3400;
    this.clear();
  }
  // How many movements a step has, one after the other.
  get parts() {
    return 1;
  }
  // How long the step should last to be followed, in milliseconds, at the ordinary speed.
  get need() {
    return this.parts * this.pace;
  }
  clear() {
    this.packets = [];
    this.lights = [];
    this.words = [];
    this.svg.replaceChildren();
  }
  size(width, height) {
    this.width = width;
    this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.air.clear();
  }
  // time: from 0 to 1 along the whole step.
  pass(time) {
    if (!this.view) return;
    time = Math.max(0, time);
    const { parts } = this;
    const index = Math.min(parts - 1, Math.floor(time * parts));
    const fresh = this.time === null || index !== this.index;
    this.index = index;
    this.time = Math.min(1, time * parts - index);
    if (fresh) this.redraw();
    else this.move(this.time);
  }
  // Back to the state at the end of the step.
  rest() {
    if (this.view && (this.time !== null || this.index !== this.parts - 1)) {
      this.time = null;
      this.index = this.parts - 1;
      this.redraw();
    }
  }
  // A new step to show. view: what draw() needs.
  set(view, said = '') {
    this.view = view;
    this.time = null;
    this.index = this.parts - 1;
    this.said.textContent = said;
    this.redraw();
  }
  redraw() {
    this.clear();
    this.draw();
    this.move(this.time ?? 1);
  }
  move(time) {
    for (const packet of this.packets) {
      packet.pass(time, this.width);
      packet.node.toggleAttribute('hidden', time >= 1);
    }
    for (const [from, node, ...names] of this.lights)
      for (const name of names) node.classList.toggle(name, time >= from);
    for (const [node, texts] of this.words) {
      const text = texts.findLast(([from]) => time >= from)?.[1] ?? '';
      if (node.textContent !== text) node.textContent = text;
    }
  }
  // ---- The pieces
  label(x, y, text, more = {}) {
    const node = s('text', { x, y, class: 'road-note', ...more }, text);
    this.svg.append(node);
    return node;
  }
  sheet([x, y, w, h = this.h], title, note = '', name = '') {
    const group = s(
      'g',
      { class: 'road-part ' + name },
      plate(x, y, w, h),
      title ? s('text', { x: x + 11, y: y + 17, class: 'plate-title' }, title) : null,
      note ? s('text', { x: x + w - 13, y: y + 17, 'text-anchor': 'end', class: 'road-note' }, note) : null,
    );
    this.svg.append(group);
    return group;
  }
  // A line of text in a plate. texts: what it says, or what it says from each moment on.
  write(group, [x, y, w], texts, name = 'row-text') {
    const fit = text => cut(text, Math.floor((w - 18) / LETTER));
    const node = s('text', { x: x + 11, y: y + 38, class: name }, Array.isArray(texts) ? '' : fit(texts));
    group.append(node);
    if (Array.isArray(texts)) this.words.push([node, texts.map(([from, text]) => [from, fit(text)])]);
    return node;
  }
  cube(x, y, size = 22, name = '') {
    const node = s('g', { class: 'solid ' + name }, ...prism(plane(x, y), 0, 0, 0, size, size, size * 0.55));
    this.svg.append(node);
    return node;
  }
  // Who works on what arrives. notes: what it is doing, each from its moment on.
  worker([x, y], title, notes, name = '') {
    const group = s('g', { class: 'road-part ' + name });
    this.svg.append(group);
    const cube = this.cube(x, y + 15);
    const note = s('text', { x: x + 30, y: y + 39, class: 'road-note' });
    group.append(cube, s('text', { x: x + 30, y: y + 22, class: 'plate-title' }, title), note);
    this.words.push([note, notes]);
    return cube;
  }
  lane(...points) {
    this.svg.append(s('path', { class: 'lane', d: line(points) }));
    return points;
  }
  // below: the text goes under the cube, where above there is something to read.
  send(points, phase, at, tag = '', kind = 'value', below = points[0][1] < 42) {
    const packet = new Packet({ points, phase, at, tag, kind, below });
    this.packets.push(this.air.add(packet));
  }
}
