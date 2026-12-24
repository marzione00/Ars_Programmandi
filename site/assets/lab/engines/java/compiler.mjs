// The compiler: from the sources of a program to a module of WebAssembly, or to the messages of javac.
import { it } from '../../../common/i18n.mjs';
import { THREADS, borrowed, libraryFor, returned, returnedBytes } from './library.mjs';
import { loadJava, namesInBytes } from './runtime.mjs';
import {
  anyName,
  entryPoint,
  everything,
  onlyCode,
  packageOf,
  typedNulls,
  withoutConstants,
  wrapped,
  zeros,
} from './source.mjs';
import { java } from './state.mjs';
import { launcher, nearby, requested, supportFiles } from './support.mjs';
import { transformClass } from './transform.mjs';

export const signed = bytes => new Int8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
export const OWN =
  /^(?:[\w$]+\/)*Lab(?:Runtime|Here|Thread|Random|Input|Scanner|Files?|Main|Math|Format|Console|Terminal|OutputStreamWriter|PrintWriter|StringJoiner|Trace|Shown|More|Root|\w+Exception)\b|^labtrace\//;
let diagnostics = [];
// Declarations that javac needs for methods of Java that TeaVM does not have: the calls go to the classes
// of sources/support. 0x0109: public static native; 0x0101: public native.
const TEXT = 'Ljava/lang/String;';
export const DECLARED = {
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
function report(sources) {
  return diagnostics
    .filter(d => !OWN.test(d.file.split('/').at(-1)))
    .map(d => {
      const file = [...sources.keys()].find(path => path.split('/').at(-1) === d.file) ?? d.file;
      const line = sources.get(file)?.split('\n')[d.line - 1];
      if (
        java.shift &&
        d.file === java.shift.file &&
        d.line === java.shift.line &&
        d.column >= java.shift.from + java.shift.by + java.shift.more
      )
        d.column -= java.shift.by + java.shift.more;
      return (
        `${file}:${d.line}: ${d.severity}: ${returned(d.message)}` +
        (line === undefined ? '' : '\n' + line + (d.column > 0 ? '\n' + ' '.repeat(d.column - 1) + '^' : ''))
      );
    })
    .join('\n');
}

export async function prepareCompiler() {
  java.compiler = (await loadJava(java.module)).exports.createCompiler();
  java.compiler.setSdk(java.sdk);
  java.compiler.setTeaVMClasslib(java.library);
  java.compiler.onDiagnostic(d => {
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
// The classes of library.mjs, compiled before the program: javac would look for them among its files.
const made = new Map();
function libraryClasses(chosen) {
  const missing = [...chosen].filter(([path]) => !made.has(path));
  const classes = () => [...chosen.keys()].flatMap(path => made.get(path) ?? []);
  if (missing.length) {
    java.compiler.clearSourceFiles();
    java.compiler.clearOutputFiles();
    java.compiler.clearInputClassFiles();
    for (const [name, bytes] of classes()) java.compiler.addClassFile(name, signed(bytes));
    for (const [, { name, text }] of missing) java.compiler.addSourceFile(name + '.java', text);
    if (!java.compiler.compile())
      throw Error(
        it`Libreria del laboratorio: ` +
          diagnostics.map(d => d.file + ':' + d.line + ': ' + d.message).join('\n'),
      );
    for (const [path] of missing) made.set(path, []);
    for (const name of Array.from(java.compiler.listOutputFiles()))
      made
        .get(name.replace(/(?:\$[^/]*)?\.class$/, ''))
        ?.push([name, transformClass(new Uint8Array(java.compiler.getOutputFile(name)))]);
  }
  return classes();
}
// observed: the prepared texts, to be followed. check: only the messages of the compiler.
function build(sources, entry, { change = text => text, observed = null, check = false } = {}) {
  diagnostics = [];
  java.shift = null;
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
  java.compiler.clearSourceFiles();
  java.compiler.clearOutputFiles();
  java.compiler.clearInputClassFiles();
  // The compiler compares the name of a public class with the whole path: it gets the last part only.
  texts.forEach(([path, text], i) => {
    const made = borrowed(text, codes[i], added);
    const name = path.split('/').at(-1);
    if (java.shift?.file === name)
      java.shift.more =
        made.split('\n')[java.shift.line - 1].length - text.split('\n')[java.shift.line - 1].length;
    java.compiler.addSourceFile(name, anyName(path, made));
  });
  for (const [name, bytes] of ready) java.compiler.addClassFile(name, signed(bytes));
  if (observed) for (const [path, text] of java.observer) java.compiler.addSourceFile(path, text);
  for (const [path, text] of supportFiles())
    java.compiler.addSourceFile(
      path,
      observed && path === 'LabInput.java'
        ? text.replace('System.in.read()', 'labtrace.LabTrace.read()')
        : text,
    );
  const packs = [...new Set([...sources.values()].map(packageOf))];
  const from = (pack, path) => (pack && pack + '.') + path;
  for (const pack of packs) java.compiler.addSourceFile(from(pack, 'LabHere.java'), nearby(pack));
  for (const [path, text] of requested(all))
    if (!sources.has(path))
      for (const pack of path.startsWith('Lab') ? [''] : packs)
        java.compiler.addSourceFile(from(pack, path), (pack && `package ${pack};`) + text);
  if (main) java.compiler.addSourceFile('LabMain.java', launcher(main.call, main.pack, added.has(THREADS)));
  if (!java.compiler.compile())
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
  for (const name of Array.from(java.compiler.listOutputFiles())) {
    if (!name.endsWith('.class') || OWN.test(name)) continue;
    java.compiler.addOutputClassFile(
      name,
      signed(transformClass(new Uint8Array(java.compiler.getOutputFile(name)))),
    );
  }
  diagnostics = [];
  if (
    !java.compiler.generateWebAssembly({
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
  const module = new Uint8Array(java.compiler.getWebAssemblyOutputFile('app.wasm'));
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
export async function compile(sources, entry, options = {}) {
  if (!java.compiler) await prepareCompiler();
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
    java.compiler = null;
    return {
      messages:
        it`Il compilatore del laboratorio non riesce a tradurre questo programma, che in un ambiente Java completo potrebbe essere corretto. Prova a semplificare l’ultima parte modificata.\n` +
        String(e?.message ?? e).slice(0, 400),
    };
  }
}
