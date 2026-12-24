// What can be watched while any program runs, from the reason of each phase down to the whole computer. Each
// view is made from the recorded step, never from a prepared example. The choice is in menu.mjs, the parts of
// the computer in computer/views.mjs.
import { LOCALE, both, it, word, quoted } from '../../i18n.mjs';
import { el, button } from '../dom.mjs';
import { colour } from '../draw.mjs';
import { represent, groups, meaning, hex } from './bits.mjs';
import { explain, linesOf, MACHINES } from './code.mjs';
import { reason, LESSONS } from './why.mjs';
import { ProgramWork, MachineWork } from './work.mjs';
import { MemoryWork, LEVELS, areaOf } from './levels.mjs';
import { ProgramCalls, MachineCalls } from './calls.mjs';
import { CacheDrawing } from './cache.mjs';
import { SystemDrawing } from './system.mjs';
import { place, real } from '../asm/values.mjs';
import { Menu, NAMES } from './menu.mjs';
import { ComputerViews } from '../computer/views.mjs';

const METHODS = {
  perche: 'why',
  istruzioni: 'code',
  bit: 'bits',
  cache: 'memory',
  sistema: 'system',
  lavoro: 'work',
};
const ORDER = [
  'Errore',
  'Cambia',
  'Chiama',
  'Ritorna',
  'Libera',
  'Crea',
  'Assegna',
  'Filtra',
  'Ricicla',
  'Valuta',
  'Stampa',
  'Disegna',
  'Legge',
];
const ROWS = 40;
const count = (n, one, many) => (n === 1 ? one : `${n.toLocaleString(LOCALE)} ${many}`);
const cut = (text, length) => (text.length > length ? text.slice(0, length - 1) + '…' : text);
// 2^−4 is written with its exponent above.
const powers = text =>
  text
    .split(/(\d+\^−?\d+)/)
    .map(part => {
      const found = /^(\d+)\^(−?\d+)$/.exec(part);
      return found ? [found[1], el('sup', {}, found[2])] : part;
    })
    .flat();

