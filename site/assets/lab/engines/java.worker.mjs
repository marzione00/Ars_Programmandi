// Java: javac and TeaVM, both compiled to WebAssembly, turn the sources into a program for the browser.
import { it } from '../../i18n.mjs';
import { worded } from './words.mjs';
import { serve, asset, progress, Output, Tape, NeedInput, OutputLimit } from './worker-host.mjs';
import { loadJava, loadDeobfuscator, namesInBytes } from './java-runtime.mjs';
import { transformArchive, transformClass, declareClass, MORE } from './java-classfile.mjs';
import { SUPPORT_FILES, ON_REQUEST, ADDED, launcher, nearby } from './java-support.mjs';
import { libraryFor, borrowed, returned, returnedBytes, PAUSE, THREADS } from './java-library.mjs';
import { unfollowable, instrument, Watcher, Enough } from './java-trace.mjs';
import { gently, halfway, unfollowed } from './gently.mjs';
import { instructions } from './java-code.mjs';
import { trap } from './trap.mjs';

// Every thread waits: with Java the command would never end.
const STILL = it`Il programma non può più proseguire: ogni thread rimasto aspetta che un altro lo svegli o gli lasci un oggetto, e nessuno può farlo. Succede quando due thread si aspettano a vicenda (deadlock), e quando un ExecutorService non viene chiuso con shutdown(): i suoi thread aspettano altri compiti. Con il comando java il programma resterebbe fermo qui.`;
// The program has reached its end, or System.exit.
class Finished extends Error {}
const decoder = new TextDecoder();
const encoder = new TextEncoder();
const signed = bytes => new Int8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const OWN =
  /^(?:[\w$]+\/)*Lab(?:Runtime|Here|Thread|Random|Input|Scanner|Files?|Main|Math|Format|Console|Terminal|OutputStreamWriter|PrintWriter|StringJoiner|Trace|Shown|More|Root|\w+Exception)\b|^labtrace\//;
const HIDDEN =
  /^\s*at (?:[\w.$]*\$lambda\$_\d+_\d+\.|java\.lang\.(?:Thread|Object)[.$]|java\.io\.FileSystemBridge\.|Lab(?:Runtime|Here|Thread|Random|Input|Scanner|Files?|Main|Math|Format|Console|Terminal|OutputStreamWriter|PrintWriter|More|Root)\b|labtrace\.|org\.teavm\.)/;
Error.stackTraceLimit = 60; // the frames of the library come before the line of the student
let compiler;
let deobfuscate;
let module;
let sdk;
let library;
let diagnostics = [];
let observer;
let followed = null;
// Declarations that javac needs for methods of Java that TeaVM does not have: the calls go to the classes
// of java-support.mjs. 0x0109: public static native; 0x0101: public native.
const TEXT = 'Ljava/lang/String;';
const DECLARED = {
  'java/lang/System.class': [{ access: 0x0109, name: 'exit', type: '(I)V' }],
  'java/lang/Long.class': [{ access: 0x0109, name: 'hashCode', type: '(J)I' }],
  'java/lang/Character.class': [{ access: 0x0109, name: 'toString', type: '(I)Ljava/lang/String;' }],
  'java/io/Console.class': [
    ['readLine', `()${TEXT}`],
    ['readLine', `(${TEXT}[Ljava/lang/Object;)${TEXT}`],
    ['readPassword', '()[C'],
    ['readPassword', `(${TEXT}[Ljava/lang/Object;)[C`],
    ['printf', `(${TEXT}[Ljava/lang/Object;)Ljava/io/Console;`],
    ['format', `(${TEXT}[Ljava/lang/Object;)Ljava/io/Console;`],
    ['writer', '()Ljava/io/PrintWriter;'],
    ['reader', '()Ljava/io/Reader;'],
    ['flush', '()V'],
  ].map(([name, type]) => ({
    access: 0x0101 | (type.includes('[Ljava/lang/Object') ? 0x80 : 0),
    name,
    type,
  })),
  'java/io/PrintStream.class': [{ access: 0x0101, name: 'println', type: '([C)V' }],
  'java/io/PrintWriter.class': [
    { access: 0x0101, name: '<init>', type: '(Ljava/lang/String;)V' },
    { access: 0x0101, name: '<init>', type: '(Ljava/io/File;)V' },
  ],
};

