// The drawing of the whole computer. The scenery is built once; each leg of a step adds what moves over it:
// the parts that work, the packets along the copper, the plates with the names. On a small screen the picture
// follows the leg, and the names are those of the parts at work. Scenery, names and packets lie on three
// sheets: the camera moves the first and the last as they are, without painting them again.
import { button, el } from '../../common/dom.mjs';
import { it } from '../../common/i18n.mjs';
import { COLOURS, Packet, colour, layers, line, s, smooth } from '../drawing/draw.mjs';
import { single } from './single.mjs';
import { tower } from './tower.mjs';

const PROCESSOR = ['core', 'l1', 'l2', 'l3', 'mc', 'io'];
const mix = (a, b, t) => a.map((value, k) => value + (b[k] - value) * t);
const SIZE = [720, 520];
const still = matchMedia('(prefers-reduced-motion:reduce)');
const CAMERA = 1100;
// The milliseconds that a leg needs at the ordinary speed: the time to look where it is, then each movement;
// and never less than a glance at its sentences.
const needOf = ({ moves, words }) => Math.max(1500 + 850 * moves.length, 22 * words.length);

export class ComputerDrawing {
  // onpart(id): someone has touched a part. onleg(index,guided): the leg that is playing, or -1; guided when the
  // program plays it, not who watches.
  constructor({ onpart, onleg } = {}) {
    this.svg = s('svg', { class: 'machine-drawing computer', 'aria-hidden': 'true', focusable: 'false' });
    this.names = s('svg', { class: 'computer-names', 'aria-hidden': 'true', focusable: 'false' });
    this.said = el('p', { class: 'sr-only' });
    this.onleg = onleg;
    this.wide = button(
      it`Vista intera`,
      () => {
        this.full = !this.full;
        this.camera = null;
        this.redraw();
      },
      { class: 'whole-view', 'aria-pressed': 'false' },
    );
    this.air = layers(this.svg);
    this.air.node.append(this.names);
    this.node = el('div', { class: 'sketch-scene computer-scene' }, this.air.node, this.wide, this.said);
    this.legs = [];
    this.time = null;
    this.index = 0;
    this.full = null;
    this.measure = SIZE;
    this.scenes = {};
    this.node.addEventListener('click', event => {
      const id = event.target.closest?.('[data-part]')?.dataset.part;
      if (id) onpart?.(id);
    });
    if (globalThis.ResizeObserver)
      new ResizeObserver(
        ([
          {
            contentRect: { width, height },
          },
        ]) => {
          if (!width || (width === this.measure[0] && height === this.measure[1])) return;
          this.measure = [width, height];
          if (this.legs.length) {
            this.camera = null;
            this.redraw();
          }
        },
      ).observe(this.air.node);
  }
  get parts() {
    return Math.max(1, this.legs.length);
  }
  get need() {
    return this.legs.reduce((sum, leg) => sum + needOf(leg), 0);
  }
  get follows() {
    return !(this.full ?? (this.measure[0] >= 780 && this.measure[1] >= 400));
  }
  // small: the board of an ARM computer. legs: see journey.mjs.
  show(legs, small, said = '') {
    const kind = small ? 'single' : 'tower';
    this.stop();
    if (this.kind !== kind) {
      this.kind = kind;
      this.scene = this.scenes[kind] ??= this.prepare(small ? single() : tower());
      this.camera = null;
      this.svg.replaceChildren(this.scene.ground.node);
      this.names.replaceChildren(this.scene.names);
    }
    this.one = false;
    this.legs = legs;
    this.starts = this.shares();
    this.time = null;
    this.index = this.parts - 1;
    this.said.textContent = said;
    this.redraw();
  }
  // When each leg begins along the step: by the time it needs, unless someone knows better.
  shares() {
    let sum = 0;
    return this.legs.map(leg => {
      const from = sum / this.need;
      sum += needOf(leg);
      return from;
    });
  }
  prepare(scene) {
    const { ground } = scene;
    scene.names = s('g', {});
    scene.tags = {};
    for (const [id, [name, anchor, spot, note]] of Object.entries(scene.labels)) {
      const w = Math.max(name.length * 8.6, note.length * 7.05) + 22;
      const lead = s('path', { class: 'lead' });
      const dot = s('circle', { class: 'dot', r: 3 });
      const plate = s('path', { class: 'plate' });
      const below = s('text', { x: 11, y: 35, class: 'note' }, note);
      const body = s(
        'g',
        { class: 'name-body' },
        plate,
        s('text', { x: 11, y: 18, class: 'name' }, name),
        below,
      );
      const node = s('g', { class: 'name-tag', 'data-part': id }, lead, dot, body);
      scene.names.append(node);
      scene.tags[id] = {
        w,
        short: name.length * 8.6 + 22,
        lead,
        dot,
        body,
        plate,
        below,
        node,
        spot,
        anchor: ground.at(...anchor),
      };
      ground.parts[id]?.setAttribute('data-part', id);
    }
    for (const id of PROCESSOR) ground.parts[id].setAttribute('data-part', 'cpu');
    return scene;
  }
  // The part of the scene to look at during a leg, or during all of them, with the proportions of the picture.
  frame(legs) {
    const {
      scene,
      measure: [width, height],
    } = this;
    const ratio = width / height;
    let [x, y, w, h] = scene.full;
    if (this.follows && legs.length) {
      const corners = legs.flatMap(leg => {
        const [[x0, y0], [x1, y1]] = scene.frames[leg.frame];
        return [
          [x0, y0],
          [x1, y0],
          [x0, y1],
          [x1, y1],
        ].map(([a, b]) => scene.ground.at(a, b, 20));
      });
      const xs = corners.map(([a]) => a);
      const ys = corners.map(([, b]) => b);
      x = Math.min(...xs) - 40;
      y = Math.min(...ys) - 80;
      w = Math.max(...xs) + 40 - x;
      h = Math.max(...ys) + 50 - y;
      const least = width * 0.72;
      if (w < least) {
        x -= (least - w) / 2;
        w = least;
      }
    }
    if (w / h < ratio) {
      x -= (h * ratio - w) / 2;
      w = h * ratio;
    } else {
      y -= (w / ratio - h) / 2;
      h = w / ratio;
    }
    return [x, y, w, h];
  }
  // What is on screen without an execution: one leg, or the legs one after the other.
  at(index) {
    this.stop();
    this.index = index;
    this.time = null;
    this.one = true;
    this.redraw(true);
  }
  play(from, to) {
    this.stop();
    this.own = true;
    if (still.matches) {
      this.at(to - 1);
      return;
    }
    // Without a program to follow, a leg waits until its sentences have been read.
    const moves = this.legs.slice(from, to).map(needOf);
    const times = moves.map((time, k) => Math.max(time, 40 * this.legs[from + k].words.length));
    const start = performance.now();
    const tick = now => {
      let k = 0;
      let gone = now - start;
      while (k < times.length && gone >= times[k]) gone -= times[k++];
      if (k >= times.length) {
        this.at(to - 1);
        return;
      }
      this.one = false;
      this.step(from + k, Math.min(1, Math.max(0, gone) / moves[k]));
      this.frameId = requestAnimationFrame(tick);
    };
    this.camera ??= this.target;
    this.frameId = requestAnimationFrame(tick);
  }
  stop() {
    cancelAnimationFrame(this.frameId);
  }
  // time: from 0 to 1 along the whole step.
  pass(time) {
    if (!this.legs.length) return;
    this.stop();
    this.one = this.own = false;
    const { starts } = this;
    const index = Math.max(
      0,
      starts.findLastIndex(from => time >= from),
    );
    this.step(
      index,
      Math.min(1, Math.max(0, (time - starts[index]) / ((starts[index + 1] ?? 1) - starts[index]))),
    );
  }
  step(index, time) {
    const fresh = this.time === null || index !== this.index;
    this.index = index;
    this.time = time;
    if (fresh) this.redraw(true);
    else this.move(time);
  }
  rest() {
    this.stop();
    if (this.legs.length && (this.time !== null || this.index !== this.parts - 1)) {
      this.time = null;
      this.index = this.parts - 1;
      this.redraw(true);
    }
  }
  redraw(moving = false) {
    const { scene, air } = this;
    const leg = this.legs[this.index];
    if (!scene) return;
    const target = this.frame(this.time === null && !this.one ? this.legs : leg ? [leg] : []);
    this.from = (moving && this.camera) || target;
    this.target = target;
    this.began = performance.now();
    this.travels = target.some((value, k) => Math.abs(value - this.from[k]) > 0.5) && !still.matches;
    this.wide.setAttribute('aria-pressed', String(!this.follows));
    const box = target.map(n => Math.round(n * 100) / 100).join(' ');
    this.svg.setAttribute('viewBox', box);
    this.names.setAttribute('viewBox', box);
    air.clear();
    this.k = Math.max(0.9, (0.92 * target[2]) / this.measure[0]);
    this.painted = this.named = '';
    this.packets = (leg?.moves ?? []).map(([from, to, route, phase, tag = '', kind = 'value']) =>
      air.add(
        new Packet({
          points: scene.ground.points(scene.routes[route]),
          phase,
          kind,
          tag,
          at: [from, to],
          radius: 14,
        }),
      ),
    );
    this.onleg?.(this.time === null && !this.one ? -1 : this.index, this.time !== null && !this.own);
    this.move(this.time ?? 1);
    if (this.time === null) this.settle();
  }
  // At rest there is no step to follow: the camera arrives by itself.
  settle() {
    if (this.travels) {
      const go = () => {
        this.look();
        if (this.travels && this.time === null) this.arriving = requestAnimationFrame(go);
      };
      cancelAnimationFrame(this.arriving);
      this.arriving = requestAnimationFrame(go);
    }
  }
  // The camera: sheets already drawn for the place where it arrives, seen from the place where it comes from.
  look() {
    const {
      target,
      from,
      measure: [width, height],
    } = this;
    const part = this.travels ? smooth((performance.now() - this.began) / CAMERA) : 1;
    const view = (this.camera = part < 1 ? mix(from, target, part) : target);
    const node = this.air.node;
    if (part >= 1) this.travels = false;
    const way =
      part < 1
        ? `translate(${(((target[0] - view[0]) * width) / view[2]).toFixed(2)}px,${(((target[1] - view[1]) * height) / view[3]).toFixed(2)}px) scale(${(target[2] / view[2]).toFixed(4)})`
        : 'none';
    if (way !== this.way) {
      this.way = way;
      this.svg.style.transform = this.air.moving.style.transform = way;
    }
    node.classList.toggle('travels', part < 0.8);
  }
  move(time) {
    const { scene, packets, k } = this;
    const leg = this.legs[this.index];
    const rest = this.time === null;
    const { parts } = scene.ground;
    this.look();
    for (const packet of packets)
      packet.pass(time, 1e5, { scale: k * 0.92, leaves: !rest || packet !== packets.at(-1) });
    // At rest everything that has worked during the step stays lit.
    const lit = new Map();
    for (const [from, id, phase] of rest && !this.one
      ? this.legs.flatMap(({ lights }) => lights)
      : (leg?.lights ?? []))
      if (time >= from) {
        lit.delete(id);
        lit.set(id, colour(phase));
      }
    const painted = [...lit].join();
    if (painted !== this.painted) {
      this.painted = painted;
      for (const [id, node] of Object.entries(parts)) {
        if (id === 'cpu') continue;
        const now = lit.get(id);
        if (node.tint === now) continue;
        node.tint = now;
        node.classList.remove('lit', ...COLOURS);
        if (now) node.classList.add('lit', now);
      }
      this.name(lit);
    }
    const text =
      (leg?.screen ?? []).findLast(([from]) => time >= from)?.[1] ??
      this.legs
        .slice(0, this.index)
        .findLast(({ screen }) => screen)
        ?.screen.at(-1)[1] ??
      [];
    scene.ground.shown.forEach((node, row) => {
      const said = text[row] ?? '';
      if (node.textContent !== said) node.textContent = said;
    });
  }
  // The plates. In the whole view each has its place; otherwise the last two that work stay at the top.
  name(lit) {
    // The processor works when one of its parts does.
    const inside = PROCESSOR.find(id => lit.has(id));
    if (inside) lit.set('cpu', lit.get(inside));
    const { scene, k, follows } = this;
    const [x, y, w] = this.target;
    const order = [...lit.keys()].map(id => (PROCESSOR.includes(id) ? 'cpu' : id));
    const names = follows
      ? Object.keys(scene.tags)
          .filter(id => lit.has(id))
          .sort((a, b) => order.lastIndexOf(a) - order.lastIndexOf(b))
          .slice(-2)
          .sort((a, b) => scene.tags[a].anchor[0] - scene.tags[b].anchor[0])
      : null;
    const brief = follows ? names.reduce((sum, id) => sum + scene.tags[id].w * k + 18 * k, 0) > w : k > 1.32;
    for (const [id, tag] of Object.entries(scene.tags)) {
      const shown = !names || names.includes(id);
      const {
        node,
        lead,
        dot,
        body,
        plate,
        below,
        anchor: [ax, ay],
        spot,
      } = tag;
      node.classList.toggle('away', !shown);
      node.classList.remove('lit', ...COLOURS);
      if (lit.has(id)) node.classList.add('lit', lit.get(id));
      if (!shown) continue;
      const W = (brief ? tag.short : tag.w) * k;
      const H = (brief ? 27 : 44) * k;
      const right = names && (names.length === 2 ? id === names[1] : ax > x + w / 2);
      const px = names
        ? right
          ? x + w - W - 10 * k
          : x + 10 * k
        : Math.min(Math.max(spot[0], x + 6), x + w - W - 6);
      const py = names ? y + 10 * k : spot[1];
      if (tag.k !== k || tag.brief !== brief) {
        tag.k = k;
        tag.brief = brief;
        const [a, b] = [W / k, H / k];
        plate.setAttribute(
          'd',
          line([
            [0, 0],
            [a - 9, 0],
            [a, 9],
            [a, b],
            [9, b],
            [0, b - 9],
          ]) + 'Z',
        );
        below.classList.toggle('hidden-note', brief);
      }
      const side =
        ax < px
          ? [px, py + H / 2]
          : ax > px + W
            ? [px + W, py + H / 2]
            : [Math.min(Math.max(ax, px + 14 * k), px + W - 14 * k), ay > py + H ? py + H : py];
      body.setAttribute('transform', `translate(${px} ${py}) scale(${k})`);
      lead.setAttribute('d', line([side, [ax, ay]]));
      dot.setAttribute('cx', ax);
      dot.setAttribute('cy', ay);
    }
  }
}
