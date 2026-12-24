// Follows a Java program step by step: reads the messages that the prepared program sends while it runs, and
// makes the recording of them.
import { it } from '../../../common/i18n.mjs';
import { Steps } from '../steps.mjs';
import { instrument } from './observe.mjs';

export class Enough extends Error {}
// Why a program cannot be followed, or nothing.
export const unfollowable = text =>
  /\blabtrace\b|\blab\$/.test(text)
    ? it`Usa nomi riservati al laboratorio, che cominciano con lab$ o labtrace.`
    : '';
export { instrument };
const EVENTS = { s: 'riga', g: 'giro', w: 'riga', x: 'riga', e: 'entra', t: 'torna', q: 'esce', p: 'passa' };

export class Watcher {
  // written(): the characters written so far. empty(): whether the program has read all the answers.
  constructor(program, { first = 0, stops = [], written, empty }) {
    this.program = program;
    this.steps = new Steps({ first, stops, statements: program.statements, written });
    this.empty = empty;
    this.text = '';
    this.enough = false;
    this.asked = stops.length > 0;
  }
  // The answers to labtrace.LabTrace.
  answer(question) {
    if (question === 'vuoto') return this.empty() ? 'si' : 'no';
    const { statements, scopes, inner, methods, main } = this.program;
    const { stops, first } = this.steps;
    const join = items => items.map(item => (item ?? []).join(',')).join(';');
    const wanted = statements.flatMap(([path, line, , , , kind], k) =>
      kind !== 'FunctionDecl' && stops.has(path + ':' + line) ? [k] : [],
    );
    return [
      first,
      main,
      methods.map(({ names }) => names.length).join(','),
      methods.map(({ first: n }) => n).join(','),
      methods.map(({ statement }) => statement).join(','),
      join(scopes),
      join(inner),
      wanted.join(','),
      methods.flatMap(({ name }, m) => (name.startsWith('new ') ? [m] : [])).join(','),
    ].join('\n');
  }
  // A block of messages. After it, enough says whether the recording is full.
  receive(text) {
    for (const [kind, ...rest] of JSON.parse(text)) this[kind](...rest);
    this.enough = this.steps.over !== '';
  }
  F(first) {
    const { steps } = this;
    steps.first = first;
    steps.count = first;
    steps.waiting = false;
  }
  W(count) {
    const { steps } = this;
    steps.waiting = false;
    steps.first = Math.max(0, count - 1);
    steps.count = count;
  }
  S(state) {
    this.#answered();
    this.steps.state(this.#state(state));
  }
  M(state) {
    this.steps.state(this.#state(state), true);
  }
  B(kind, statement, method, result, reference) {
    const { steps, program } = this;
    const more = {};
    if (steps.over) return;
    if ('etq'.includes(kind)) more.name = program.methods[method].name;
    if (kind === 'p') more.name = method;
    if (kind === 't' && result !== undefined) more.result = [result, reference];
    if (kind === 'q') more.error = it`eccezione`;
    if (kind === 'x') more.caught = method;
    steps.begins(EVENTS[kind], statement, more);
  }
  V(node, text, reference, ...more) {
    this.steps.value(node, text, reference, ...more);
  }
  E(text) {
    const { step } = this.steps;
    if (step && step.event !== 'esce') step.error = text;
  }
  // A test told only by the branch it opens: without the branch, it was false.
  #answered() {
    const { step } = this.steps;
    const node = step ? this.program.tests[step.at] : undefined;
    if (node !== undefined && step.event !== 'torna' && step.values.every(([n]) => n !== node) && !step.error)
      step.values.push([node, 'false', 0]);
  }
  #state({ stack, hidden, heap }) {
    const { methods } = this.program;
    return {
      hidden,
      stack: stack.map(([id, method, vars, , thread]) =>
        method < 0
          ? { id, name: it`campi static`, kind: 'file', vars }
          : {
              id,
              name: (thread ? thread + ' · ' : '') + methods[method].name,
              kind: 'funzione',
              vars: vars.map(([index, ...value]) => [methods[method].names[index], ...value]),
            },
      ),
      heap: heap.map(([id, form, title, size, items]) => ({ id, form, title, size, items })),
    };
  }
  // After the end, whatever has caused it. error: what stopped the program.
  finish(error = '') {
    const { steps } = this;
    if (steps.step) {
      const last = steps.steps.at(-1) ?? steps.before;
      const { stack, hidden, heap } = last;
      steps.steps.push({
        ...steps.step,
        ...(error ? { error: steps.step.error ?? error } : {}),
        stack,
        hidden,
        heap,
        out: steps.written(),
      });
      steps.step = null;
    } else if (error && steps.steps.length) {
      steps.steps.at(-1).error ??= error;
    }
    steps.at = -1;
  }
  report() {
    return this.steps.report(this.program);
  }
}
