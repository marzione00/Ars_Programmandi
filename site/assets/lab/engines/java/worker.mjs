// Java: javac and TeaVM, both compiled to WebAssembly, turn the sources into a program for the browser. This worker
// prepares them (compiler.mjs), runs the program and, when asked, records what it does (observe.mjs, trace.mjs).
import { it } from '../../../common/i18n.mjs';
import { engineFile } from '../engine-files.mjs';
import { gently, halfway, unfollowed } from '../gently.mjs';
import { trap } from '../trap.mjs';
import { NeedInput, Output, OutputLimit, Tape, asset, progress, serve } from '../worker-host.mjs';
import { declareClass } from './classfile.mjs';
import { instructions } from './code.mjs';
import { DECLARED, OWN, compile, prepareCompiler, signed } from './compiler.mjs';
import { fileImports } from './files.mjs';
import { PAUSE, loadLibrary, returned } from './library.mjs';
import { loadDeobfuscator, loadJava } from './runtime.mjs';
import { decoder, encoder, onlyCode, unshifted, wrapped } from './source.mjs';
import { java } from './state.mjs';
import { ADDED, loadSupport } from './support.mjs';
import { Enough, Watcher, instrument, unfollowable } from './trace.mjs';
import { MORE, transformArchive, transformClass } from './transform.mjs';

// Every thread waits: with Java the command would never end.
const STILL = it`Il programma non può più proseguire: ogni thread rimasto aspetta che un altro lo svegli o gli lasci un oggetto, e nessuno può farlo. Succede quando due thread si aspettano a vicenda (deadlock), e quando un ExecutorService non viene chiuso con shutdown(): i suoi thread aspettano altri compiti. Con il comando java il programma resterebbe fermo qui.`;
// The program has reached its end, or System.exit.
class Finished extends Error {}
const HIDDEN =
  /^\s*at (?:[\w.$]*\$lambda\$_\d+_\d+\.|java\.lang\.(?:Thread|Object)[.$]|java\.io\.FileSystemBridge\.|Lab(?:Runtime|Here|Thread|Random|Input|Scanner|Files?|Main|Math|Format|Console|Terminal|OutputStreamWriter|PrintWriter|More|Root)\b|labtrace\.|org\.teavm\.)/;
// The frames of the library come before the line of the student.
Error.stackTraceLimit = 60;
let deobfuscate;
let followed = null;
const javaSources = files =>
  new Map(
    files.filter(([path]) => /\.java$/i.test(path)).map(([path, bytes]) => [path, decoder.decode(bytes)]),
  );
const same = (a, b) =>
  a.length === b.length &&
  a.every(
    ([path, bytes], i) =>
      b[i][0] === path && bytes.length === b[i][1].length && bytes.every((value, k) => value === b[i][1][k]),
  );
