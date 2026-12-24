// Assembly: the simulator runs in the page, in short turns, so that the program can be stopped, wait for
// the keyboard and go forward or back one instruction at a time.
import { it } from '../../i18n.mjs';
import { DATA } from '../asm/text.mjs';
import { Fault, STACK_TOP } from '../asm/computer.mjs';

const encoder = new TextEncoder();
const TURN = 12;
const LIMIT = 1 << 20;
const pause = () =>
  new Promise(resolve => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      channel.port1.close();
      resolve();
    };
    channel.port2.postMessage(0);
  });

export class AssemblyEngine {
  // processor: the one to simulate, see x86/processor.mjs.
  constructor(processor) {
    this.processor = processor;
    this.version = processor.title;
    this.machine = null;
    this.breakpoints = new Set();
    this.reached = 0;
    this.#reset();
  }
  // Lines of the editor where the program must stop: on an empty line or a label, the next instruction counts.
  stops() {
    const lines = this.machine.program.instructions.map(item => item.line);
    return new Set([...this.breakpoints].map(line => Math.min(...lines.filter(item => item >= line))));
  }
  stopped() {
    return this.stops().has(this.machine.instruction?.line);
  }
  #stopping = false;
  #busy = false;
  #written = 0;
  #handlers = {};
  #decoders;
  #reset() {
    this.#stopping = false;
    this.#written = 0;
    this.#decoders = { 1: new TextDecoder(), 2: new TextDecoder() };
  }
  get started() {
    return true;
  }
  get running() {
    return this.#busy;
  }
  async start() {
    return this;
  }
  // Prepares the machine without executing anything. Returns the messages of the assembler, if any.
  load({ files, entry, input = '', closed = false, registers, call }, handlers = {}) {
    this.#reset();
    this.#handlers = handlers;
    this.machine = null;
    this.reached = 0;
    const decoder = new TextDecoder();
    const source = decoder.decode(files.find(([path]) => path === entry)?.[1] ?? new Uint8Array(0));
    const { assemble, Machine } = this.processor;
    // The other files of the project can be included by the assembler and opened by the program.
    const others = /^\s*[.%]include\b/im.test(source)
      ? Object.fromEntries(files.map(([path, bytes]) => [path, decoder.decode(bytes)]))
      : {};
    const program = assemble(source, others);
    this.given = new Map(files);
    if (program.errors.length)
      return {
        status: 'compile',
        problems: program.errors,
        messages: program.errors.map(({ line, message }) => `${entry}:${line}: ${message}`).join('\n'),
      };
    try {
      this.machine = new Machine(program, {
        input: encoder.encode(input),
        inputClosed: closed,
        registers,
        call,
        files: this.given,
        output: (fd, bytes) => this.#print(fd, bytes),
      });
    } catch (error) {
      if (error instanceof Fault)
        return {
          status: 'compile',
          problems: [{ line: 0, message: error.message }],
          messages: error.message,
        };
      throw error;
    }
    return { status: 'pronto' };
  }
  // An instruction that runs again after the program was taken back finds its text already on the page.
  #print(fd, bytes) {
    if (this.machine.steps < this.reached) return;
    this.#written += bytes.length;
    this.#handlers.output?.(fd === 2 ? 'err' : 'out', this.#decoders[fd].decode(bytes, { stream: true }));
    if (this.#written > LIMIT) this.#stopping = 'limit';
  }
  type(text) {
    const machine = this.machine;
    const line = encoder.encode(text);
    const joined = new Uint8Array(machine.input.length + line.length);
    joined.set(machine.input);
    joined.set(line, machine.input.length);
    machine.input = joined;
  }
  closeInput() {
    if (this.machine) this.machine.inputClosed = true;
  }
  step() {
    const status = this.machine.step(true);
    this.reached = Math.max(this.reached, this.machine.steps);
    return status;
  }
  back() {
    return this.machine.back();
  }
  // Brings the program to its instruction number n, among those already executed.
  seek(n) {
    const { machine } = this;
    while (machine.steps > n && machine.back()) {
      /* one instruction less */
    }
    while (machine.steps < n && machine.status === 'pronto') this.step();
    return machine.status;
  }
  // Goes on to the end, to a breakpoint or to a request for input. record keeps the steps, to go back.
  // Without stops the breakpoints of the editor do not count, as when an exercise is checked. fresh: the
  // program has not started yet, so that a breakpoint on its first instruction counts too.
  async resume({ record = false, until = null, stops = false, fresh = false } = {}) {
    const { machine } = this;
    const lines = stops ? this.stops() : new Set();
    this.#busy = true;
    this.#stopping = false;
    try {
      for (let first = !fresh; ;) {
        const end = performance.now() + TURN;
        do {
          const line = machine.instruction?.line;
          if (!first && (lines.has(line) || until?.(machine))) return 'pausa';
          first = false;
          const status = machine.step(record);
          if (status !== 'pronto') return status;
          if (this.#stopping) return this.#stopping === 'limit' ? 'limite' : 'fermato';
        } while (machine.steps & 255 || performance.now() < end);
        this.#handlers.progress?.({ label: 'steps', loaded: machine.steps, total: 0 });
        await pause();
        if (this.#stopping) return this.#stopping === 'limit' ? 'limite' : 'fermato';
      }
    } finally {
      this.#busy = false;
      this.reached = Math.max(this.reached, machine.steps);
    }
  }
  stop() {
    if (this.#busy) this.#stopping = this.#stopping || true;
    else this.machine = null;
  }
  // The same request and answer as the other engines, for exercises and examples.
  async run(request, handlers = {}) {
    const loaded = this.load(request, handlers);
    if (loaded.status === 'compile') return loaded;
    return this.result(await this.resume());
  }
  result(state) {
    const { machine } = this;
    const STATUS = {
      finito: 'ok',
      errore: 'error',
      ingresso: 'input',
      fermato: 'stopped',
      limite: 'limit',
      pausa: 'pause',
      pronto: 'pause',
    };
    return {
      status: STATUS[state],
      exit: machine.exitCode ?? (state === 'errore' ? 139 : 0),
      steps: machine.steps,
      notices: machine.notices,
      error:
        state === 'errore'
          ? machine.fault.message
          : state === 'limite'
            ? it`Il programma ha scritto più di un milione di caratteri ed è stato fermato.`
            : '',
      line: state === 'errore' ? machine.fault.line : (machine.instruction?.line ?? 0),
      registers: Object.fromEntries(this.processor.names.map((name, i) => [name, machine.regs[i]])),
      read: (label, length) => {
        const at = machine.program.symbols.get(label);
        return at === undefined ? null : machine.data.slice(Number(at - DATA), Number(at - DATA) + length);
      },
      stackBalanced: machine.regs[this.processor.sp] === STACK_TOP - 64n,
      changed: [...machine.files].filter(([path, bytes]) => this.given.get(path) !== bytes),
      removed: [...this.given.keys()].filter(path => !machine.files.has(path)),
    };
  }
}