// The source with spaces in place of comments and texts, at the same positions.
const onlyCode = text =>
  text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, part =>
    part.replace(/[^\n]/g, ' '),
  );
const packageOf = text => /^\s*(?:@\w+\s*)*package\s+([\w.$]+)\s*;/.exec(onlyCode(text))?.[1] ?? '';
// The main method the program starts from: how to call it and, when it is written without a class around it
// as Java 25 allows, the class to add. Comments and strings do not count.
function entryPoint(sources, entry) {
  const found = [];
  for (const [path, text] of sources) {
    const code = onlyCode(text);
    for (const main of code.matchAll(/\bvoid\s+main\s*\(([^()]*)\)/g)) {
      const before = code.slice(0, main.index);
      const modifiers = /[^;{}]*$/.exec(before)[0];
      const owners = [];
      if (/\bprivate\b/.test(modifiers)) continue;
      // The types whose braces are still open at that point, from the outside in.
      let last = '';
      for (const [mark, , name] of before.matchAll(
        /[{};]|\b(class|record|enum|interface)\s+([A-Za-z_$][\w$]*)/g,
      )) {
        if (name) {
          last = name;
        } else if (mark === '{') {
          owners.push(last);
          last = '';
        } else if (mark === '}') {
          owners.pop();
        } else {
          last = '';
        }
      }
      if (owners.length > 1) continue;
      const isStatic = /\bstatic\b/.test(modifiers);
      const given = /\S/.test(main[1]);
      found.push({
        path,
        isStatic,
        given,
        owner: owners[0],
        pack: packageOf(text),
        code,
        rank: (path === entry ? 4 : 0) + (isStatic ? 2 : 0) + (given ? 1 : 0),
      });
    }
  }
  const main = found.sort((a, b) => b.rank - a.rank)[0];
  if (!main) return null;
  const name =
    main.owner ??
    main.path
      .split('/')
      .at(-1)
      .replace(/\.java$/i, '');
  const full = [main.pack, name].filter(Boolean).join('.');
  const wrap = main.owner
    ? null
    : {
        path: main.path,
        name,
        at: [...main.code.matchAll(/^[ \t]*import\s[^;]*;/gm)].reduce(
          (end, item) => Math.max(end, item.index + item[0].length),
          0,
        ),
      };
  return {
    name,
    pack: main.pack,
    call: (main.isStatic ? full : `new ${full}()`) + `.main(${main.given ? 'args' : ''})`,
    wrap,
  };
}
// Without a class around them, methods and variables belong to a class with the name of the file, and the
// most common packages are already imported. The added text stays on one line, so the lines do not move.
const IMPORTS = [
  'util',
  'io',
  'math',
  'util.function',
  'util.stream',
  'nio.file',
  'nio.file.attribute',
  'nio.charset',
  'util.concurrent',
  'util.concurrent.atomic',
  'util.concurrent.locks',
  'util.regex',
  'security',
  'time',
  'time.format',
  'time.temporal',
  'text',
]
  .map(name => `import java.${name}.*;`)
  .join('');