// The program with the calls that tell its steps, or why it cannot be followed.
async function prepare(sources, entry, { main, shift }) {
  const reason = [...sources.values()].map(text => unfollowable(onlyCode(text))).find(Boolean);
  if (reason) return { reason };
  java.observer ??= [
    ['LabTrace.java', await engineFile('java/observe.java')],
    ['LabShown.java', 'package labtrace; public interface LabShown { void lab$show(); }'],
  ];
  const texts = new Map([...sources].map(([path, text]) => [path, wrapped(path, text, main.wrap)]));
  // Where a value that passes through a function changes the program, only the statements are followed; what the
  // compiler refuses even so runs without telling its steps.
  try {
    const { wasm, program, refused } = await gently(
      options => instrument(texts, { main: main.name, ...options }),
      program => compile(sources, entry, { observed: program.files }),
    );
    return wasm
      ? { wasm, program: shift ? unshifted(program, main.wrap.path, shift) : program }
      : { refused };
  } catch (e) {
    if (!(e instanceof RangeError || e instanceof TypeError)) throw e;
    return { refused: String(e.stack) };
  }
}
// follow({written, empty}): gives the watcher of a program that is followed.
async function execute(wasm, { files, input = '', closed = false, tape: recorded }, follow) {
  progress(it`In esecuzione`);
  let broken = null;
  const began = performance.now();
  const tape = new Tape(recorded);
  const bytes = encoder.encode(input);
  const output = new Output();
  const project = new Map(files);
  const before = new Map(project);
  let at = 0;
  let status = 'ok';
  let error = '';
  let exit = 0;
  let stopped = null;
  let uncaught = false;
  let failure = null;
  let message = null;
  let answer = [];
  const pieces = { out: '', err: '' };
  const watcher =
    follow?.({
      written: () => output.written + pieces.out.length + pieces.err.length,
      empty: () => at >= bytes.length && !closed,
    }) ?? null;
  // Characters come one at a time; lines of the stack trace that belong to the laboratory are dropped.
  // A line without its end goes out before the other stream writes, so that the order is the one seen.
  const put = (stream, c) => {
    if (stopped) trap();
    // What the followed program tells about itself, between two characters 4.
    if (watcher && (c === 4 || message)) {
      if (c !== 4) {
        message.push(c);
        return;
      }
      if (!message) {
        message = [];
        return;
      }
      const text = message;
      message = null;
      try {
        let said = '';
        for (let i = 0; i < text.length; i += 8192) said += String.fromCharCode(...text.slice(i, i + 8192));
        if (said[0] === '?') answer = [...encoder.encode(watcher.answer(said.slice(1))), 4];
        else watcher.receive(said);
        if (watcher.enough) stopped = new Enough();
      } catch (e) {
        stopped = broken = e;
      }
      if (stopped) trap();
      return;
    }
    const other = stream === 'out' ? 'err' : 'out';
    if (pieces[other]) release(other);
    pieces[stream] += String.fromCharCode(c);
    if (c === 10 || pieces[stream].length >= 2048) release(stream);
    if (stopped) trap();
  };
  let inner = '';
  function release(stream) {
    let text = pieces[stream];
    pieces[stream] = '';
    // A method that is followed can be written in two parts, one inside the other: in a stack trace they are one,
    // at the line of the inner one.
    const frame = watcher && /^(\s*at )([\w.$]+)\((.*)\)\n$/.exec(text);
    if (frame && /\.lab\$\d+$/.test(frame[2])) {
      inner = frame[3];
      return;
    }
    if (frame && inner) text = `${frame[1]}${frame[2]}(${inner})\n`;
    inner = '';
    if (stream === 'err') {
      text = text.replace(/\u0003(\d+|!)\u0003\n?/, (all, code) => {
        uncaught = code === '!';
        exit = uncaught ? 1 : Number(code) & 255;
        stopped ??= new Finished();
        return '';
      });
      text = returned(text).replace(/\bLab(StringJoiner|\w+Exception)\b/g, 'java.util.$1');
    }
    if (HIDDEN.test(text)) return;
    try {
      output.text(stream, text);
    } catch (e) {
      stopped = e;
    }
  }
  const flush = () => {
    for (const stream of ['out', 'err'])
      if (pieces[stream] && !(stopped instanceof OutputLimit)) release(stream);
    output.flush();
  };
  // How many waits are in progress, but for that of Ending: when there are none, no thread can go on.
  let waits = 0;
  let still = 0;
  const ids = new Set();
  const program = await loadJava(wasm, {
    deobfuscate,
    files: fileImports(project),
    clock: () => tape.now(),
    wait: (run, time) => {
      const last = time > PAUSE / 2;
      if (!last) waits++;
      const id = setTimeout(
        () => {
          if (!last) {
            waits--;
            ids.delete(id);
          }
          run();
        },
        last ? 5 : time,
      );
      if (!last) ids.add(id);
      return id;
    },
    forget: id => {
      if (ids.delete(id)) waits--;
      clearTimeout(id);
    },
    replaying: () => tape.replaying,
    resume: action => {
      try {
        action();
      } catch (e) {
        failure ??= e;
      }
    },
    random: () => {
      const b = tape.fill(new Uint8Array(7));
      return (
        ((b[0] & 31) * 2 ** 48 +
          b[1] * 2 ** 40 +
          b[2] * 2 ** 32 +
          b[3] * 2 ** 24 +
          b[4] * 2 ** 16 +
          b[5] * 2 ** 8 +
          b[6]) /
        2 ** 53
      );
    },
    console: {
      read: () => {
        if (stopped) trap();
        if (answer.length) return answer.shift();
        if (at < bytes.length) return bytes[at++];
        if (closed) return -1;
        stopped = new NeedInput();
        return trap();
      },
      out: c => put('out', c),
      err: c => put('err', c),
    },
  });
  fileImports.complete = (id, handle) =>
    queueMicrotask(() => {
      try {
        program.instance.exports.teavm_file_open_complete?.(id, handle);
      } catch (e) {
        failure ??= e;
      }
    });
  try {
    let done = false;
    program.exports.main([], failure => {
      done = true;
      if (failure) error = String(failure.message ?? failure);
    });
    while (!done && !stopped && !failure && !program.instance.exports.teavm_stopped?.()) {
      await new Promise(resolve => setTimeout(resolve, 0));
      if (waits) {
        still = 0;
      } else if (!still) {
        still = performance.now();
      } else if (!done && !stopped && performance.now() - still > 60) {
        stopped = new Finished();
        error = STILL;
      }
    }
    if (failure) throw failure;
  } catch (e) {
    if (!stopped) error = String(e?.message ?? e) || 'errore';
  }
  if (broken) throw broken;
  // A stop of WebAssembly itself is told in the words of Java.
  const known = [
    [/null pointer/, 'NullPointerException'],
    [/stack size|recursion/i, 'StackOverflowError'],
    [/out of bounds/, 'ArrayIndexOutOfBoundsException'],
    [/requested new array/, 'OutOfMemoryError'],
    [/illegal cast/, 'ClassCastException'],
    [/divide by zero/, 'ArithmeticException: / by zero'],
  ].find(([pattern]) => pattern.test(error));
  if (known && !stopped) {
    pieces.err += 'Exception in thread "main" java.lang.' + known[1] + '\n';
    error = '';
    exit = 1;
    uncaught = true;
  }
  flush();
  if (stopped instanceof NeedInput)
    return { status: 'input', exit: 0, error: '', tape: tape.saved(), changed: [], removed: [], watcher };
  if (stopped instanceof Enough)
    return { status: 'oltre', exit: 0, error: '', tape: tape.saved(), changed: [], removed: [], watcher };
  if (stopped instanceof OutputLimit) {
    status = 'limit';
    error = stopped.message;
  } else if (error) {
    status = 'error';
    exit = 1;
  } else if (uncaught) {
    status = 'error';
  }
  return {
    status,
    exit,
    error,
    watcher,
    changed: [...project].filter(([path, data]) => before.get(path) !== data),
    removed: [...before.keys()].filter(path => !project.has(path)),
    milliseconds: performance.now() - began,
  };
}

