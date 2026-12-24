// The panel beside the output: the variables of Python, or the simulated processor with its memory.
import { button, el } from '../../common/dom.mjs';
import { it } from '../../common/i18n.mjs';
import { STACK_TOP } from '../asm/computer.mjs';
import { DATA } from '../asm/text.mjs';
import { place, real, short } from '../asm/values.mjs';
import { Lens } from '../lens/lens.mjs';
import { Player } from './player.mjs';
import { PHASES, Scene } from './scene.mjs';

// The variables at the end of an ordinary run.
export function variables(rows) {
  return rows?.length
    ? el(
        'table',
        { class: 'data' },
        el(
          'thead',
          {},
          el(
            'tr',
            {},
            ...[it`Nome`, it`Tipo`, it`Elementi`, it`Valore`].map(title => el('th', { scope: 'col' }, title)),
          ),
        ),
        el(
          'tbody',
          {},
          ...rows.map(([name, type, size, value]) =>
            el(
              'tr',
              {},
              el('th', { scope: 'row' }, name),
              el('td', {}, type),
              el('td', {}, size),
              el('td', { class: 'value' }, value),
            ),
          ),
        ),
      )
    : null;
}

const hex = (value, digits = 16) => value.toString(16).padStart(digits, '0');
const printable = byte => (byte >= 32 && byte < 127 ? String.fromCharCode(byte) : '·');