export class Lens {
  #work;
  #code = null;
  #asked = null;
  #memory = new MemoryWork();
  #calls;
  // language: its id. processor: the simulated one, for a program in assembly. translate(recording): a promise of
  // the instructions of the program. lesson(file): opens a lesson of the path on how a computer works.
  // below: the level of the title above the views, which the analysis bench has and the laboratories do not.
  constructor({ language, processor, translate, lesson, below = 1 }) {
    Object.assign(this, { language, processor, translate, lesson, below });
    this.open = '';
    this.value = '';
    this.view = null;
    this.index = -1;
    this.#work = processor ? new MachineWork(processor) : new ProgramWork();
    this.#calls = processor ? new MachineCalls(processor) : new ProgramCalls(language);
    this.computer = new ComputerViews(this, language === 'arm');
    this.drawings = { cache: new CacheDrawing(), sistema: new SystemDrawing(), ...this.computer.drawings };
    this.menu = new Menu({
      choose: id => this.choose(id),
      drawing: processor ? it`Registri, memoria e schermo a ogni fase.` : '',
    });
    this.buttons = this.menu.buttons;
    this.bar = this.menu.node;
    this.body = el('section', { class: 'lens', hidden: true });
  }
  title(text) {
    return el('h' + (this.below + 1), { class: 'lens-title' }, text);
  }
  // Without a view, or with the first one, there is only the drawing of the program.
  choose(id) {
    for (const name of ['scheda', 'accensione']) this.computer.drawings[name].stop();
    this.open = id === 'disegno' ? '' : id;
    this.menu.show(this.open || 'disegno');
    this.body.hidden = !this.open;
    if (this.open) this.body.setAttribute('aria-label', NAMES[this.open]);
    else this.body.classList.remove('drawn');
    this.fill();
  }
  // From a view to another one: the choice above follows, and so does whoever uses the keyboard.
  go(id) {
    this.choose(id);
    this.buttons.get(id).focus();
  }
  // view: what the panel shows after a step. For the languages with a recording {recording, n, scenes, tale,
  // status, exit}, for the processor {machine, scenes}.
  show(view) {
    this.view = view;
    this.index = -1;
    // The buttons say when a step goes through the operating system or a device, also while another view is open.
    this.called = this.machine ? this.#calls.at(this.machine) : this.#calls.at(view.recording, view.n, view);
    const working = this.computer.working();
    if (this.called.events.some(({ type }) => ['chiamata', 'eccezione', 'errore'].includes(type)))
      working.add('sistema');
    this.menu.mark(working);
    this.fill();
  }
  // The movement of the drawing of the view, along the whole step. prologue: before the first one.
  pass(time, prologue = false) {
    const drawing = this.moving;
    if (drawing && (!prologue || ['sistema', 'scheda', 'disco'].includes(this.open))) drawing.pass(time);
  }
  rest() {
    this.moving?.rest();
  }
  // The start of the computer has a time of its own.
  get moving() {
    return this.view && this.open !== 'accensione' ? this.drawings[this.open] : null;
  }
  // The milliseconds that the movements of the open drawing need, at the ordinary speed.
  get need() {
    return this.moving?.need ?? 0;
  }
  pace(from) {
    if (this.view) this.computer.pace(from);
  }
  // The scene that is playing, or -1 when the step is complete.
  scene(index) {
    this.index = index;
    if (this.open === 'perche') this.fill();
  }
  fill() {
    if (!this.open || !this.view) {
      this.body.replaceChildren();
      return;
    }
    this.body.classList.toggle('drawn', Boolean(this.drawings[this.open]));
    this.body.classList.toggle('large', this.open === 'scheda' || this.open === 'accensione');
    this.body.replaceChildren(
      ...[METHODS[this.open] ? this[METHODS[this.open]]() : this.computer[this.open]()]
        .flat(2)
        .filter(Boolean),
    );
  }
  get machine() {
    return this.view.machine;
  }
  // The addresses are those of the program, not those of a model.
  get known() {
    return Boolean(this.machine) || this.language === 'cpp';
  }
  // The levels of the memory after the step, and what the step has read and written.
  accesses() {
    const { language, machine, view } = this;
    const program = machine?.program;
    return machine
      ? this.#memory.machine(machine, address => place(program, address)?.name ?? hex(address))
      : this.#memory.program(view.recording, view.tale, language, view.n);
  }
  // The first byte of the block that the step was after.
  first(block) {
    if (!block) return null;
    const item = this.accesses().step.find(({ blocks }) => blocks.some(one => one.block === block.block));
    const from = block.block * 64n;
    return item && BigInt(item.address) > from ? BigInt(item.address) : from;
  }
  // What is on the screen after the step.
  output() {
    return this.machine
      ? this.machine.screen()
      : this.view.recording.printed(0, this.view.recording.state(this.view.n).out);
  }
  // The step that has just been completed, and its statement.
  get step() {
    const { recording, n } = this.view;
    return recording.step(n);
  }
  get statement() {
    const { recording } = this.view;
    return this.step ? recording.statement(this.step.at) : null;
  }

