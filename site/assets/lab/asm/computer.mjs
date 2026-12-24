// What the simulated processors have in common: registers, memory, one instruction at a time forwards and
// backwards, the screen and the few Linux services a first program needs. Nothing here touches the page or
// the network. A processor adds its instructions with execute(), its flags with flags(), and says in arch:
//   registers: how many; sp: the stack pointer; result: the register of the value of a function;
//   overrun: how its programs go wrong; services: {number: name}, call: [number, arguments…, answer], the
//   registers of a request, said: the instruction that makes it, names and offered for the messages: see system.mjs.
import { it, SHUT } from '../../i18n.mjs';
import { TEXT, DATA } from './text.mjs';
import { serve } from './system.mjs';
import { FUNCTIONS, functionAt, streamAt, toDouble, fromDouble } from './library.mjs';

const PAGE = 4096;
export const M64 = 0xffffffffffffffffn;
export const STACK_TOP = 0x7ffffffff000n;
export const EXIT = 0x7ffff7a00000n;
export const HEAP = 0x10000000n;
const STACK_SIZE = 1 << 20;
const MOST_HEAP = 1 << 26;
const HISTORY = 20000;
const MOST_READS = 64;
export const MASK = { 1: 0xffn, 2: 0xffffn, 4: 0xffffffffn, 8: M64 };
export const SIGN = { 1: 0x80n, 2: 0x8000n, 4: 0x80000000n, 8: 0x8000000000000000n };
export const hex = value => '0x' + BigInt.asUintN(64, BigInt(value)).toString(16);
export const signed = (value, size) => BigInt.asIntN(size * 8, value);

export class Fault extends Error {
  constructor(kind, message) {
    super(message);
    this.kind = kind;
  }
}

export class Computer {
  // options.input: bytes already typed; options.output(fd, bytes); options.registers: initial values by name;
  // options.call: label of a function to call instead of starting the program.
  constructor(program, options, arch) {
    this.program = program;
    this.options = options;
    this.arch = arch;
    this.regs = new BigUint64Array(arch.registers);
    // The registers with the point: the lower half is among the others, here are the upper half and what each holds,
    // a number of 4 bytes, one of 8, or more than one.
    this.high = new BigUint64Array(arch.registers - arch.floats);
    this.wide = new Uint8Array(this.high.length).fill(8);
    this.data = new Uint8Array(Math.max(PAGE, Math.ceil((program.data.length + 1) / PAGE) * PAGE));
    this.data.set(program.data);
    this.stack = new Uint8Array(STACK_SIZE);
    this.dataView = new DataView(this.data.buffer);
    this.codeView = new DataView(program.image.buffer);
    this.stackView = new DataView(this.stack.buffer);
    this.heapBuffer = new ArrayBuffer(0, { maxByteLength: MOST_HEAP });
    this.heapView = new DataView(this.heapBuffer);
    this.heapSize = 0;
    this.blocks = new Map();
    this.seed = undefined;
    this.files = new Map(options.files);
    this.open = new Map();
    this.tape = new Map();
    this.changes = null;
    this.input = options.input ?? new Uint8Array(0);
    this.inputAt = 0;
    this.inputClosed = Boolean(options.inputClosed);
    this.status = 'pronto';
    this.exitCode = null;
    this.fault = null;
    this.steps = 0;
    this.notices = [];
    this.history = [];
    this.writes = this.reads = null;
    this.service = null;
    this.outside = null;
    this.printed = [];
    this.last = null;
    this.executed = null;
    const name = options.call;
    const entry = name ? program.symbols.get(name) : program.entry;
    if (entry === undefined) throw new Fault('entry', it`Manca l’etichetta «` + name + SHUT + '.');
    this.pc = this.past(entry);
    this.regs[arch.sp] = STACK_TOP - 64n;
  }
  // Someone has called the program, or one of its functions, and waits for it.
  get called() {
    return (
      Boolean(this.options.call) ||
      (this.program.symbols.get('main') === this.program.entry && !this.program.symbols.has('_start'))
    );
  }
  // What Linux leaves on the stack of a new program: how many arguments, and the first one, its name.
  start() {
    const path = STACK_TOP - 24n;
    const top = this.regs[this.arch.sp];
    new TextEncoder()
      .encode(`${it`./programma`}\0`)
      .forEach((byte, i) => this.stackView.setUint8(Number(path + BigInt(i) - STACK_TOP) + STACK_SIZE, byte));
    this.store(top, 8, 1n);
    this.store(top + 8n, 8, path);
  }