serve({
  async start() {
    const [wasm, declarations, classes, tool] = await Promise.all([
      asset('java/compiler.wasm', it`il compilatore`),
      asset('java/compile-classlib-teavm.bin'),
      asset('java/runtime-classlib-teavm.bin', it`la libreria standard`),
      asset('java/compiler.wasm-deobfuscator.wasm'),
      loadLibrary(),
      loadSupport(),
    ]);
    progress(it`Preparazione del compilatore`);
    const extended = (name, bytes) => {
      const methods = [...(DECLARED[name] ?? []), ...(MORE[name.slice(0, -6)] ?? [])];
      return methods.length ? transformClass(bytes, { instrument: false, addMethods: methods }) : null;
    };
    java.sdk = signed(
      await transformArchive(
        declarations,
        extended,
        Object.values(ADDED).map(([name, ...rest]) => [name + '.class', declareClass(name, ...rest)]),
      ),
    );
    java.library = signed(classes);
    try {
      java.module = (await loadJava(wasm)).module;
      await prepareCompiler();
    } catch (error) {
      throw error instanceof WebAssembly.CompileError
        ? Error(
            it`Questo browser non sa eseguire il compilatore Java: serve una versione recente (Chrome 119, Firefox 120, Safari 18.2 o successive).`,
          )
        : error;
    }
    deobfuscate = await loadDeobfuscator(tool);
    return { version: 'Java 25 · TeaVM 0.14.1' };
  },
  async run(request) {
    const { files, entry, build: ready, keep = false } = request;
    const started = performance.now();
    let wasm = ready;
    let messages = '';
    if (!wasm) {
      progress(it`Compilazione`);
      ({ wasm, messages } = await compile(javaSources(files), entry));
      if (!wasm) return { status: 'compile', messages, milliseconds: performance.now() - started };
    }
    const compiled = performance.now();
    const { watcher, ...result } = await execute(wasm, request);
    void watcher;
    return {
      ...result,
      messages,
      build: result.status === 'input' || keep ? wasm : undefined,
      compileMilliseconds: compiled - started,
    };
  },
  // What the virtual machine executes for each line, without running anything.
  async translate({ files, entry }) {
    const sources = javaSources(files);
    const made = await compile(sources, entry, { check: true });
    if (!made.main) return { code: [] };
    const code = [];
    const find = name => {
      const path = [...sources.keys()].find(item => item.split('/').at(-1) === name);
      return path === undefined ? null : { path, text: wrapped(path, sources.get(path), made.main.wrap) };
    };
    for (const name of Array.from(java.compiler.listOutputFiles())) {
      const known =
        name.endsWith('.class') &&
        !OWN.test(name) &&
        instructions(new Uint8Array(java.compiler.getOutputFile(name)), find);
      if (known)
        for (const [title, rows] of known.methods)
          code.push([known.path, made.main.wrap ? title.replace(`${made.main.name}.`, '') : title, rows]);
    }
    return { code };
  },
  // The same run, with the state after every step from the number `first` on, or from the first breakpoint.
  async trace(request) {
    const { files, entry, first = 0, stops = [] } = request;
    if (!followed || followed.entry !== entry || !same(followed.files, files)) {
      followed = null;
      progress(it`Compilazione`);
      const sources = javaSources(files);
      const made = await compile(sources, entry, { check: true });
      if (!made.main) return { status: 'compile', messages: made.messages };
      progress(it`Preparazione del rallentatore`);
      const ready = await prepare(sources, entry, { main: made.main, shift: java.shift });
      followed = {
        files,
        entry,
        messages: made.messages,
        ready,
        plain: ready.wasm ? null : await compile(sources, entry),
      };
    }
    const { ready, plain, messages } = followed;
    if (!ready.wasm) {
      if (!plain.wasm) return { status: 'compile', messages: plain.messages };
      const { watcher, ...result } = await execute(plain.wasm, request);
      void watcher;
      return { ...result, messages, recording: null, note: unfollowed(ready.reason), refused: ready.refused };
    }
    const { watcher, ...result } = await execute(
      ready.wasm,
      request,
      io => new Watcher(ready.program, { first, stops, ...io }),
    );
    if (result.status !== 'oltre' && result.status !== 'input')
      watcher.finish(result.status === 'error' ? result.error || it`il programma si è interrotto` : '');
    return { ...result, messages, recording: watcher.report(), note: halfway(ready.program.left) };
  },
});
