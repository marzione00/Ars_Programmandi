// What the drawings of the laboratories have in common: solids seen from above in the style of the symbols
// of the site, the colours of the phases, and the packets that carry a value along a path.
const NS = 'http://www.w3.org/2000/svg';
export const COS = Math.sqrt(3) / 2;
export const SLOPE = 0.5 / COS;
export const MONO = 0.602;
export function s(tag, attributes = {}, ...children) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes))
    if (value !== undefined && value !== null) node.setAttribute(key, value);
  node.append(...children.filter(child => child !== null && child !== undefined && child !== false));
  return node;
}
export const round = value => Math.round(value * 10) / 10;
export const line = points => points.map(([x, y], i) => (i ? 'L' : 'M') + round(x) + ' ' + round(y)).join('');
// A plane seen from above: x goes down to the right, y down to the left, z up.
export const plane =
  (ox, oy, k = 1) =>
  (x, y, z = 0) => [ox + (x - y) * COS * k, oy + ((x + y) / 2 - z) * k];
export const face = (name, points) => s('path', { class: name, d: line(points) + 'Z' });
export const prism = (at, x, y, z, w, d, h) => [
  face('side-l', [at(x, y + d, z + h), at(x + w, y + d, z + h), at(x + w, y + d, z), at(x, y + d, z)]),
  face('side-r', [at(x + w, y, z + h), at(x + w, y + d, z + h), at(x + w, y + d, z), at(x + w, y, z)]),
  face('top', [at(x, y, z + h), at(x + w, y, z + h), at(x + w, y + d, z + h), at(x, y + d, z + h)]),
];
export const cut = (text, length) => (text.length > length ? text.slice(0, length - 1) + '…' : text);
// A flat label, where a value must be read: two opposite corners are cut, as in the frames of the site.
export const plate = (x, y, w, h) =>
  s('path', {
    class: 'plate',
    d:
      line([
        [x, y],
        [x + w - 10, y],
        [x + w, y + 10],
        [x + w, y + h],
        [x + 10, y + h],
        [x, y + h - 10],
      ]) + 'Z',
  });

// Each phase has its colour, in the drawing and in the names above it. Those of the processor give theirs to
// what they resemble in the other languages: a value that is read, computed, created, written.
const OF = {
  Fetch: 'fetch',
  Decode: 'decode',
  Execute: 'execute',
  Memory: 'memory',
  'Write back': 'write',
  PC: 'pc',
  Errore: 'error',
  Legge: 'fetch',
  Valuta: 'execute',
  Chiama: 'decode',
  Ritorna: 'decode',
  Cambia: 'decode',
  Crea: 'memory',
  Libera: 'memory',
  Assegna: 'write',
  Stampa: 'pc',
  Ricicla: 'decode',
  Filtra: 'memory',
  Disegna: 'pc',
};
export const colour = phase => 'ph-' + OF[phase];
export const COLOURS = [...new Set(Object.values(OF))].map(name => 'ph-' + name);