  // The arguments of main: how many words the command had, and where they are.
  given() {
    const path = STACK_TOP - 24n;
    const list = STACK_TOP - 48n;
    new TextEncoder()
      .encode(`${it`./programma`}\0`)
      .forEach((byte, i) => this.stackView.setUint8(Number(path + BigInt(i) - STACK_TOP) + STACK_SIZE, byte));
    this.stackView.setBigUint64(Number(list - STACK_TOP) + STACK_SIZE, path, true);
    return [1n, list];
  }

  // Memory
  locate(address, size, writing) {
    const offset = address - DATA;
    if (offset >= 0n && offset + BigInt(size) <= BigInt(this.data.length)) {
      const at = Number(offset);
      if (writing && this.program.readonly?.some(([from, to]) => at < to && at + size > from))
        throw new Fault(
          'segfault',
          it`L’indirizzo ${hex(address)} si trova nella sezione .rodata, che si può soltanto leggere. I dati da modificare vanno in .data o in .bss.`,
        );
      return [this.dataView, at];
    }
    const below = address - (STACK_TOP - BigInt(STACK_SIZE));
    if (below >= 0n && below + BigInt(size) <= BigInt(STACK_SIZE)) return [this.stackView, Number(below)];
    const beyond = address - HEAP;
    if (beyond >= 0n && beyond + BigInt(size) <= BigInt(this.heapSize))
      return [this.heapView, Number(beyond)];
    const action = writing ? it`scrivere` : it`leggere`;
    if (address < BigInt(PAGE))
      throw new Fault(
        'segfault',
        it`Il programma ha tentato di ${action} all’indirizzo ${hex(address)}. Un indirizzo così piccolo indica quasi sempre un registro usato come puntatore senza averci messo un indirizzo.`,
      );
    // The section .text can be read, instructions included.
    const code = address - TEXT;
    if (code >= 0n && code + BigInt(size) <= BigInt(this.codeView.byteLength)) {
      if (!writing) return [this.codeView, Number(code)];
      throw new Fault(
        'segfault',
        it`L’indirizzo ${hex(address)} appartiene alla sezione .text, che contiene le istruzioni e si può soltanto leggere. I dati da modificare vanno in .data o in .bss.`,
      );
    }
    if (below < 0n && below >= -BigInt(PAGE * 16))
      throw new Fault(
        'segfault',
        it`Lo stack è esaurito (${hex(address)}). La causa più comune è una ricorsione che non si ferma.`,
      );
    if (address >= STACK_TOP)
      throw new Fault(
        'segfault',
        it`Il programma ha tentato di ${action} oltre l’inizio dello stack (${hex(address)}): ${this.arch.overrun}.`,
      );
    throw new Fault(
      'segfault',
      it`Il programma ha tentato di ${action} all’indirizzo ${hex(address)}, che non appartiene né ai dati né allo stack.`,
    );
  }
  load(address, size) {
    // The table of the library holds the addresses of the functions and of the streams.
    if (size === 8 && (functionAt(address) || streamAt(address) !== null)) return address;
    const [view, at] = this.locate(address, size, false);
    const value =
      size === 8
        ? view.getBigUint64(at, true)
        : BigInt(
            size === 4 ? view.getUint32(at, true) : size === 2 ? view.getUint16(at, true) : view.getUint8(at),
          );
    if (this.reads && this.reads.length < MOST_READS) this.reads.push({ address, size, value });
    return value;
  }
  store(address, size, value) {
    const [view, at] = this.locate(address, size, true);
    if (this.writes)
      this.writes.push([view, at, new Uint8Array(view.buffer).slice(at, at + size), address, value]);
    if (size === 8) view.setBigUint64(at, value, true);
    else if (size === 4) view.setUint32(at, Number(value), true);
    else if (size === 2) view.setUint16(at, Number(value), true);
    else view.setUint8(at, Number(value));
  }

  // Where the program has arrived there are data written among the instructions.
  amongData() {
    return this.program.items.some(
      ({ address, size, name }) => !name && this.pc >= address && this.pc < address + BigInt(size),
    )
      ? it`L’esecuzione è arrivata a ${hex(this.pc)}, dove ci sono dati scritti fra le istruzioni: un processore cercherebbe di eseguirli. I dati vanno dopo l’istruzione che termina il programma o la funzione.`
      : null;
  }

