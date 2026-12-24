// The recording of a compiled program, step by step: C++ and Java announce their statements to it, and it
// asks for the state when a step ends. The result has the form that trace/recording.mjs reads.
export const LIMIT = 2000;
const SECONDS = 15;
const VALUES = 60;

export class Steps {
  // first, stops: where to start, as in Observer of observe.py. statements: those of the program, to know
  // their lines. read(): the state now. written(): the characters written so far.
  constructor({ first = 0, stops = [], statements, written }) {
    this.first = first;
    this.statements = statements;
    this.written = written;
    const lines = new Map();
    for (const [path, line, , , , kind] of statements)
      if (kind !== 'FunctionDecl') {
        if (!lines.has(path)) lines.set(path, []);
        lines.get(path).push(line);
      }
    this.stops = new Set(
      stops.flatMap(([path, line]) => {
        const next = Math.min(...(lines.get(path) ?? []).filter(item => item >= line));
        return Number.isFinite(next) ? [path + ':' + next] : [];
      }),
    );
    this.waiting = stops.length > 0;
    this.count = 0;
    this.recording = false;
    this.over = '';
    this.before = null;
    this.step = null;
    this.at = -1;
    this.steps = [];
    this.frames = new Map();
    this.objects = new Map();
    this.started = performance.now();
    this.closed = false;
  }
  // Whether the state is needed now, because a step ends or because the recording starts here.
  wants(event, statement) {
    if (this.over) return false;
    if (this.waiting && this.count >= this.first && event < 2) {
      const [path, line] = this.statements[statement] ?? [];
      if (this.stops.has(path + ':' + line)) {
        this.waiting = false;
        this.first = this.count;
      }
    }
    if (this.waiting || this.count < this.first) return false;
    return !this.recording || Boolean(this.step);
  }
  // The state that ends the step under way, or that comes before the first one. middle: the step goes on.
  state(state, middle = false) {
    const table = (all, item) => {
      const key = JSON.stringify(item);
      let at = all.get(key);
      if (at === undefined) all.set(key, (at = all.size));
      return at;
    };
    const now = {
      stack: state.stack.map(({ id, name, kind, vars, rest = 0 }) => [
        id,
        table(this.frames, [name, kind, vars, rest]),
      ]),
      hidden: state.hidden,
      heap: state.heap.map(({ id, form, title, size, items, where = '' }) => [
        id,
        table(this.objects, [form, title, size, items, where]),
      ]),
      out: this.written(),
    };
    if (!this.recording) {
      this.recording = true;
      this.before = now;
      return;
    }
    if (!this.step) return;
    if (middle) {
      this.step.middle = now;
      return;
    }
    this.steps.push({ ...this.step, ...now });
    this.step = null;
    if (
      this.steps.length >= LIMIT ||
      (!(this.steps.length % 64) && performance.now() - this.started > SECONDS * 1000)
    )
      this.over = 'oltre';
  }
  begins(event, statement, more = {}) {
    this.count++;
    this.at = statement;
    if (this.recording) this.step = { event, at: statement, values: [], ...more };
  }
  value(node, ...shown) {
    if (this.recording && this.step && this.step.values.length < VALUES)
      this.step.values.push([node, ...shown]);
  }
  // The program waits for a value, or ends, before the point where the recording had to start.
  here() {
    if (!this.recording) {
      this.waiting = false;
      this.first = this.count;
      return true;
    }
    return false;
  }
  report({ nodes, changes }) {
    return {
      statements: this.statements.map((item, i) => [...item, changes[i] ?? []]),
      nodes,
      frames: [...this.frames.keys()].map(key => JSON.parse(key)),
      objects: [...this.objects.keys()].map(key => JSON.parse(key)),
      first: this.first,
      before: this.before,
      steps: this.steps,
      pending: this.at,
    };
  }
}
