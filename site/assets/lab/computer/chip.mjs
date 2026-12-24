// A core of the processor as a small town of blocks, and the current that makes it work.
import { LOCALE, it } from '../../common/i18n.mjs';
import { COS, colour, line, plane, prism, round, s } from '../drawing/draw.mjs';
import { Sketch } from '../lens/sketch.mjs';

// x, y, width, depth, height on the ground of the core, and the name in one or two rows.
const BLOCKS = {
  salti: [8, 8, 84, 54, 12, it`Salti`, it`previsti`],
  codice: [100, 8, 92, 54, 12, 'L1', it`istruzioni`],
  decodifica: [200, 8, 92, 54, 12, it`Decodifica`],
  registri: [8, 72, 110, 54, 12, it`Registri`],
  coda: [126, 72, 166, 54, 12, it`Coda`, it`e riordino`],
  alu: [8, 136, 66, 54, 16, 'ALU'],
  virgola: [82, 136, 84, 54, 16, it`Virgola`, it`mobile`],
  memoria: [174, 136, 118, 54, 16, it`Letture`, it`e scritture`],
  l2: [8, 200, 158, 46, 9, 'L2'],
  dati: [174, 200, 118, 46, 12, 'L1', it`dati`],
};
export class CoreDrawing extends Sketch {
  constructor() {
    super('inside');
    this.pace = 7000;
  }
  // view: {float, alu, jump, load, store, far, code}: what the step uses.
  show(view, said) {
    this.set(view, said);
  }
  draw() {
    const { float, alu, jump, load, store, far, code } = this.view;
    const k = 0.78;
    const at = plane(200, 24, k);
    this.size(400, 292);
    this.svg.append(s('g', { class: 'solid board' }, ...prism(at, 0, 0, -8, 300, 254, 8)));
    const nodes = {};
    const top = {};
    for (const [id, [x, y, w, d, h, first, second]] of Object.entries(BLOCKS)) {
      const text = (name, row, of) => {
        const [px, py] = at(x + w / 2, y + d / 2 + (row - (of - 1) / 2) * 15 + 4.5, h);
        return s(
          'text',
          {
            class: 'on-block',
            transform: `matrix(${COS * k} ${0.5 * k} ${-COS * k} ${0.5 * k} ${round(px)} ${round(py)})`,
            'text-anchor': 'middle',
          },
          name,
        );
      };
      nodes[id] = s(
        'g',
        { class: 'solid block ' + (['codice', 'dati', 'l2'].includes(id) ? 'cachepart' : '') },
        ...prism(at, x, y, 0, w, d, h),
        ...(second ? [text(first, 0, 2), text(second, 1, 2)] : [text(first, 0, 1)]),
      );
      this.svg.append(nodes[id]);
      top[id] = at(x + w / 2, y + d / 2, h + 4);
    }
    const lit = (from, id, phase) => this.lights.push([from, nodes[id], 'lit', colour(phase)]);
    const go = (from, to, phase, when, tag = '', kind = 'value') =>
      this.send([top[from], top[to]], phase, when, tag, kind);
    if (jump) lit(0, 'salti', 'Fetch');
    if (code || far) lit(0, 'l2', 'Fetch');
    lit(0.02, 'codice', 'Fetch');
    go('codice', 'decodifica', 'Fetch', [0.04, 0.16]);
    lit(0.16, 'decodifica', 'Decode');
    go('decodifica', 'coda', 'Decode', [0.2, 0.3]);
    lit(0.3, 'coda', 'Decode');
    lit(0.36, 'registri', 'Decode');
    const work = float ? 'virgola' : alu || (!load && !store) ? 'alu' : '';
    if (work) {
      go('registri', work, 'Execute', [0.38, 0.48]);
      lit(0.48, work, 'Execute');
    }
    if (load || store) {
      lit(0.52, 'memoria', 'Memory');
      go(store && !load ? 'memoria' : 'dati', store && !load ? 'dati' : 'memoria', 'Memory', [0.56, 0.68]);
      lit(store && !load ? 0.68 : 0.54, 'dati', 'Memory');
      if (far) go('l2', 'dati', 'Memory', [0.44, 0.55], '', 'address');
    }
    if (!store || load || work) {
      go(work || 'memoria', 'registri', 'Write back', [0.76, 0.92]);
      lit(0.92, 'registri', 'Write back');
    }
  }
}

