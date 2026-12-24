// Follows a C++ program step by step: the prepared text is compiled beside the original, and the calls that
// it makes while it runs become the recording.
import { it } from '../../../common/i18n.mjs';
import { gently } from '../gently.mjs';
import { Steps } from '../steps.mjs';
import { trap } from '../trap.mjs';
import { instrument } from './observe.mjs';
import { State } from './state.mjs';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
export class Enough extends Error {}

// compile(sources, files, options, target): the compiler, which gives {built, text, messages}. sources: the
// files that make the program. known: the text that lists the headers already analysed, empty if the program does
// not go with them (it has a function called log2, for example). header, memory: the
// text of observe.h and observe-memory.cpp. If the program cannot be followed there is no wasm in what it returns.
export async function prepare({ files, sources, compile, known, header, memory }) {
  const texts = new Map(files);
  const read = path => decoder.decode(texts.get(path));
  const included = text =>
    [...text.matchAll(/^[ \t]*#[ \t]*include[ \t]*(<[^>\n]+>)/gm)].map(match => match[1]);
  // The tree of the program must not contain the library: what is not among the headers already analysed is
  // analysed now, once, and the tree then holds only what the program declares.
  const usual = new Set(included(known));
  const others = [...new Set(files.flatMap(([path]) => included(read(path))))].filter(
    name => !usual.has(name),
  );
  let extra = [];
  let options = [];
  if (others.length) {
    // One that is not there belongs to another system, inside a condition that is false here.
    const list = [
      [
        'lab_altre.h',
        encoder.encode(others.map(name => `#if __has_include(${name})\n#include ${name}\n#endif\n`).join('')),
      ],
    ];
    const { built } = await compile(['lab_altre.h'], list, ['-x', 'c++-header', '-w'], 'lab_altre.pch');
    if (!built) return {};
    extra = [...list, ['lab_altre.pch', built]];
    options = ['-include-pch', 'lab_altre.pch'];
  }
  const trees = [];
  for (const path of sources) {
    const { text, messages } = await compile(
      [path],
      [...files, ...extra],
      ['-fsyntax-only', '-w', '-Xclang', '-ast-dump=json', ...options],
    );
    if (!text || messages.includes('error:')) return { refused: messages };
    try {
      trees.push([path, JSON.parse(text)]);
    } catch {
      return { reason: it`È troppo grande.` };
    }
  }
  const main = sources.find(path =>
    trees
      .find(([entry]) => entry === path)[1]
      .inner?.some(
        node =>
          node.kind === 'FunctionDecl' &&
          node.name === 'main' &&
          node.inner?.some(({ kind }) => kind === 'CompoundStmt'),
      ),
  );
  if (!main) return {};
  if (sources.some(path => /\boperator\s+(?:new|delete)\b/.test(read(path))))
    return {
      reason: it`Ridefinisce new e delete, le funzioni che il laboratorio usa per osservare lo heap.`,
    };
  // Where a value that passes through a function changes the program, only the statements are followed; what the
  // compiler refuses even so runs without telling its steps.
  return gently(
    options => instrument(texts, trees, options),
    async program => {
      const prepared = [...program.files].map(([path, bytes]) => [
        path,
        path === main ? encoder.encode(decoder.decode(bytes) + '\n' + memory) : bytes,
      ]);
      const { built, messages } = await compile(
        sources,
        [...prepared, ['lab_observe/observe.h', encoder.encode(header)]],
        ['-w', '-Wno-c++11-narrowing', '-include', 'lab_observe/observe.h'],
        'programma.wasm',
      );
      return { wasm: built, messages };
    },
  );
}

const EVENTS = ['riga', 'giro', 'entra', 'torna', 'esce', null, 'riga'];
export class Watcher {
  // wasi: the system calls of the same run, which know how to stop the program.
  constructor(program, { first, stops, written, wasi }) {
    this.program = program;
    this.wasi = wasi;
    this.state = new State(program);
    this.steps = new Steps({ first, stops, statements: program.statements, written });
    this.calls = [];
    this.middle = false;
    this.result = null;
    this.ended = false;
    this.last = -1;
  }
  json(at, length) {
    return JSON.parse(this.wasi.text(at, length));
  }
  imports() {
    const guarded =
      action =>
      (...values) => {
        if (!this.wasi.over)
          try {
            return action(...values);
          } catch (error) {
            this.wasi.over = error;
          }
        return trap();
      };
    return {
      lab: {
        event: guarded((kind, statement, text) => this.event(kind, statement, this.string(text))),
        state: guarded((at, length) =>
          this.steps.state(this.state.read(this.json(at, length), this.last), this.middle),
        ),
        value: guarded((node, at, length) => this.value(node, this.wasi.text(at, length))),
      },
    };
  }
  string(at) {
    const bytes = new Uint8Array(this.wasi.memory.buffer);
    let end = at;
    while (end < bytes.length && bytes[end] && end - at < 400) end++;
    return decoder.decode(bytes.subarray(at, end));
  }
  // The answer: 1 when the state is needed, 2 when the values that follow are.
  event(kind, statement, text) {
    const { steps } = this;
    const wants =
      kind !== 8 &&
      steps.wants(kind === 2 || kind === 3 || kind === 4 ? 2 : kind === 5 || kind === 7 ? 3 : 0, statement);
    // The state is read at once, while the step that ends is still the current one.
    if (wants || (kind === 8 && steps.recording && steps.step)) {
      this.last = steps.step?.at ?? -1;
      this.middle = kind === 8;
      this.instance.exports.lab_now();
    }
    if (kind === 8) return steps.recording ? 2 : 0;
    if (kind === 0 || kind === 1 || kind === 6) {
      const call = this.calls.at(-1);
      if (call) call.now = statement;
    }
    if (kind === 5) return 0;
    if (kind === 7) {
      this.ended = true;
      return 0;
    }
    const at = kind === 2 ? statement : kind === 3 || kind === 4 ? (this.calls.at(-2)?.now ?? -1) : statement;
    const more = {};
    if (kind === 2) {
      this.calls.push({ now: statement });
      more.name = text;
    }
    if (kind === 3 || kind === 4) {
      this.calls.pop();
      more.name = text;
      if (kind === 3 && this.result) more.result = this.result;
      if (kind === 4) more.error = it`eccezione`;
    }
    if (kind === 6 && text) more.caught = text;
    if (!steps.over) {
      steps.begins(EVENTS[kind], at, more);
      this.result = null;
    }
    if (steps.over && kind < 2) throw new Enough();
    return steps.recording ? 2 : 0;
  }
  value(node, text) {
    if (text.startsWith('@')) {
      const last = this.steps.step?.values.at(-1);
      if (last) {
        const at = Number(text.slice(1));
        const [ref, more] = this.state.refer(at);
        last.splice(2, 2, ref, { ...(last[3]?.type ? { type: last[3].type } : {}), ...more, at });
      }
      return;
    }
    const shown = this.state.value(JSON.parse(text));
    if (node < 0) this.result = shown;
    else this.steps.value(node, ...shown);
  }
  // The program asks for a value that is not there yet.
  asks() {
    if (!this.steps.recording) {
      this.steps.here();
      this.last = -1;
      this.middle = false;
      this.instance.exports.lab_now();
      this.steps.first--;
    }
  }
  // After the end, whatever has caused it. error: what stopped the program.
  finish(error = '') {
    const { steps } = this;
    if (steps.step) {
      const last = steps.steps.at(-1) ?? steps.before;
      const { stack, hidden, heap } = last;
      steps.steps.push({
        ...steps.step,
        ...(error ? { error } : {}),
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
  // The columns of the messages that name a line, as they are in the source.
  message(text) {
    return text.replace(
      /^([^\s:][^:\n]*):(\d+):(\d+): (?=runtime error)/gm,
      (all, path, line, column) =>
        `${path}:${line}:${this.program.column(path.replace(/^\.\//, ''), Number(line), Number(column))}: `,
    );
  }
}