// All of them at once, as `import module java.base` says: the module of TeaVM has other classes too.
const everything = text => text.replace(/\bimport\s+module\s+java\.base\s*;/g, IMPORTS);
let shift = null;
function wrapped(path, text, wrap) {
  if (wrap?.path !== path) return text;
  const added = `${IMPORTS}final class ${wrap.name} {`;
  shift = {
    file: path.split('/').at(-1),
    line: text.slice(0, wrap.at).split('\n').length,
    from: wrap.at - text.lastIndexOf('\n', wrap.at - 1),
    by: added.length,
    more: 0,
  };
  return text.slice(0, wrap.at) + added + text.slice(wrap.at) + '\n}';
}
// TeaVM cannot generate code for an array variable that only ever holds null, the usual example of a
// null reference: there the null comes from a method, which leaves the type of the variable in the class.
const NULL_ARRAY =
  /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|\b([A-Za-z_$][\w$.]*(?:<[^<>;{}()]*>)?(?:\s*\[\s*\])+)(\s+[A-Za-z_$][\w$]*\s*=\s*)null\b/g;
const typedNulls = text =>
  text.replace(NULL_ARRAY, (all, type, name) => (type ? `${type}${name}(${type})LabHere.none()` : all));
// '\u0000' as a character: the compiler takes it for two. In octal it is the same, and as long with two spaces.
const zeros = text => text.replace(/'\\u+0000'/g, all => "'\\000'" + ' '.repeat(all.length - 6));
// A public class can have a name other than that of its file, as for the command `java` with a single source: the
// word public becomes spaces, so that lines and columns do not move.
function anyName(path, text) {
  const code = onlyCode(text);
  const name = path
    .split('/')
    .at(-1)
    .replace(/\.java$/i, '');
  let depth = 0;
  let out = text;
  for (const item of code.matchAll(
    /[{}]|\bpublic\b(?=(?:\s+(?:final|abstract|sealed|strictfp|non-sealed))*\s+(?:class|interface|enum|record|@\s*interface)\s+([A-Za-z_$][\w$]*))/g,
  )) {
    if (item[0] === '{') depth++;
    else if (item[0] === '}') depth--;
    else if (!depth && item[1] !== name)
      out = out.slice(0, item.index) + ' '.repeat(6) + out.slice(item.index + 6);
  }
  return out;
}
// The same source with the divisors written as a constant, or as a name, taken from a method.
function withoutConstants(text) {
  let out = '';
  let from = 0;
  for (const item of onlyCode(text).matchAll(
    /[/%]\s*(-?\s*(?:\d[\d_]*[lL]?|[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*))(?![\w$.]|\s*[([])/g,
  )) {
    const at = item.index + item[0].length - item[1].length;
    out += text.slice(from, at) + 'LabHere.divisor(' + item[1] + ')';
    from = at + item[1].length;
  }
  return out + text.slice(from);
}
function report(sources) {
  return diagnostics
    .filter(d => !OWN.test(d.file.split('/').at(-1)))
    .map(d => {
      const file = [...sources.keys()].find(path => path.split('/').at(-1) === d.file) ?? d.file;
      const line = sources.get(file)?.split('\n')[d.line - 1];
      if (
        shift &&
        d.file === shift.file &&
        d.line === shift.line &&
        d.column >= shift.from + shift.by + shift.more
      )
        d.column -= shift.by + shift.more;
      return (
        `${file}:${d.line}: ${d.severity}: ${returned(d.message)}` +
        (line === undefined ? '' : '\n' + line + (d.column > 0 ? '\n' + ' '.repeat(d.column - 1) + '^' : ''))
      );
    })
    .join('\n');
}
// Files of the program, in the form its library asks for: a first byte that says whether it went well.
function fileImports(files) {
  const good = bytes => {
    const out = new Uint8Array(bytes.length + 1);
    out.set(bytes, 1);
    return signed(out);
  };
  const bad = message => {
    const text = encoder.encode(message);
    const out = new Uint8Array(text.length + 1);
    out[0] = 1;
    out.set(text, 1);
    return signed(out);
  };
  const bytes = value =>
    value == null
      ? new Uint8Array(0)
      : new Uint8Array(value.buffer ?? value, value.byteOffset ?? 0, value.byteLength).slice();
  const path = value => decoder.decode(bytes(value)).replace(/^(?:\.\/|\/)+/, '');
  const held = new Map();
  const folders = new Set();
  let next = 0;
  const parent = name => name.split('/').slice(0, -1).join('/');
  const keep = name => {
    for (let at = parent(name); at; at = parent(at)) folders.add(at);
  };
  for (const name of files.keys()) keep(name);
  // The questions of LabFile, asked by opening a file that no project can contain.
  const answers = {
    lista: () =>
      [...folders]
        .map(name => '0 ' + name + '/')
        .concat([...files].map(([name, data]) => data.length + ' ' + name))
        .join('\n'),
    togli: name =>
      files.delete(name) ||
      (folders.has(name) &&
        ![...files.keys(), ...folders].some(other => other.startsWith(name + '/')) &&
        folders.delete(name))
        ? 'si'
        : 'no',
    crea: name =>
      !files.has(name) && (!parent(name) || folders.has(parent(name))) && folders.add(name) ? 'si' : 'no',
  };
  const hold = value => {
    held.set(++next, value);
    return next;
  };
  const open = (name, mode) => {
    const at = path(name);
    const how = decoder.decode(bytes(mode)) || 'read';
    const asked = /^\u0007(\w+) ?(.*)$/.exec(at);
    if (asked) return good(encoder.encode(answers[asked[1]]?.(asked[2].replaceAll('\u0001', '/')) ?? ''));
    return files.has(at)
      ? good(files.get(at))
      : how === 'read'
        ? bad('File not found: ' + at)
        : good(new Uint8Array(0));
  };
  const save = (name, data) => {
    keep(path(name));
    files.set(path(name), bytes(data));
    return good(new Uint8Array(0));
  };
  return {
    loadFileSystem: () => null,
    saveFileSystem() {},
    setActiveProgram() {},
    errorResult: bad,
    storeOperationBytes: value => hold(signed(bytes(value))),
    operationBytes: value => (typeof value === 'number' ? held.get(value) : signed(bytes(value))),
    operationByteLength: id => held.get(id)?.length ?? 0,
    operationByteAt: (id, i) => held.get(id)?.[i] ?? 0,
    releaseOperationBytes: id => {
      held.delete(id);
    },
    open,
    openAsyncStart: (id, name, mode) => {
      fileImports.complete?.(id, hold(open(name, mode)));
    },
    write: save,
    writeSync: (name, data) => hold(save(name, data)),
    close: (name, mode, data) => (data == null ? good(new Uint8Array(0)) : save(name, data)),
    closeSync: (name, mode, data) => hold(data == null ? good(new Uint8Array(0)) : save(name, data)),
    loadImageAsyncStart: id => fileImports.complete?.(id, hold(bad(it`non disponibile`))),
    loadFontAsyncStart: id => fileImports.complete?.(id, hold(bad(it`non disponibile`))),
  };
}

async function prepareCompiler() {
  compiler = (await loadJava(module)).exports.createCompiler();
  compiler.setSdk(sdk);
  compiler.setTeaVMClasslib(library);
  compiler.onDiagnostic(d => {
    const read = name => {
      try {
        const value = d[name];
        return typeof value === 'bigint' ? Number(value) : value;
      } catch {
        return undefined;
      }
    };
    if (diagnostics.length < 100)
      diagnostics.push({
        severity: String(read('severity') ?? 'error'),
        file: String(read('fileName') ?? ''),
        line: Number(read('lineNumber')) || 0,
        column: Number(read('columnNumber')) || 0,
        message: String(read('message') ?? ''),
      });
  });
}
// The classes of java-library.mjs, compiled before the program: javac would look for them among its files.
const made = new Map();
function libraryClasses(chosen) {
  const missing = [...chosen].filter(([path]) => !made.has(path));
  const classes = () => [...chosen.keys()].flatMap(path => made.get(path) ?? []);
  if (missing.length) {
    compiler.clearSourceFiles();
    compiler.clearOutputFiles();
    compiler.clearInputClassFiles();
    for (const [name, bytes] of classes()) compiler.addClassFile(name, signed(bytes));
    for (const [, { name, text }] of missing) compiler.addSourceFile(name + '.java', text);
    if (!compiler.compile())
      throw Error(
        it`Libreria del laboratorio: ` +
          diagnostics.map(d => d.file + ':' + d.line + ': ' + d.message).join('\n'),
      );
    for (const [path] of missing) made.set(path, []);
    for (const name of Array.from(compiler.listOutputFiles()))
      made
        .get(name.replace(/(?:\$[^/]*)?\.class$/, ''))
        ?.push([name, transformClass(new Uint8Array(compiler.getOutputFile(name)))]);
  }
  return classes();
}
// observed: the prepared texts, to be followed. check: only the messages of the compiler.
function build(sources, entry, { change = text => text, observed = null, check = false } = {}) {
  diagnostics = [];
  shift = null;
  const main = entryPoint(sources, entry);
  const texts = [...sources].map(([path, text]) => [
    path,
    everything(change(zeros(typedNulls(observed?.get(path) ?? wrapped(path, text, main?.wrap))))),
  ]);
  const codes = texts.map(([, text]) => onlyCode(text));
  const added = libraryFor(codes);
  const all = [...sources.values(), ...[...added.values()].map(({ text }) => text)].join('\n');
  const ready = libraryClasses(added);
  diagnostics = [];
  compiler.clearSourceFiles();
  compiler.clearOutputFiles();
  compiler.clearInputClassFiles();
  // The compiler compares the name of a public class with the whole path: it gets the last part only.
  texts.forEach(([path, text], i) => {
    const made = borrowed(text, codes[i], added);
    const name = path.split('/').at(-1);
    if (shift?.file === name)
      shift.more = made.split('\n')[shift.line - 1].length - text.split('\n')[shift.line - 1].length;
    compiler.addSourceFile(name, anyName(path, made));
  });
  for (const [name, bytes] of ready) compiler.addClassFile(name, signed(bytes));
  if (observed) for (const [path, text] of observer) compiler.addSourceFile(path, text);
  for (const [path, text] of Object.entries(SUPPORT_FILES))
    compiler.addSourceFile(
      path,
      observed && path === 'LabInput.java'
        ? text.replace('System.in.read()', 'labtrace.LabTrace.read()')
        : text,
    );
  const packs = [...new Set([...sources.values()].map(packageOf))];
  const from = (pack, path) => (pack && pack + '.') + path;
  for (const pack of packs) compiler.addSourceFile(from(pack, 'LabHere.java'), nearby(pack));
  for (const [path, [mention, text]] of Object.entries(ON_REQUEST))
    if (mention.test(all) && !sources.has(path))
      for (const pack of path.startsWith('Lab') ? [''] : packs)
        compiler.addSourceFile(from(pack, path), (pack && `package ${pack};`) + text);
  if (main) compiler.addSourceFile('LabMain.java', launcher(main.call, main.pack, added.has(THREADS)));
  if (!compiler.compile())
    return {
      messages:
        report(sources) ||
        it`La compilazione non è riuscita.\n` +
          diagnostics.map(d => d.file + ':' + d.line + ': ' + d.message).join('\n'),
    };
  if (!main)
    return {
      messages: it`Manca il metodo da cui comincia il programma: public static void main(String[] args).`,
    };
  const messages = report(sources);
  if (check) return { main, messages };
  for (const name of Array.from(compiler.listOutputFiles())) {
    if (!name.endsWith('.class') || OWN.test(name)) continue;
    compiler.addOutputClassFile(name, signed(transformClass(new Uint8Array(compiler.getOutputFile(name)))));
  }
  diagnostics = [];
  if (
    !compiler.generateWebAssembly({
      outputName: 'app',
      mainClass: [main.pack, 'LabMain'].filter(Boolean).join('.'),
      optimizationLevel: 'SIMPLE',
    })
  )
    return {
      messages:
        report(sources) ||
        diagnostics.map(d => d.message).join('\n') ||
        it`Il programma usa una parte di Java che il laboratorio non ha.`,
    };
  const module = new Uint8Array(compiler.getWebAssemblyOutputFile('app.wasm'));
  const wasm = namesInBytes(added.size ? returnedBytes(module) : module);
  if (!WebAssembly.validate(wasm, { builtins: ['js-string'] })) {
    let why = '';
    try {
      new WebAssembly.Module(wasm, { builtins: ['js-string'] });
    } catch (e) {
      why = ' ' + String(e.message).slice(0, 300);
    }
    throw Error(it`Il modulo generato non è valido.` + why);
  }
  return { wasm, messages };
}

// The compiled program, or only the messages of the compiler. ask(): one of the ways to call build.
async function compile(sources, entry, options = {}) {
  if (!compiler) await prepareCompiler();
  try {
    try {
      return build(sources, entry, options);
    } catch (e) {
      if (!/divide|unrepresentable|integer overflow/.test(String(e?.message))) throw e;
      await prepareCompiler();
      return build(sources, entry, { ...options, change: withoutConstants });
    }
  } catch (e) {
    // A compiler stopped halfway keeps traces of the program: the next one gets a new compiler.
    compiler = null;
    return {
      messages:
        it`Il compilatore del laboratorio non riesce a tradurre questo programma, che in un ambiente Java completo potrebbe essere corretto. Prova a semplificare l’ultima parte modificata.\n` +
        String(e?.message ?? e).slice(0, 400),
    };
  }
}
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
// The positions in the text of the user, where the class added around a program without one is not there.
function unshifted(program, path, shift) {
  const back = (line, column) =>
    line === shift.line && column + 1 >= shift.from + shift.by ? column - shift.by : column;
  const place = (item, own) =>
    own === path
      ? [item[0], item[1], back(item[1], item[2]), item[3], back(item[3], item[4]), ...item.slice(5)]
      : item;
  return {
    ...program,
    statements: program.statements.map(item => place(item, item[0])),
    nodes: program.nodes.map(item => place(item, program.statements[item[0]][0])),
  };
}
// The program with the calls that tell its steps, or why it cannot be followed.
async function prepare(sources, entry, { main, shift }) {
  const reason = [...sources.values()].map(text => unfollowable(onlyCode(text))).find(Boolean);
  if (reason) return { reason };
  observer ??= await Promise.all(
    [
      ['LabTrace.java', 'observe.java'],
      ['LabShown.java', ''],
    ].map(async ([path, name]) => {
      if (!name) return [path, 'package labtrace; public interface LabShown { void lab$show(); }'];
      const answer = await fetch(new URL(name, import.meta.url).href);
      if (!answer.ok) throw Error(it`File del motore non raggiungibile: ` + name);
      return [path, worded(name, await answer.text())];
    }),
  );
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
    ]);
    progress(it`Preparazione del compilatore`);
    const extended = (name, bytes) => {
      const methods = [...(DECLARED[name] ?? []), ...(MORE[name.slice(0, -6)] ?? [])];
      return methods.length ? transformClass(bytes, { instrument: false, addMethods: methods }) : null;
    };
    sdk = signed(
      await transformArchive(
        declarations,
        extended,
        Object.values(ADDED).map(([name, ...rest]) => [name + '.class', declareClass(name, ...rest)]),
      ),
    );
    library = signed(classes);
    try {
      module = (await loadJava(wasm)).module;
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
    for (const name of Array.from(compiler.listOutputFiles())) {
      const known =
        name.endsWith('.class') &&
        !OWN.test(name) &&
        instructions(new Uint8Array(compiler.getOutputFile(name)), find);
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
      const ready = await prepare(sources, entry, { main: made.main, shift });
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
