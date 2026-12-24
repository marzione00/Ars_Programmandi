// What can be watched while any program runs, from the reason of each phase down to the whole computer. Each
// view is made from the recorded step, never from a prepared example. The choice is in menu.mjs, the views in
// views/, the parts of the computer in computer/views.mjs.
import { button, el } from '../../common/dom.mjs';
import { it } from '../../common/i18n.mjs';
import { place } from '../asm/values.mjs';
import { ComputerViews } from '../computer/views.mjs';
import { hex } from './bits.mjs';
import { CacheDrawing } from './cache.mjs';
import { MachineCalls, ProgramCalls } from './calls.mjs';
import { linesOf } from './code.mjs';
import { MemoryWork } from './levels.mjs';
import { Menu, NAMES } from './menu.mjs';
import { SystemDrawing } from './system.mjs';
import { bitsView } from './views/bits.mjs';
import { instructionsView } from './views/instructions.mjs';
import { memoryView } from './views/memory.mjs';
import { systemView } from './views/system.mjs';
import { whyView } from './views/why.mjs';
import { workView } from './views/work.mjs';
import { LESSONS } from './why.mjs';
import { MachineWork, ProgramWork } from './work.mjs';

// The views drawn here, by the name of their button; the others are those of the computer.
const VIEWS = {
  perche: whyView,
  istruzioni: instructionsView,
  bit: bitsView,
  cache: memoryView,
  sistema: systemView,
  lavoro: workView,
};

export class Lens {
  /** The view that is open: the name of its button, or '' for the drawing of the program alone. */
  open = '';
  /** What the panel shows after a step: see show(). */
  view = null;
  /** The scene that is playing, or -1 when the step is complete. */
  index = -1;
  /** The value chosen in the view of the bits, or '' to follow the program. */
  value = '';
  /** The instructions of the program, or {error}, once they have been translated; askedFor: from which sources. */
  translated = null;
  askedFor = null;
  /** The levels of the memory, step after step. */
  levels = new MemoryWork();

  /**
   * @param {object} about
   * @param {string} about.language the id of the language
   * @param {object} [about.processor] the simulated one, for a program in assembly
   * @param {(recording) => Promise} about.translate gives the instructions of the program
   * @param {(file: string) => void} about.lesson opens a lesson of the path on how a computer works
   * @param {number} [about.below] the level of the title above the views, which the bench of R has and the
   *   laboratories do not
   */
  constructor({ language, processor, translate, lesson, below = 1 }) {
    Object.assign(this, { language, processor, translate, lesson, below });
    this.effort = processor ? new MachineWork(processor) : new ProgramWork();
    this.calls = processor ? new MachineCalls(processor) : new ProgramCalls(language);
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
    this.called = this.machine ? this.calls.at(this.machine) : this.calls.at(view.recording, view.n, view);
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
      ...[VIEWS[this.open] ? VIEWS[this.open](this) : this.computer[this.open]()].flat(2).filter(Boolean),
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
      ? this.levels.machine(machine, address => place(program, address)?.name ?? hex(address))
      : this.levels.program(view.recording, view.tale, language, view.n);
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
    const code = this.translated;
    const { statement } = this;
    if (!statement || !code || code.error || this.askedFor !== this.view.recording.sources) return '';
    return (typeof code.of === 'function' ? code.of(statement) : linesOf(code, statement, true))
      .flatMap(({ rows }) => rows)
      .map(([, , op]) => op)
      .join(', ');
  }
  /** A button for the lesson that explains a view. */
  link(lesson) {
    return this.lesson
      ? button(it`Leggi la lezione`, () => this.lesson(LESSONS[lesson] + '.md'), { class: 'quiet' })
      : null;
  }
  /** A bar long as a share of the whole. */
  meter(share, name) {
    const bar = el('span', { class: 'meter-bar' + (name ? ' ' + name : '') });
    bar.style.width = (share ? Math.max(2, 100 * share) : 0) + '%';
    return el('span', { class: 'meter', 'aria-hidden': 'true' }, bar);
  }
}