const still = globalThis.matchMedia?.('(prefers-reduced-motion:reduce)');
const clamp = value => Math.min(1, Math.max(0, value));
// A movement that starts and ends without jerks.
export const smooth = time => {
  const t = clamp(time);
  return t * t * t * (t * (6 * t - 15) + 10);
};
// What is new comes in gradually; what has changed place slides to the new one.
export function appear(node, duration = 520) {
  if (!still?.matches) node?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration, easing: 'ease-out' });
}
export function slide(node, dx, dy, duration = 620) {
  if (!still?.matches)
    node?.animate?.([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0px,0px)' }], {
      duration,
      easing: 'cubic-bezier(.4,0,.2,1)',
    });
}
// What moves has a sheet of its own above the drawing. At each instant the browser paints again only that one,
// and the movement stays regular on a phone too.
export function layers(svg) {
  const flows = s('g', {});
  const packets = s('g', {});
  const moving = s('svg', { class: 'moving', 'aria-hidden': 'true', focusable: 'false' }, flows, packets);
  const node = document.createElement('div');
  node.className = 'layers';
  node.append(svg, moving);
  return {
    node,
    moving,
    clear() {
      flows.replaceChildren();
      packets.replaceChildren();
      for (const old of [...moving.children].slice(2)) old.remove();
      moving.setAttribute('viewBox', svg.getAttribute('viewBox') ?? '0 0 1 1');
    },
    add(packet) {
      flows.append(packet.flow);
      packets.append(packet.node);
      return packet;
    },
    // Something that is no longer in the drawing goes away gradually.
    leave(old) {
      if (still?.matches || !old.animate) return;
      moving.append(old);
      old
        .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: 'ease-in', fill: 'forwards' })
        .finished.then(
          () => old.remove(),
          () => old.remove(),
        );
    },
  };
}
// The corners of a way become short curves.
function soften(points, radius) {
  const out = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    const a = Math.hypot(px - x, py - y);
    const b = Math.hypot(nx - x, ny - y);
    const r = Math.min(radius, a / 2, b / 2);
    if (r < 0.5) {
      out.push(points[i]);
      continue;
    }
    const from = [x + ((px - x) * r) / a, y + ((py - y) * r) / a];
    const to = [x + ((nx - x) * r) / b, y + ((ny - y) * r) / b];
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      const u = 1 - t;
      out.push([
        u * u * from[0] + 2 * u * t * x + t * t * to[0],
        u * u * from[1] + 2 * u * t * y + t * t * to[1],
      ]);
    }
  }
  out.push(points.at(-1));
  return out;
}
// A value on its way: the path that lights up behind it, and a cube with its text. at: when it leaves and
// when it arrives, in the time of the scene, from 0 to 1.
export class Packet {
  constructor({ points, phase, kind = 'value', tag = '', at, below = false, radius = 8 }) {
    this.points = points = soften(points, radius);
    this.at = at;
    this.below = below;
    this.lengths = points
      .slice(1)
      .map((point, i) => Math.hypot(point[0] - points[i][0], point[1] - points[i][1]));
    this.total = this.lengths.reduce((sum, n) => sum + n, 0);
    // Of two values on the same way, one has its label below.
    const text = cut(tag, 16);
    const y = below ? 10 : -37;
    const d = line(points);
    this.width = text.length * 13 * MONO + 12;
    this.flow = s(
      'g',
      { class: `flow ${kind} ${colour(phase)}` },
      s('path', { class: 'glow', d, pathLength: 100 }),
      s('path', { d, pathLength: 100 }),
    );
    this.node = s(
      'g',
      { class: `packet ${kind} ${colour(phase)}` },
      ...prism(plane(0, 2), -6, -6, 0, 12, 12, 12),
      ...(text
        ? [
            s('rect', { x: -this.width / 2, y, width: this.width, height: 20 }),
            s('text', { x: 0, y: y + 14.5, 'text-anchor': 'middle' }, text),
          ]
        : []),
    );
    this.label = [...this.node.children].slice(3);
  }
  // width: the one of the drawing, which the label does not leave. leaves: once arrived it fades away.
  pass(time, width, { scale = 1, leaves = this.at[1] < 0.6 } = {}) {
    const {
      points,
      lengths,
      total,
      node,
      flow,
      width: label,
      at: [start, end],
    } = this;
    const eased = smooth((time - start) / (end - start));
    let left = eased * total;
    let i = 0;
    while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
    const share = lengths[i] ? Math.min(1, left / lengths[i]) : 1;
    const x = points[i][0] + (points[i + 1][0] - points[i][0]) * share;
    const y = points[i][1] + (points[i + 1][1] - points[i][1]) * share;
    const shift = Math.max(label / 2 + 2 - x, 0) + Math.min(width - 2 - label / 2 - x, 0);
    const drop = y < 42 && !this.below ? 58 : 0;
    const over = leaves && time > end + 0.04;
    const shown =
      time < start
        ? 0
        : clamp((time - start) / 0.05 + (start ? 0 : 0.4)) *
          (leaves ? 1 - clamp((time - end - 0.04) / 0.07) : 1);
    node.setAttribute(
      'transform',
      `translate(${x.toFixed(2)} ${y.toFixed(2)})` + (scale === 1 ? '' : ` scale(${scale.toFixed(3)})`),
    );
    node.setAttribute('opacity', shown.toFixed(2));
    flow.classList.toggle('over', over);
    flow.classList.toggle('waiting', time <= start);
    if (shift !== this.shift || drop !== this.drop) {
      this.shift = shift;
      this.drop = drop;
      for (const child of this.label) child.setAttribute('transform', `translate(${round(shift)} ${drop})`);
    }
    flow.setAttribute('stroke-dasharray', `${(eased * 100).toFixed(2)} 200`);
  }
}