  // Execution
  at(address) {
    return this.program.at.get(address) ?? null;
  }
  // The space that an alignment leaves among the instructions is crossed without doing anything.
  past(address) {
    return this.program.skips?.get(address) ?? address;
  }
  jump(address) {
    this.pc = address;
  }
  // One instruction. Returns the state of the machine: pronto, ingresso (waits for input), finito, errore.
  step(record = false) {
    if (this.status !== 'pronto' && this.status !== 'ingresso') return this.status;
    const i = this.instruction;
    const before = record
      ? {
          regs: this.regs.slice(),
          high: this.high,
          wide: this.wide,
          flags: this.flags(),
          pc: this.pc,
          inputAt: this.inputAt,
          notices: this.notices.length,
          steps: this.steps,
        }
      : null;
    this.writes = record ? [] : null;
    this.reads = record ? [] : null;
    this.changes = record ? [] : null;
    this.service = null;
    this.outside = null;
    this.status = 'pronto';
    try {
      if (this.pc === EXIT) {
        this.finish(Number(this.regs[this.arch.result] & 0xffn));
        return this.status;
      }
      if (!i) {
        throw new Fault('segfault', this.lost());
      }
      this.pc = i.next;
      this.execute(i);
      if (this.status === 'ingresso') {
        this.pc = i.address;
        if (before) this.restoreWrites();
        return this.status;
      }
      this.pc = this.past(this.pc);
      this.steps++;
      this.executed = i;
      if (this.pc === EXIT && this.status === 'pronto')
        this.finish(Number(this.regs[this.arch.result] & 0xffn));
      this.instruction = this.status === 'pronto' ? this.at(this.pc) : i;
      if (before) {
        Object.assign(before, {
          writes: this.writes,
          reads: this.reads,
          changes: this.changes,
          outside: this.outside,
          service: this.service,
          instruction: i,
          next: this.pc,
          straight: this.pc === this.past(i.next),
        });
        this.history.push(before);
        if (this.history.length > 2 * HISTORY) this.history.splice(0, HISTORY);
        this.last = before;
      }
    } catch (e) {
      if (!(e instanceof Fault)) throw e;
      this.status = 'errore';
      this.fault = { kind: e.kind, message: e.message, line: (i ?? this.executed)?.line ?? 0 };
      if (i) this.pc = i.address;
    } finally {
      this.writes = this.reads = this.changes = null;
    }
    return this.status;
  }
  restoreWrites() {
    for (const [view, at, old] of this.writes.reverse()) new Uint8Array(view.buffer).set(old, at);
  }
  // Steps back over the last recorded instruction. Text already written stays on the screen.
  back() {
    const before = this.history.pop();
    if (!before) return false;
    this.writes = before.writes;
    this.restoreWrites();
    this.writes = null;
    for (const change of before.changes.reverse()) this.revert(change);
    this.regs.set(before.regs);
    this.high = before.high;
    this.wide = before.wide;
    Object.assign(this, before.flags);
    this.pc = before.pc;
    this.inputAt = before.inputAt;
    this.steps = before.steps;
    while (this.printed.at(-1)?.step >= this.steps) this.printed.pop();
    this.notices.length = before.notices;
    this.status = 'pronto';
    this.fault = null;
    this.exitCode = null;
    this.instruction = this.at(this.pc);
    this.last = this.history.at(-1) ?? null;
    return true;
  }
  // What is on the screen, typed text included. now: with what the last instruction has added.
  show(bytes) {
    if (bytes.length) this.printed.push({ step: this.steps, bytes });
  }
  screen(now = true) {
    const decoder = new TextDecoder();
    let text = '';
    for (const { step, bytes } of this.printed.slice(-200))
      if (now || step < this.steps - 1) text += decoder.decode(bytes, { stream: true });
    return text;
  }
  finish(code) {
    this.status = 'finito';
    this.exitCode = code;
  }

