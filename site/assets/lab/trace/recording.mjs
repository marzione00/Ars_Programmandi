// The execution of a program recorded by its engine, one step after another, and the commands that move
// along it: the same ones the simulator of the processor offers, so that the page treats them alike.
import { it } from '../../common/i18n.mjs';
import { Stopped } from '../engines/worker-engine.mjs';

const text = (value, length = 400) => (typeof value === 'string' ? value.slice(0, length) : '');
const whole = value => (Number.isInteger(value) ? value : 0);
const array = value => (Array.isArray(value) ? value : []);
// A value in a box: its text and, when the box points to an object, the number of the object.
// more: type: how a number stands in memory, as i64 or f32, when it is not the usual way; exact: all its digits.
// For the languages with addresses: at: its place in memory; to: the variable it refers to; part: the
// element of the object; alias: another name of something; own: the object is inside, without a pointer; head:
// the first row of a variable with fields.
const box = ([label, shown, reference, more]) => ({
  label: text(label, 80),
  text: text(shown),
  ref: whole(reference),
  ...(more ? details(more) : {}),
});
const details = ({ at, to, part, alias, own, head, type, exact }) => ({
  at: whole(at),
  ...(type ? { type: text(type, 8) } : {}),
  ...(exact ? { exact: text(exact, 40) } : {}),
  ...(Array.isArray(to) ? { to: [whole(to[0]), text(to[1], 80)] } : {}),
  ...(Number.isInteger(part) ? { part } : {}),
  alias: Boolean(alias),
  own: Boolean(own),
  head: Boolean(head),
});
// END: a recording that starts only when the program ends. KEPT: steps already seen that stay within reach,
// half of a full recording at most: the next one must go further.
const END = 1e15;
const KEPT = 1000;

/**
 * A name, an element or a field, as the drawing shows it.
 * @typedef {object} Box
 * @property {string} label
 * @property {string} text
 * @property {number} ref the object it points to, or 0
 *
 * The program between a step and the next one.
 * @typedef {object} State
 * @property {Array<{id: number, name: string, kind: string, vars: Box[], rest: number}>} stack the calls in progress, the
 *   last one at the end; rest: the variables that are not shown
 * @property {Map<number, {id: number, form: string, title: string, size: number, items: Box[], where: string}>} heap
 * @property {number} out how many characters have been written
 *
 * What brings from a state to the next one.
 * @typedef {object} Step
 * @property {string} event riga (a statement), giro (another round of a loop), entra (into a function), torna (with its
 *   value), cede (a generator, for a while), esce (thrown out by an error), passa (another thread goes on)
 * @property {number} at its statement, in `statements`
 * @property {Array<Box & {kind: string}>} values the values computed on the way
 */

/**
 * The steps of a program, from `first` to `last`. What the worker sends comes from the program of the user: it is checked
 * here, once.
 */