// ---- The current: from the wall to the cores, and the heat that has to leave.
const wave = (x, y, w, h, f) =>
  line(Array.from({ length: 61 }, (_, k) => [x + (k * w) / 60, y + h / 2 - (f(k / 60) * h) / 2]));
export class PowerDrawing extends Sketch {
  constructor() {
    super('inside');
    this.pace = 5000;
  }
  // view: {rests: the core waits, small, watts: [[name, now, most]]}
  show(view, said) {
    this.set(view, said);
  }
  draw() {
    const { rests, small, watts } = this.view;
    this.size(400, 336);
    const scopes = [
      [4, it`Presa`, '230 V', t => Math.sin(t * 6 * Math.PI) * 0.72],
      [138, it`Alimentatore`, small ? '5 V' : '12 V', t => 0.42 + 0.02 * Math.sin(t * 60)],
      [
        272,
        it`Regolatori`,
        rests ? (small ? it`0,6 V` : it`0,7 V`) : small ? it`0,9 V` : it`1,1 V`,
        t => -0.52 + 0.11 * (((t * 9) % 1) - 0.5),
      ],
    ];
    scopes.forEach(([x, title, value, f], k) => {
      const group = this.sheet([x, 18, 122, 92], title);
      group.append(s('text', { x: x + 112, y: 103, 'text-anchor': 'end', class: 'road-note now' }, value));
      group.append(s('path', { class: 'zero', d: `M${x + 8} 68H${x + 114}` }));
      const trace = s('path', {
        class: 'scope ' + colour(['Fetch', 'Execute', 'Write back'][k]),
        d: wave(x + 8, 32, 106, 72, f),
        pathLength: 100,
      });
      this.air.moving.append(trace);
      this.traces ??= [];
      this.traces.push([trace, k * 0.2]);
      if (k) this.lane([x - 12, 64], [x, 64]);
    });
    [it`alternata`, it`continua`, it`a piccoli impulsi`].forEach((text, k) =>
      this.label(65 + k * 134, 126, text, { class: 'road-note tiny', 'text-anchor': 'middle' }),
    );
    // The chip, the metal that spreads the heat, the fan.
    const at = plane(92, 196, 0.86);
    this.svg.append(s('g', { class: 'solid board' }, ...prism(at, -20, -20, 0, 120, 120, 6)));
    const chip = s('g', { class: 'solid core' }, ...prism(at, 14, 14, 6, 52, 52, 8));
    this.svg.append(chip);
    const fins = s('g', { class: 'solid card' });
    for (let k = 0; k < 7; k++) fins.append(...prism(at, 4 + k * 11, 4, 34, 5, 72, small ? 16 : 34));
    this.svg.append(fins);
    if (!rests) this.lights.push([0.3, chip, 'lit', colour('Errore')]);
    this.heat = [0, 1, 2].map(k => {
      const [x, y] = at(20 + k * 20, 40, small ? 54 : 74);
      const node = s('path', { class: 'heat', d: `M${round(x)} ${round(y)}q6 -7 0 -14t0 -14` });
      this.air.moving.append(node);
      return node;
    });
    if (rests) this.heat.forEach(node => node.classList.add('away'));
    this.label(4, 326, small ? it`dissipatore` : it`dissipatore e ventola`);
    watts.forEach(([name, now, most], k) => {
      const y = 152 + k * 44;
      this.label(214, y, name);
      this.label(394, y, `${now.toLocaleString(LOCALE)} W`, { 'text-anchor': 'end', class: 'road-note now' });
      this.svg.append(
        s('rect', { x: 214, y: y + 7, width: 180, height: 9, class: 'cell' }),
        s('rect', {
          x: 214,
          y: y + 7,
          width: round(Math.max(2, 180 * Math.sqrt(now / most))),
          height: 9,
          class: 'watt' + (k || rests ? '' : ' hot'),
        }),
      );
    });
  }
  clear() {
    super.clear();
    this.traces = [];
    this.heat = [];
  }
  move(time) {
    super.move(time);
    const still = this.time === null;
    for (const [trace, from] of this.traces)
      trace.setAttribute(
        'stroke-dasharray',
        `${still ? 100 : round(Math.max(0, Math.min(1, (time - from) / 0.5)) * 100)} 200`,
      );
    this.heat.forEach((node, k) =>
      node.setAttribute('opacity', still ? 1 : round(Math.max(0.15, Math.sin(time * 9 - k)))),
    );
  }
}