  // The names of the instructions of the statement, when they have already been asked for.
  under() {
    const code = this.#code;
    const { statement } = this;
    if (!statement || !code || code.error || this.#asked !== this.view.recording.sources) return '';
    return (typeof code.of === 'function' ? code.of(statement) : linesOf(code, statement, true))
      .flatMap(({ rows }) => rows)
      .map(([, , op]) => op)
      .join(', ');
  }

  // ---- Why
  why() {
    const { scenes } = this.view;
    const scene =
      scenes[this.index] ?? [...scenes].sort((a, b) => ORDER.indexOf(a.phase) - ORDER.indexOf(b.phase))[0];
    if (!scene)
      return el(
        'p',
        { class: 'lens-note' },
        it`Premi Passo o Al rallentatore: qui compare il motivo di ciò che accade a ogni fase.`,
      );
    let told;
    if (this.machine) {
      const last =
        this.machine.status === 'errore' ? { instruction: this.machine.instruction } : this.machine.last;
      const chosen =
        this.index < 0
          ? (scenes.find(({ phase }) => phase === 'Errore') ??
            scenes.find(({ phase }) => phase === 'Memory') ??
            scenes.find(({ phase }) => phase === 'Execute') ??
            scene)
          : scene;
      told = [chosen, this.processor.reason(chosen.phase, last)];
    } else {
      const { recording, n } = this.view;
      const { statement } = this;
      const before = recording.state(n - 1);
      const after = recording.state(n);
      told = [
        scene,
        reason({
          language: this.language,
          scene,
          step: this.step,
          statement,
          before,
          after,
          printed: recording.printed(before.out, after.out),
          source: statement ? recording.source(statement) : '',
        }),
      ];
    }
    const [at, why] = told;
    if (!why) return null;
    const file = LESSONS[why.lesson];
    return [
      el('div', { class: 'why ' + colour(at.phase) }, this.title(why.title), el('p', {}, why.text)),
      file ? this.link(why.lesson) : null,
    ];
  }

  // ---- The instructions below the line
  code() {
    if (this.machine) return this.bytes();
    const { recording } = this.view;
    const { title, text } = MACHINES[this.language];
    const head = [this.title(title), el('p', { class: 'lens-note' }, text)];
    if (!this.#asked || this.#asked !== recording.sources) {
      this.#asked = recording.sources;
      this.#code = null;
      const asked = this.#asked;
      this.translate(recording)
        .then(
          code => {
            if (asked === this.#asked) this.#code = code;
          },
          error => {
            if (asked === this.#asked) this.#code = { error: String(error?.message ?? error) };
          },
        )
        .finally(() => {
          if (asked === this.#asked && this.open === 'istruzioni') this.fill();
        });
    }
    if (!this.#code) return [...head, el('p', {}, it`Preparo le istruzioni del programma…`)];
    if (this.#code.error)
      return [...head, el('p', {}, it`Le istruzioni non sono disponibili: ` + this.#code.error)];
    const { statement } = this;
    const next = statement ?? recording.following(this.view.n);
    // A function of Python, Java or R begins without instructions of its own; one of C++ prepares its frame.
    const quiet = this.step?.event === 'entra' && this.language !== 'cpp';
    if (!next)
      return [...head, el('p', {}, it`Premi Passo: qui compaiono le istruzioni della riga eseguita.`)];
    const blocks = quiet
      ? []
      : typeof this.#code.of === 'function'
        ? this.#code.of(next)
        : linesOf(
            this.#code,
            next,
            ![
              'For',
              'ForRange',
              'While',
              'If',
              'DoWhile',
              'FunctionDef',
              'FunctionDecl',
              'ClassDef',
              'With',
              'Try',
              'TryStar',
              'Except',
              'Match',
              'Switch',
            ].includes(next.kind),
          );
    const total = blocks.reduce((sum, { rows }) => sum + rows.length, 0);
    const line = el(
      'p',
      { class: 'lens-line' },
      statement ? '' : it`Prossima riga: `,
      el('code', {}, cut(recording.source(next), 70)),
      total ? ` ${total === 1 ? it`diventa un’istruzione` : it`diventa ${total} istruzioni`}` : '',
    );
    if (!total)
      return [
        ...head,
        line,
        el(
          'p',
          {},
          quiet
            ? it`L’inizio di una funzione non produce istruzioni proprie: il riquadro lo prepara l’istruzione che chiama.`
            : it`Questa riga non produce istruzioni proprie.`,
        ),
      ];
    let left = ROWS;
    return [
      ...head,
      line,
      ...blocks.map(({ title: name, rows }) => {
        const shown = rows.slice(0, Math.max(0, left));
        left -= rows.length;
        return shown.length
          ? el(
              'table',
              { class: 'data under' },
              name && blocks.length > 1 ? el('caption', {}, it`In ` + name) : null,
              el(
                'tbody',
                {},
                ...shown.map(([, , op, argument]) =>
                  el(
                    'tr',
                    {},
                    el(
                      'th',
                      { scope: 'row' },
                      op,
                      argument ? el('span', { class: 'operand' }, ' ' + cut(argument, 34)) : null,
                    ),
                    el('td', {}, explain(this.language, op, argument)),
                  ),
                ),
              ),
            )
          : null;
      }),
      total > ROWS
        ? el('p', { class: 'lens-note' }, it`Altre ${total - ROWS} istruzioni non sono mostrate.`)
        : null,
    ];
  }
  // The machine code of the instruction, divided in its fields.
  bytes() {
    const { machine, processor } = this;
    const i =
      (machine.status === 'errore' ? null : machine.last?.instruction) ??
      machine.instruction ??
      machine.program.instructions[0];
    const { title, text } = MACHINES.processore;
    const size = Number(i.next - i.address);
    const { cells, rows, note } = processor.anatomy(i);
    return [
      this.title(title),
      el('p', { class: 'lens-note' }, text),
      el(
        'p',
        { class: 'lens-line' },
        el('code', {}, processor.bare(i.source)),
        it` ${size === 1 ? it`occupa un byte` : it`occupa ${size} byte`} dall’indirizzo 0x${i.address.toString(16)}`,
      ),
      el(
        'div',
        { class: 'byte-row', 'aria-hidden': 'true' },
        ...cells.map(([above, below, tint]) =>
          el('span', { class: 'byte field-' + tint }, el('b', {}, above), el('small', {}, below)),
        ),
      ),
      el(
        'table',
        { class: 'data under' },
        el(
          'tbody',
          {},
          ...rows.map(([name, value, tint, meaning]) =>
            el(
              'tr',
              {},
              el(
                'th',
                { scope: 'row', class: 'field-' + tint },
                name,
                el('span', { class: 'operand' }, ' ' + value),
              ),
              el('td', {}, meaning),
            ),
          ),
        ),
      ),
      el('p', { class: 'lens-note' }, note),
    ];
  }

  // ---- A value bit by bit
  // What can be looked at now: [name, item, title of the sequence that contains it], the ones of the step first.
  values() {
    if (this.machine) {
      const { machine, processor } = this;
      const past = machine.last?.regs;
      const { floats } = machine.arch;
      const there = processor.names.filter((_, r) => r < floats || machine.program.floating);
      const place = name => processor.names.indexOf(name);
      const changed = there.filter(
        name => past && past[place(name)] !== machine.regs[place(name)] && place(name) !== processor.sp,
      );
      const names = [...changed, ...there.filter(name => !changed.includes(name))];
      return {
        fresh: changed,
        all: names.map(name => {
          const r = place(name);
          return [
            name,
            {
              register: machine.regs[r],
              ...(r >= floats ? { point: machine.wide[r - floats] === 4 ? 4 : 8 } : {}),
            },
          ];
        }),
      };
    }
    const { recording, n } = this.view;
    const state = recording.state(n);
    const before = n > recording.first ? recording.state(n - 1) : null;
    const all = [];
    const fresh = [];
    const top = state.stack.at(-1);
    const frames = [top, ...state.stack.filter(frame => frame !== top && frame.kind === 'file')].filter(
      Boolean,
    );
    const can = (item, title) => represent(item, this.language, title);
    for (const frame of frames) {
      for (const item of frame.vars) {
        const old = before?.stack
          .find(({ id }) => id === frame.id)
          ?.vars.find(({ label }) => label === item.label);
        if (can(item) && !all.some(([name]) => name === item.label)) {
          all.push([item.label, item]);
          if (!old || old.text !== item.text || old.exact !== item.exact) fresh.push(item.label);
        }
        const object = item.ref && state.heap.get(item.ref);
        if (
          object &&
          ['sequenza', 'campi'].includes(object.form) &&
          item.label !== 'this' &&
          all.length < 80
        ) {
          object.items.slice(0, 12).forEach((part, k) => {
            if (!can(part, object.title)) return;
            const name =
              object.form === 'campi'
                ? `${item.label}${this.language === 'r' ? '$' : '.'}${part.label}`
                : object.items.length === 1 && !part.label
                  ? `*${item.label}`
                  : `${item.label}[${part.label || k}]`;
            const was = before?.heap.get(object.id)?.items[k];
            if (all.some(([known]) => known === name)) return;
            all.push([name, part, object.title]);
            if (before && (!was || was.text !== part.text)) fresh.push(name);
          });
        }
      }
    }
    // What the step has computed, when no variable keeps it.
    const last = this.step?.values.findLast(item => can(item));
    if (last) all.push([it`risultato del passaggio`, last]);
    return { fresh: last ? [...fresh, it`risultato del passaggio`] : fresh, all };
  }
  bits() {
    const { fresh, all } = this.values();
    if (!all.length)
      return el(
        'p',
        { class: 'lens-note' },
        it`Qui compare come sta in memoria un valore del programma: un numero, un carattere, un testo. Per ora non ce n’è nessuno.`,
      );
    // Without a choice, the value that has just changed; otherwise the last one seen.
    const known = name => all.some(item => item[0] === name);
    const name =
      this.value && known(this.value)
        ? this.value
        : (fresh.find(known) ?? (known(this.seen) ? this.seen : all[0][0]));
    this.seen = name;
    const [, item, title] = all.find(item => item[0] === name);
    const select = el(
      'select',
      {
        'aria-label': it`Valore da osservare`,
        onchange: () => {
          this.value = select.value;
          this.fill();
          this.body.querySelector('select')?.focus();
        },
      },
      el('option', { value: '', selected: !this.value }, it`segui il programma`),
      ...all.map(([label]) => el('option', { value: label, selected: label === this.value }, label)),
    );
    const chosen = item.point
      ? represent(
          {
            text: real(item.register, item.point).replace('−', '-').replace('∞', 'Infinity'),
            type: item.point === 4 ? 'f32' : 'f64',
          },
          'cpp',
        )
      : item.register === undefined
        ? represent(item, this.language, title)
        : {
            kind: 'intero',
            size: 64,
            signed: true,
            type: it`registro a 64 bit`,
            bits: item.register,
            value: BigInt.asIntN(64, item.register),
          };
    const head = el('div', { class: 'lens-choice' }, this.title(name), el('label', {}, it`Mostra `, select));
    const seen = item.point ? real(item.register, item.point) : item.exact || item.text;
    if (chosen.kind === 'testo')
      return [
        head,
        this.facts([[it`Tipo`, chosen.type]]),
        el('p', {}, ...powers(meaning(chosen))),
        chosen.characters.length
          ? el(
              'table',
              { class: 'data under' },
              el(
                'thead',
                {},
                el(
                  'tr',
                  {},
                  ...[it`Carattere`, it`Numero`, it`Byte in UTF-8`].map(text =>
                    el('th', { scope: 'col' }, text),
                  ),
                ),
              ),
              el(
                'tbody',
                {},
                ...chosen.characters
                  .slice(0, 24)
                  .map(({ char, code, bytes }) =>
                    el(
                      'tr',
                      {},
                      el(
                        'th',
                        { scope: 'row' },
                        char.trim()
                          ? char
                          : ({ ' ': it`spazio`, '\n': it`a capo`, '\t': it`tabulazione` }[char] ??
                              it`invisibile`),
                      ),
                      el('td', {}, `${code} (U+${code.toString(16).toUpperCase().padStart(4, '0')})`),
                      el(
                        'td',
                        { class: 'value' },
                        bytes.map(byte => byte.toString(2).padStart(8, '0')).join(' '),
                      ),
                    ),
                  ),
              ),
            )
          : null,
      ];
    if (chosen.kind === 'libero') {
      const text = (chosen.value < 0n ? -chosen.value : chosen.value).toString(2);
      const wide = text.padStart(Math.ceil(text.length / 8) * 8, '0');
      return [
        head,
        this.facts([
          [it`Tipo`, 'int'],
          [it`Valore`, seen],
          [
            it`Esadecimale`,
            (chosen.value < 0n ? '−' : '') +
              '0x' +
              (chosen.value < 0n ? -chosen.value : chosen.value).toString(16).toUpperCase(),
          ],
          [it`Cifre binarie`, String(text.length)],
        ]),
        chosen.value < 0n
          ? el(
              'p',
              { class: 'lens-note' },
              it`Le cifre sono quelle del numero senza segno: il segno è conservato a parte.`,
            )
          : null,
        this.grid([['valore', wide]], wide.length),
        el('p', {}, ...powers(meaning(chosen))),
      ];
    }
    const bytes = chosen.size / 8;
    const order = Array.from({ length: bytes }, (_, k) =>
      ((chosen.bits >> BigInt(8 * k)) & 255n).toString(16).padStart(2, '0').toUpperCase(),
    ).join(' ');
    return [
      head,
      this.facts([
        [it`Tipo`, `${chosen.type}, ${bytes === 1 ? it`un byte` : bytes + it` byte`}`],
        ...(item.register === undefined || item.point ? [[it`Valore`, seen]] : this.readings(item.register)),
        [it`Esadecimale`, hex(chosen.bits, chosen.size)],
        ...(bytes > 1 && (this.language === 'cpp' || this.machine) ? [[it`Byte in memoria`, order]] : []),
      ]),
      this.grid(groups(chosen), chosen.size),
      chosen.kind === 'reale'
        ? el(
            'ul',
            { class: 'bit-key' },
            ...['segno', 'esponente', 'mantissa'].map(key => el('li', { class: 'bits-' + key }, word(key))),
          )
        : null,
      el(
        'p',
        {},
        ...powers(
          item.register === undefined || item.point ? meaning(chosen, seen) : this.registerText(chosen, name),
        ),
      ),
      item.point ? el('p', { class: 'lens-note' }, this.registerText({ value: 0n }, name)) : null,
      bytes > 1 && (this.language === 'cpp' || this.machine)
        ? el(
            'p',
            { class: 'lens-note' },
            it`In memoria i byte cominciano dal meno significativo: è l’ordine detto little endian.`,
          )
        : null,
    ];
  }
  facts(rows) {
    return el(
      'dl',
      { class: 'bit-facts' },
      ...rows.flatMap(([name, value]) => [el('dt', {}, name), el('dd', {}, value)]),
    );
  }
  readings(value) {
    const bytes = Array.from({ length: 8 }, (_, k) => Number((value >> BigInt(8 * k)) & 255n));
    const text = bytes.slice(0, Math.max(...bytes.map((byte, k) => (byte ? k + 1 : 0))));
    const shown =
      text.length && text.every(byte => byte >= 32 && byte < 127)
        ? text.map(byte => String.fromCharCode(byte)).join('')
        : '';
    return [
      [it`Con segno`, BigInt.asIntN(64, value).toLocaleString(LOCALE).replace('-', '−')],
      [it`Senza segno`, value.toLocaleString(LOCALE)],
      ...(shown ? [[it`Come testo`, quoted(shown)]] : []),
    ];
  }
  registerText(value, name) {
    const { signs, parts } = this.processor;
    return value.value < 0n
      ? it`Il primo bit è 1: letto con segno il numero è negativo, letto senza segno è molto grande. I bit sono gli stessi: la scelta spetta alle istruzioni, per esempio ${signs}.`
      : parts(name);
  }
  // The bits, a byte at a time, with the hexadecimal digits below.
  grid(parts, size) {
    const bits = parts.flatMap(([name, text]) => [...text].map(bit => [name, bit]));
    const bytes = [];
    for (let k = 0; k < size; k += 8) bytes.push(bits.slice(k, k + 8));
    return el(
      'div',
      { class: 'bit-grid', 'aria-hidden': 'true' },
      ...bytes.map(byte =>
        el(
          'span',
          { class: 'bit-byte' },
          el(
            'span',
            {},
            ...byte.map(([name, bit]) => el('i', { class: `bits-${name}${bit === '1' ? ' one' : ''}` }, bit)),
          ),
          el(
            'small',
            {},
            parseInt(byte.map(([, bit]) => bit).join(''), 2)
              .toString(16)
              .toUpperCase()
              .padStart(2, '0'),
          ),
        ),
      ),
    );
  }

  // ---- The levels of the memory
  memory() {
    const { language, machine, known } = this;
    const done = this.accesses();
    const { memory, step } = done;
    const name = block => (known ? both('da 0x', 'from 0x') + (block * 64n).toString(16) : areaOf(block));
    const share = n => `${Math.round((100 * n) / memory.total)}%`;
    this.drawings.cache.show({ memory, step, name, code: Boolean(machine) });
    const rows = step.slice(0, 10);
    const text = [
      this.title(it`I livelli della memoria`),
      rows.length
        ? el(
            'table',
            { class: 'data under accesses' },
            el(
              'tbody',
              {},
              ...rows.map(({ what, write, level, cycles }) =>
                el(
                  'tr',
                  {},
                  el('th', { scope: 'row' }, el('span', {}, write ? it`scrive ` : it`legge `), cut(what, 40)),
                  el('td', {}, level === 3 ? it`arriva dalla RAM` : it`trovato in ` + LEVELS[level].name),
                  el('td', { class: 'value' }, count(cycles, it`un ciclo`, it`cicli`)),
                ),
              ),
            ),
          )
        : el(
            'p',
            {},
            done.at === done.first
              ? it`Qui si vede dove vengono trovati i dati che il programma legge e scrive. Premi Passo o Al rallentatore.`
              : it`Questo passaggio non legge e non scrive variabili del programma.`,
          ),
      step.length > rows.length
        ? el('p', { class: 'lens-note' }, it`Altri ${step.length - rows.length} accessi non sono elencati.`)
        : null,
    ];
    if (memory.total) {
      text.push(
        el(
          'p',
          {},
          it`${done.first ? it`Dal passaggio ${done.first.toLocaleString(LOCALE)}, ` : it`Fin qui `}${count(memory.total, it`un accesso`, it`accessi`)} e ${count(memory.cycles, it`un ciclo`, it`cicli`)} di attesa, in media ${(memory.cycles / memory.total).toLocaleString(LOCALE, { maximumFractionDigits: 1 })} per accesso. Senza cache sarebbero ${LEVELS[3].cycles} ogni volta.`,
        ),
        el(
          'table',
          { class: 'data under counts found' },
          el(
            'tbody',
            {},
            ...LEVELS.map(({ name }, k) =>
              el(
                'tr',
                {},
                el('th', { scope: 'row' }, name),
                el(
                  'td',
                  { class: 'times' },
                  el('span', {}, share(memory.found[k])),
                  this.meter(memory.found[k] / memory.total, k < 3 ? 'hit' : ''),
                ),
                el('td', { class: 'value' }, memory.found[k].toLocaleString(LOCALE)),
              ),
            ),
          ),
        ),
        memory.returned
          ? el(
              'p',
              {},
              memory.returned === 1
                ? it`Un blocco modificato è tornato nella RAM uscendo dalla cache.`
                : it`${memory.returned.toLocaleString(LOCALE)} blocchi modificati sono tornati nella RAM uscendo dalla cache.`,
            )
          : null,
      );
    }
    text.push(
      el(
        'p',
        { class: 'lens-note' },
        it`Il funzionamento è quello di un processore reale, con cache in miniatura perché anche un programma breve le riempia: ${LEVELS.slice(
          0,
          3,
        )
          .map(({ name, rows }) => it`${rows} blocchi in ${name}`)
          .join(
            ', ',
          )}. In un processore attuale L1 ne contiene centinaia, L2 decine di migliaia, L3 centinaia di migliaia.${known ? '' : { python: it` Python non mostra gli indirizzi: qui gli oggetti stanno uno dopo l’altro nell’ordine in cui nascono, con le dimensioni che hanno in CPython, dove ogni numero è un oggetto a parte.`, java: it` Java non mostra gli indirizzi: qui gli oggetti stanno uno dopo l’altro nell’ordine in cui nascono, con le dimensioni che hanno in HotSpot.`, r: it` R non mostra gli indirizzi: qui i vettori stanno uno dopo l’altro nell’ordine in cui nascono, con le dimensioni che hanno in memoria.` }[language]}`,
      ),
      this.link('livelli'),
    );
    return [this.drawings.cache.node, el('div', { class: 'lens-text' }, ...text.filter(Boolean))];
  }

  // ---- The operating system and the exceptions
  system() {
    const { called } = this;
    const { events, counts, host } = called;
    const source = this.machine
      ? this.processor.bare(
          (this.machine.status === 'errore' ? this.machine.instruction : this.machine.last?.instruction)
            ?.source ?? '',
        )
      : this.statement
        ? this.view.recording.source(this.statement)
        : '';
    this.drawings.sistema.show({ ...called, source });
    const title = events.some(({ type }) => type === 'errore')
      ? it`Un’eccezione del linguaggio`
      : events.some(({ type }) => type === 'eccezione')
        ? it`Un’eccezione del processore`
        : events.some(({ type }) => type === 'chiamata')
          ? events.filter(({ type }) => type === 'chiamata').length > 1
            ? it`Più chiamate di sistema`
            : it`Una chiamata di sistema`
          : it`Il sistema operativo`;
    const listed = [...counts].map(([name, n]) => `${name} ${n.toLocaleString(LOCALE)}`);
    const total = [...counts.values()].reduce((sum, n) => sum + n, 0);
    return [
      this.drawings.sistema.node,
      el(
        'div',
        { class: 'lens-text' },
        this.title(title),
        ...events.flatMap(({ line, before, said, type, name, message }) => [
          line
            ? el('p', { class: 'call-line' }, el('code', {}, line))
            : type === 'errore'
              ? el(
                  'p',
                  { class: 'call-line' },
                  el('code', {}, [name, cut(message, 80)].filter(Boolean).join(': ')),
                )
              : null,
          el('p', {}, before ? before + ' ' : '', said),
        ]),
        total
          ? el(
              'p',
              { class: 'lens-note' },
              it`Chiamate di sistema fin qui: ${listed.join(', ')}. Le righe sono scritte come le elenca strace su Linux, con un processore ${this.processor?.architecture ?? 'x86-64'}; nel laboratorio il ruolo del kernel è svolto dal browser.`,
            )
          : null,
        this.link('sistema'),
      ),
    ];
  }
  link(lesson) {
    return this.lesson
      ? button(it`Leggi la lezione`, () => this.lesson(LESSONS[lesson] + '.md'), { class: 'quiet' })
      : null;
  }
  meter(share, name) {
    const bar = el('span', { class: 'meter-bar' + (name ? ' ' + name : '') });
    bar.style.width = (share ? Math.max(2, 100 * share) : 0) + '%';
    return el('span', { class: 'meter', 'aria-hidden': 'true' }, bar);
  }

  // ---- The work done so far
  work() {
    const work = this.machine
      ? this.#work.read(this.machine)
      : this.#work.read(this.view.recording, this.view.n);
    const steps = work.at - work.first;
    const lines = [...work.lines].sort((a, b) => b[1] - a[1]);
    const most = lines[0]?.[1] ?? 1;
    const unit = this.machine ? it`istruzioni` : it`passaggi`;
    if (!steps)
      return el(
        'p',
        { class: 'lens-note' },
        it`Qui si contano le righe eseguite, i calcoli, le letture e le scritture. Il conto parte dal primo passaggio.`,
      );
    const source = key => {
      const at = key.lastIndexOf(':');
      const line = Number(key.slice(at + 1));
      if (this.machine)
        return this.processor.bare(
          this.machine.program.instructions.find(item => item.line === line)?.source ?? '',
        );
      return (this.view.recording.sources.get(key.slice(0, at)) ?? '').split('\n')[line - 1]?.trim() ?? '';
    };
    const kinds = [...work.kinds].sort((a, b) => b[1] - a[1]);
    return [
      this.title(it`Il lavoro fatto fin qui`),
      el(
        'p',
        {},
        it`${work.first ? it`Dal passaggio ${work.first.toLocaleString(LOCALE)}, ` : ''}${count(steps, this.machine ? it`un’istruzione` : it`un passaggio`, unit)} su ${count(lines.length, it`una riga`, it`righe diverse`)}${work.calls ? it`, ${count(work.calls, it`una chiamata`, it`chiamate`)} di funzione` : ''}${work.deepest > 1 ? it`, fino a ${work.deepest} riquadri nello stack` : ''}.`,
      ),
      kinds.length
        ? el(
            'dl',
            { class: 'bit-facts work-kinds' },
            ...kinds.flatMap(([name, n]) => [
              el('dt', {}, word(name)),
              el('dd', {}, n.toLocaleString(LOCALE)),
            ]),
          )
        : null,
      el(
        'table',
        { class: 'data under counts' },
        el('caption', {}, it`Righe eseguite più volte`),
        el(
          'tbody',
          {},
          ...lines
            .slice(0, 6)
            .map(([key, n]) =>
              el(
                'tr',
                {},
                el('th', { scope: 'row' }, both('riga ', 'line ') + key.slice(key.lastIndexOf(':') + 1)),
                el(
                  'td',
                  { class: 'times' },
                  el('span', {}, count(n, it`una volta`, it`volte`)),
                  this.meter(n / most),
                ),
                el('td', { class: 'value' }, cut(source(key), 44)),
              ),
            ),
        ),
      ),
      el(
        'p',
        { class: 'lens-note' },
        it`Il tempo di un programma dipende soprattutto dalle righe ripetute più volte: è lì che conviene cercare un modo più breve.`,
      ),
    ];
  }
}