export class Recording {
  constructor(data, sources, output = '') {
    this.sources = sources;
    this.output = output;
    this.first = whole(data.first);
    this.statements = array(data.statements).map(
      ([path, line, column, endLine, endColumn, kind, detail, changes]) => ({
        path: text(path),
        line: whole(line),
        column: whole(column),
        endLine: whole(endLine),
        endColumn: whole(endColumn),
        kind: text(kind),
        names: array(detail?.[0]).map(name => text(name, 80)),
        more: text(detail?.[1]),
        changes: array(changes),
      }),
    );
    this.nodes = array(data.nodes).map(([statement, line, column, endLine, endColumn, kind, detail]) => ({
      statement: whole(statement),
      line: whole(line),
      column: whole(column),
      endLine: whole(endLine),
      endColumn: whole(endColumn),
      kind: text(kind),
      detail: array(detail),
    }));
    const frames = array(data.frames).map(([name, kind, vars, rest]) => ({
      name: text(name, 120),
      kind: text(kind),
      vars: array(vars).map(box),
      rest: whole(rest),
    }));
    const objects = array(data.objects).map(([form, title, size, items, where]) => ({
      form: text(form),
      title: text(title, 80),
      size: whole(size),
      items: array(items).map(box),
      where: text(where),
    }));
    const state = item => ({
      stack: array(item?.stack)
        .filter(([, at]) => frames[at])
        .map(([id, at]) => ({ id: whole(id), ...frames[at] })),
      hidden: whole(item?.hidden),
      heap: new Map(
        array(item?.heap)
          .filter(([, at]) => objects[at])
          .map(([id, at]) => [whole(id), { id: whole(id), ...objects[at] }]),
      ),
      out: whole(item?.out),
    });
    this.steps = array(data.steps).map(step => ({
      event: text(step.event),
      at: whole(step.at),
      name: text(step.name, 120),
      error: text(step.error, 600),
      caught: text(step.caught, 300),
      result: step.result ? box(['', ...step.result]) : null,
      values: array(step.values)
        .filter(([node]) => this.nodes[node])
        .map(([node, ...shown]) => ({ ...this.nodes[node], ...box(['', ...shown]) })),
      loop: step.loop
        ? {
            round: whole(step.loop[0]),
            text: text(step.loop[1]),
            ref: whole(step.loop[2]),
            more: Boolean(step.loop[3]),
          }
        : null,
    }));
    this.states = [data.before, ...array(data.steps)].map(state);
    array(data.steps).forEach((step, i) => {
      if (step.middle) this.steps[i].middle = state(step.middle);
    });
    this.pending = whole(data.pending);
  }
  // What the program has written between two points.
  printed(from, to) {
    return this.output.slice(from, to);
  }
  get last() {
    return this.first + this.steps.length;
  }
  state(n) {
    return this.states[n - this.first];
  }
  // The step that brings from the state n-1 to the state n.
  step(n) {
    return this.steps[n - this.first - 1] ?? null;
  }
  statement(index) {
    return this.statements[index] ?? null;
  }
  // The statement that is about to run after n steps.
  following(n) {
    return this.statement(n < this.last ? this.step(n + 1).at : this.pending);
  }
  slice(path, line, column, endLine, endColumn) {
    const rows = (this.sources.get(path) ?? '').split('\n').slice(line - 1, endLine);
    if (!rows.length) return '';
    rows[rows.length - 1] = [...rows.at(-1)].slice(0, endColumn).join('');
    rows[0] = [...rows[0]].slice(column).join('');
    return rows.join('\n');
  }
  // The first line of a statement, without what it contains.
  source(statement) {
    const { path, line, column, endLine, endColumn } = statement;
    const row = (this.sources.get(path) ?? '').split('\n')[line - 1] ?? '';
    return (
      endLine === line ? this.slice(path, line, column, endLine, endColumn).split('\n')[0] : row
    ).trim();
  }
  // Whether a line of the program is one where the execution can stop.
  stops(wanted) {
    const lines = new Map();
    for (const { path, line } of this.statements) {
      if (!lines.has(path)) lines.set(path, []);
      lines.get(path).push(line);
    }
    return new Set(
      wanted.flatMap(([path, line]) => {
        const next = Math.min(...(lines.get(path) ?? []).filter(item => item >= line));
        return Number.isFinite(next) ? [path + ':' + next] : [];
      }),
    );
  }
}