  // ---- What the services and the functions of the library need
  notice(text) {
    if (
      this.notices.length < 50 &&
      !this.notices.some(item => item.line === this.instruction?.line && item.text === text)
    )
      this.notices.push({ line: this.instruction?.line ?? 0, text });
  }
  reaches(address, size) {
    try {
      if (size) this.locate(address, size, false);
      return true;
    } catch {
      return false;
    }
  }
  bytes(address, size) {
    if (!size) return new Uint8Array(0);
    const [view, at] = this.locate(address, size, false);
    return new Uint8Array(view.buffer).slice(at, at + size);
  }
  // A text of C, up to its byte zero; null when the address is not of the program.
  text(address) {
    const out = [];
    try {
      for (let at = address; out.length < 1 << 20; at++) {
        const [view, k] = this.locate(at, 1, false);
        const byte = view.getUint8(k);
        if (!byte) return new TextDecoder().decode(Uint8Array.from(out));
        out.push(byte);
      }
    } catch {
      return null;
    }
    return null;
  }
  print(file, bytes) {
    this.show(bytes);
    this.options.output?.(file, bytes);
  }
  // The heap grows and shrinks at its end.
  resize(size) {
    if (size < 0 || size > MOST_HEAP) return false;
    this.undo({ heap: this.heapSize });
    if (size > this.heapBuffer.byteLength)
      this.heapBuffer.resize(Math.min(MOST_HEAP, Math.ceil(size / PAGE) * PAGE));
    this.heapSize = size;
    return true;
  }
  // Time and chance are the same when an instruction is executed again after going back.
  once(make) {
    if (!this.tape.has(this.steps)) this.tape.set(this.steps, make());
    return this.tape.get(this.steps);
  }
  // How to go back over what is not a register or a cell of memory.
  undo(change) {
    this.changes?.push(change);
  }
  revert({ file, at, close, reopen, heap, block, ...rest }) {
    if ('seed' in rest) this.seed = rest.seed;
    if (rest.table) this.tables.delete(rest.table);
    if (block) {
      if (block[1]) this.blocks.set(...block);
      else this.blocks.delete(block[0]);
    }
    if (file) {
      if (file[1] === undefined) this.files.delete(file[0]);
      else this.files.set(...file);
    }
    if (at) at[0].at = at[1];
    if (close !== undefined) this.open.delete(close);
    if (reopen) this.open.set(...reopen);
    if (heap !== undefined) this.heapSize = heap;
  }
  serve(way = this.arch) {
    return serve(this, way);
  }

  // ---- A call to a function of the library of C. shift: how many places of the stack come before its arguments.
  // Returns whether it has ended; if not, the program waits for the keyboard.
  external(address, shift = 0) {
    const name = functionAt(address);
    const { result, floats, given, spare, sp } = this.arch;
    this.offset = shift;
    this.outside = {
      name,
      arguments: given.slice(0, 4).map((_, k) => this.argument(k)),
      answer: null,
      real: null,
      bytes: null,
      typed: null,
    };
    if ((this.regs[sp] + BigInt(shift * 8)) & 15n)
      this.notice(
        it`${name} viene chiamata con ${this.arch.stack} che non è un multiplo di 16: la convenzione lo richiede, e su un computer vero la funzione può interrompersi.`,
      );
    const answer = FUNCTIONS[name](
      this,
      k => this.argument(k),
      k => this.real(k, 0, () => k),
    );
    if (this.status === 'ingresso') return false;
    if (this.status === 'finito') return true;
    // A function can change the registers that belong to nobody.
    for (const r of spare) this.regs[r] = 0x5555555555555555n + BigInt(r);
    if (answer?.real !== undefined) {
      this.vector(0, fromDouble(answer.real), 8);
      this.outside.real = answer.real;
    } else {
      this.regs[result] = this.outside.answer = BigInt.asUintN(64, answer ?? 0n);
    }
    return true;
  }
  // Writes a register with the point. The copies in the history stay as they were.
  vector(k, low, size, high = 0n) {
    this.regs[this.arch.floats + k] = low;
    if (this.high[k] !== high) {
      this.high = this.high.slice();
      this.high[k] = high;
    }
    if (this.wide[k] !== size) {
      this.wide = this.wide.slice();
      this.wide[k] = size;
    }
  }
  argument(k) {
    const { given, sp } = this.arch;
    return k < given.length
      ? this.regs[given[k]]
      : this.load(this.regs[sp] + BigInt(8 * (k - given.length + this.offset)), 8);
  }
  // Argument number k with the point; beyond the registers it is on the stack, at the place that spare() gives.
  real(k, _, place) {
    const { floats, sp, given } = this.arch;
    return toDouble(
      k < 8
        ? this.regs[floats + k]
        : this.load(this.regs[sp] + BigInt(8 * (place() - given.length + this.offset)), 8),
    );
  }
  stream(address) {
    return streamAt(address) ?? 1;
  }
  reject(address) {
    throw new Fault(
      'segfault',
      it`${this.outside.name} ha cercato un testo all’indirizzo ${hex(address)}, che non appartiene al programma.`,
    );
  }
  abort(kind, message) {
    throw new Fault('abort', it`${message} La libreria interrompe il programma: ${kind}.`);
  }
}