// The processor: the drawing of what the last instruction did, its phases in words, and below registers,
// flags, stack and data in full. seek(n) brings the program to its instruction number n.
const PREFACE = it`Prima dell’esecuzione l’assemblatore legge tutto il testo e scrive il codice macchina, un’istruzione dopo l’altra. Il processore vedrà soltanto quello.`;
export class MachineView extends Player {
  // language: its id; processor: the one that is simulated, see x86/processor.mjs.
  constructor(host, { language, processor, describe, seek, lesson }) {
    super(host, {
      unit: it`Istruzione`,
      preface: PREFACE,
      lens: new Lens({ language, processor, lesson }),
      phases: PHASES,
      seek,
      drawing: stage => new Scene(stage, processor),
      empty: [
        el(
          'p',
          {},
          it`Il disegno mostra che cosa succede nella RAM, nella CPU e sullo schermo mentre il tuo programma viene eseguito.`,
        ),
        el(
          'p',
          {},
          el('strong', {}, it`Al rallentatore`),
          it` percorre il programma una fase alla volta. `,
          el('strong', {}, it`Passo`),
          it` esegue un’istruzione e si ferma. Dopo `,
          el('strong', {}, it`Esegui`),
          it` la barra del tempo riporta a qualunque istruzione.`,
        ),
      ],
    });
    this.processor = processor;
    this.describe = describe;
    this.base = 'dec';
    this.machine = null;
  }
  // The state after the last instruction, without movement. reached: how far the program has already gone.
  show(machine, reached = machine?.steps ?? 0) {
    this.hurry();
    this.machine = machine;
    this.empty.hidden = Boolean(machine);
    this.body.hidden = !machine;
    if (!machine) return;
    this.scenes = this.processor.story(machine, this.describe);
    this.clock(machine.steps, machine.steps - machine.history.length, Math.max(reached, machine.steps));
    this.whole();
    this.lens.show({ machine, scenes: this.scenes });
    this.fill();
    const { program, steps, status, last } = machine;
    const done = status === 'errore' ? machine.instruction : last?.instruction;
    this.road.show({
      key: program,
      n: steps,
      first: steps,
      file: '',
      line: done?.line ?? 0,
      text: program.text,
      made: done
        ? done.fields
            .flatMap(([, bytes]) => bytes)
            .map(byte => byte.toString(16).padStart(2, '0').toUpperCase())
            .join(' ')
        : '',
    });
  }
  scene(index, still) {
    this.drawing.show({ machine: this.machine, scenes: this.scenes, index, still });
  }
  // The instruction shown: the last one, or the one that has failed.
  title() {
    const { machine } = this;
    const done = machine.status === 'errore' ? machine.instruction : machine.last?.instruction;
    this.heading(done && this.processor.bare(done.source), it`riga ${done?.line}`);
    this.comment(machine.program.text, done?.line);
  }
  whole() {
    const { machine } = this;
    const { last } = machine;
    const failed = machine.status === 'errore';
    const next = machine.status === 'pronto' || machine.status === 'ingresso' ? machine.instruction : null;
    this.drawing.show({ machine, scenes: this.scenes, index: this.scenes.length, whole: true });
    this.title();
    this.chips(-1);
    this.say(
      failed
        ? machine.fault.message
        : !last
          ? it`L’assemblatore ha tradotto tutto il testo e il codice macchina è nella RAM. Il registro ` +
            this.processor.pc +
            it` indica la prima istruzione, quella di _start.`
          : this.changes(machine, last),
      failed,
    );
    this.next.hidden = false;
    this.next.replaceChildren(
      ...(next
        ? [
            el('strong', {}, it`Prossima: `),
            it`riga ${next.line}, `,
            el('code', {}, this.processor.bare(next.source)),
          ]
        : machine.status === 'finito'
          ? [el('strong', {}, it`Programma terminato`), it` con codice ${machine.exitCode}.`]
          : []),
    );
  }
  changes(machine, last) {
    const { service, outside } = last;
    const { result, floats } = machine.arch;
    const registers = this.processor.names.flatMap((name, r) =>
      last.regs[r] === machine.regs[r] || ((service || outside) && r !== result && r !== floats)
        ? []
        : [`${name}: ${this.held(last, r)} → ${this.held(machine, r)}`],
    );
    const bytes = (service ?? outside)?.bytes;
    if (bytes && (outside || service.kind === 'write'))
      registers.unshift(
        it`Scritti ${bytes.length} byte ${service?.device === 'disco' ? it`nel file ` + service.path : it`sullo schermo`}`,
      );
    if (bytes && service?.kind === 'read')
      registers.unshift(
        it`Letti ${bytes.length} byte ${service.device === 'disco' ? it`dal file ` + service.path : it`dalla tastiera`}`,
      );
    if (!service && last.writes.length)
      registers.push(
        ...last.writes
          .slice(0, 2)
          .map(
            ([, , old, address, value]) =>
              `${place(machine.program, address)?.name ?? hex(address, 12)}: ${short(machine.program, value, old.length)}`,
          ),
      );
    const flags = this.processor.flags
      .filter(([key]) => last.flags[key] !== machine[key])
      .map(([key, name]) => `${name} = ${machine[key] ? 1 : 0}`);
    return (
      [...registers, ...flags].join(' · ') ||
      (machine.status === 'finito'
        ? it`Il sistema operativo chiude il programma.`
        : it`Registri, flag e memoria restano come prima.`)
    );
  }
  fill() {
    const { machine } = this;
    const last = machine.last;
    const touched = new Set(
      last ? this.processor.names.filter((name, i) => last.regs[i] !== machine.regs[i]) : [],
    );
    this.tables.replaceChildren(
      this.registers(machine, touched),
      button(
        this.base === 'dec' ? it`Mostra in esadecimale` : it`Mostra in decimale`,
        () => {
          this.base = this.base === 'dec' ? 'hex' : 'dec';
          this.fill();
          this.tables.querySelector('.base').focus();
        },
        { class: 'base' },
      ),
      this.flags(machine, last),
      this.stack(machine),
      this.data(machine),
    );
  }
  // A register: a number with the point when it is one of those.
  held({ regs, wide }, r) {
    const k = r - this.machine.arch.floats;
    return k < 0 ? this.number(regs[r]) : this.base === 'dec' ? real(regs[r], wide[k]) : hex(regs[r]);
  }
  number(value) {
    return this.base === 'dec' ? short(this.machine.program, value) : '0x' + value.toString(16);
  }
  registers(machine, touched) {
    return el(
      'table',
      { class: 'data registers' },
      el('caption', {}, it`Registri`),
      el(
        'tbody',
        {},
        ...this.processor.names.map((name, i) => {
          const point = i >= machine.arch.floats;
          if (point && !machine.program.floating) return null;
          const target = point ? null : place(machine.program, machine.regs[i]);
          return el(
            'tr',
            { class: touched.has(name) ? 'touched' : '' },
            el('th', { scope: 'row' }, name),
            el(
              'td',
              { class: 'value' },
              point
                ? this.held(machine, i)
                : this.base === 'dec'
                  ? BigInt.asIntN(64, machine.regs[i]).toString()
                  : hex(machine.regs[i]),
            ),
            target
              ? el('td', { class: 'target' }, '→ ' + (target.area === 'stack' ? 'stack' : target.name))
              : null,
            touched.has(name) ? el('td', { class: 'sr-only' }, it`cambiato`) : null,
          );
        }),
      ),
    );
  }
  flags(machine, last) {
    return el(
      'ul',
      { class: 'flags', 'aria-label': it`Flag` },
      ...this.processor.flags.map(([key, name, meaning]) =>
        el(
          'li',
          {
            class: (machine[key] ? 'on ' : '') + (last && last.flags[key] !== machine[key] ? 'touched' : ''),
          },
          el('strong', {}, name),
          ` ${machine[key] ? 1 : 0} `,
          el('small', {}, meaning),
        ),
      ),
    );
  }
  stack(machine) {
    const { names, sp, fp } = this.processor;
    const top = machine.regs[this.processor.sp];
    const rows = [];
    for (let i = -1n; i < 8n; i++) {
      const address = top + i * 8n;
      if (address >= STACK_TOP || address < STACK_TOP - (1n << 20n)) continue;
      let value;
      try {
        value = machine.load(address, 8);
      } catch {
        continue;
      }
      rows.push(
        el(
          'tr',
          { class: i < 0n ? 'past' : '' },
          el('th', { scope: 'row' }, hex(address, 12)),
          el(
            'td',
            { class: 'value' },
            this.base === 'dec' ? BigInt.asIntN(64, value).toString() : hex(value),
          ),
          el('td', {}, i === 0n ? '← ' + names[sp] : address === machine.regs[fp] ? '← ' + names[fp] : ''),
        ),
      );
    }
    return el(
      'table',
      { class: 'data' },
      el('caption', {}, it`Stack, dalla cima`),
      el(
        'tbody',
        {},
        ...(rows.length
          ? rows
          : [el('tr', {}, el('td', {}, names[sp] + it` non indica un punto dello stack.`))]),
      ),
    );
  }
  data(machine) {
    const size = machine.program.data.length;
    const labels = [...machine.program.symbols]
      .filter(([, at]) => at >= DATA && at < DATA + BigInt(size))
      .sort((a, b) => (a[1] < b[1] ? -1 : 1));
    if (!size) return el('span', {});
    const starts = labels.length ? labels : [[it`dati`, DATA]];
    return el(
      'table',
      { class: 'data memory' },
      el('caption', {}, it`Dati in memoria`),
      el(
        'tbody',
        {},
        ...starts.slice(0, 40).map(([name, at], i) => {
          const from = Number(at - DATA);
          const last = i + 1 < starts.length ? Number(starts[i + 1][1] - DATA) : size;
          const cell = machine.program.cells.get(from) ?? 1;
          const end = Math.min(last, from + (cell > 1 ? 32 * cell : 64));
          const bytes = [...machine.data.subarray(from, Math.max(end, from + 1))];
          // Values are shown with the size they were declared with, as dq or .quad.
          const read = { 2: 'getInt16', 4: 'getInt32', 8: 'getBigInt64' }[cell];
          const words =
            read && bytes.length >= cell
              ? Array.from({ length: Math.floor(bytes.length / cell) }, (_, k) => [
                  machine.program.points?.has(from + cell * k) && cell,
                  BigInt(machine.dataView[read](from + cell * k, true)),
                ])
                  .map(([point, v]) =>
                    this.base === 'dec'
                      ? point
                        ? real(BigInt.asUintN(8 * cell, v), cell)
                        : v.toString()
                      : '0x' + BigInt.asUintN(8 * cell, v).toString(16),
                  )
                  .join(', ')
              : '';
          const rest = last - Math.max(end, from + 1);
          return el(
            'tr',
            {},
            el('th', { scope: 'row' }, name, el('small', {}, ' ' + hex(at, 6))),
            el(
              'td',
              { class: 'value' },
              ...(cell === 1
                ? [
                    bytes.map(b => b.toString(16).padStart(2, '0')).join(' '),
                    el('br'),
                    el('small', {}, bytes.map(printable).join('')),
                  ]
                : [words]),
              rest > 0 ? el('small', {}, it` … altri ${rest} byte`) : null,
            ),
          );
        }),
      ),
    );
  }
}