// The commands. engine: the one that runs in a worker, whose trace() gives a recording.
export class Recorder {
  #code = null;
  #translating = null;
  #request;
  #handlers;
  #output = [];
  #images = [];
  #written = 0;
  #shown = 0;
  #answer = null;
  #stopped = false;
  constructor(engine) {
    this.engine = engine;
    this.machine = null;
    this.breakpoints = [];
    this.reached = 0;
  }
  // where: the step from which to record. stops: record from the first breakpoint met after it.
  async load(request, handlers = {}, { first = 0, stops = [] } = {}) {
    this.#code = null;
    this.#request = { ...request, tape: undefined };
    this.#handlers = handlers;
    this.#shown = 0;
    this.#images = [];
    this.reached = 0;
    this.machine = null;
    this.#answer = null;
    return this.#record(first, stops);
  }
  async #record(first, stops) {
    const { files, entry } = this.#request;
    this.#output = [];
    this.#written = 0;
    this.#images = [];
    this.#stopped = false;
    await this.idle();
    const result = await this.engine.trace(
      { ...this.#request, first, stops },
      {
        progress: this.#handlers.progress,
        image: png => this.#images.push(png),
        output: (stream, part) => {
          this.#output.push([stream, part]);
          this.#written += part.length;
        },
      },
    );
    if (result.status === 'stopped' || this.#stopped) throw new Stopped();
    const { recording: data, ...answer } = result;
    this.#request.tape = result.tape ?? this.#request.tape;
    this.#answer = answer;
    if (!data || !data.before) {
      this.machine = null;
      return answer;
    }
    const decoder = new TextDecoder();
    const sources = new Map(files.map(([path, bytes]) => [path, decoder.decode(bytes)]));
    // R tells its steps in its own way: its engine knows how to read them.
    const recording =
      this.engine.read?.(data, sources.get(entry), this.#output) ??
      new Recording(data, sources, this.#output.map(([, part]) => part).join(''));
    this.recording = recording;
    this.#at(recording.first);
    return { status: 'pronto' };
  }
  // The instructions of the program, asked once: the engine does one thing at a time, and the others wait. texts: the
  // statements, for an engine that translates them one by one.
  translate(texts = null) {
    if (!this.#code || texts) {
      const { files, entry } = this.#request;
      const waiting = new Promise(resolve => {
        const look = () => (this.engine.running ? setTimeout(look, 100) : resolve());
        look();
      });
      const work = waiting
        .then(() => this.engine.translate(texts ? { texts } : { files, entry }))
        .then(({ code }) => {
          if (!Array.isArray(code)) throw Error(it`la traduzione è stata interrotta.`);
          return code;
        });
      this.#code = work;
      this.#translating = work
        .catch(() => {
          if (this.#code === work) this.#code = null;
        })
        .finally(() => {
          this.#translating = null;
        });
    }
    return this.#code;
  }
  async idle() {
    await this.#translating;
  }
  // The position after n steps, as the simulator of the processor would describe it.
  #at(n) {
    const { recording } = this;
    const { first, last } = recording;
    const end = n >= last;
    const next = recording.following(n);
    const { status } = this.#answer;
    this.machine = {
      steps: n,
      history: { length: n - first },
      recording,
      exitCode: this.#answer.exit ?? 0,
      status:
        !end || status === 'oltre'
          ? 'pronto'
          : status === 'input'
            ? 'ingresso'
            : status === 'error'
              ? 'errore'
              : status === 'limit'
                ? 'limite'
                : 'finito',
      instruction: next ? { line: next.line, path: next.path, source: recording.source(next) } : null,
    };
    this.reached = Math.max(this.reached, last);
    this.#reveal(end ? this.#written : (recording.reached?.(n) ?? recording.state(n).out));
    if (end && !['input', 'oltre'].includes(status))
      for (const png of this.#images.splice(0)) this.#handlers.image?.(png);
    return this.machine.status;
  }
  // The text written up to this point, the first time the program gets here.
  #reveal(total) {
    let at = 0;
    for (const [stream, part] of this.#output) {
      const from = Math.max(0, this.#shown - at);
      const to = Math.min(part.length, total - at);
      if (to > from) this.#handlers.output?.(stream, part.slice(from, to));
      at += part.length;
      if (at >= total) break;
    }
    this.#shown = Math.max(this.#shown, total);
  }
  async type(line) {
    this.#request.input = (this.#request.input ?? '') + line;
    await this.#again();
  }
  async closeInput() {
    this.#request.closed = true;
    await this.#again();
  }
  // The program runs again with the answers given so far, and the recording goes on from where it was.
  async #again(stops = []) {
    const { steps } = this.machine;
    const { first, last } = this.recording;
    const loaded = await this.#record(
      stops.length
        ? steps + 1
        : Math.max(
            first,
            steps - (this.#answer.status === 'oltre' ? Math.min(KEPT, (last - first) >> 1) : KEPT),
          ),
      stops,
    );
    if (loaded.status !== 'pronto' || this.recording.last < steps)
      throw Error(
        it`Il programma non ha ripetuto lo stesso percorso: premi di nuovo Passo o Al rallentatore.`,
      );
    if (!stops.length) this.#at(steps);
  }
  #more() {
    return this.machine.steps >= this.recording.last && this.#answer.status === 'oltre';
  }
  async step() {
    if (this.#more()) await this.#again();
    const { steps, status } = this.machine;
    return status === 'pronto' ? this.#at(steps + 1) : status;
  }
  back() {
    const { steps } = this.machine;
    if (steps <= this.recording.first) return false;
    this.#at(steps - 1);
    return true;
  }
  seek(n) {
    return this.#at(Math.max(this.recording.first, Math.min(n, this.recording.last)));
  }
  // Whether the statement about to run is on a line with a breakpoint.
  stopped() {
    const { recording, steps } = this.machine;
    const next = recording.following(steps);
    const event = recording.step(steps + 1)?.event ?? 'riga';
    return (
      Boolean(next) &&
      ['riga', 'giro'].includes(event) &&
      recording.stops(this.breakpoints).has(next.path + ':' + next.line)
    );
  }
  // Goes on to the next breakpoint, to a question or to the end.
  async resume({ fresh = false } = {}) {
    const { recording } = this;
    const wanted = this.breakpoints;
    if (fresh && this.stopped()) return 'pausa';
    while (this.machine.steps < recording.last) {
      this.#at(this.machine.steps + 1);
      if (this.machine.status === 'pronto' && this.stopped()) return 'pausa';
    }
    if (!this.#more()) return this.machine.status;
    // Beyond what has been recorded: from the next breakpoint, or directly to the end.
    if (wanted.length) {
      await this.#again(wanted);
      if (this.stopped()) return 'pausa';
    } else {
      const { steps } = this.machine;
      const loaded = await this.#record(END, []);
      if (loaded.status !== 'pronto')
        throw Error(it`Il programma non ha ripetuto lo stesso percorso dopo il passaggio ` + steps + '.');
    }
    return this.machine.status;
  }
  stop() {
    this.#stopped = true;
    this.engine.stop();
  }
  result(status) {
    const NAMES = { finito: 'ok', errore: 'error', limite: 'limit' };
    return {
      ...this.#answer,
      status: NAMES[status] ?? 'ok',
      output: this.recording.output,
      errors: this.#output.map(([stream, part]) => (stream === 'err' ? part : '')).join(''),
    };
  }
}
