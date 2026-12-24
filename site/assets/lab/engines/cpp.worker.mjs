// C++: Clang and its linker, compiled to WebAssembly, build a program that runs on the WASI layer.
import { it } from '../../i18n.mjs';
import { worded } from './words.mjs';
import {
  serve,
  asset,
  route,
  vendor,
  progress,
  Output,
  Tape,
  NeedInput,
  OutputLimit,
} from './worker-host.mjs';
import { Wasi } from './wasi.mjs';
import { FLAGS } from './cpp-flags.mjs';
import { prepare, Watcher, Enough } from './cpp-trace.mjs';
import { instructions } from './cpp-code.mjs';
import { halfway, unfollowed } from './gently.mjs';
import { bare } from '../highlight.mjs';

const FILES = {
  'llvm.core.wasm': it`il compilatore`,
  'llvm.core2.wasm': '',
  'llvm.core3.wasm': '',
  'llvm.core4.wasm': '',
  'llvm-resources.tar': it`la libreria standard`,
};
for (const [name, label] of Object.entries(FILES)) {
  route('clang/' + name, async () => {
    const bytes = await asset('clang/' + name + '.gz', label);
    return new Response(bytes, {
      headers: {
        'content-type': name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream',
        'content-length': String(bytes.length),
      },
    });
  });
}
const SOURCE = /\.(?:cpp|cc|cxx)$/i;
const HEADER = /\.(?:h|hpp|hh|inl)$/i;
// Names that only the prepared headers bring in: with one of these messages the program is compiled
// again reading its own #include lines, so that the answer is the one of an ordinary compiler.
const DOUBTFUL =
  /ambiguous|redefinition of|conflicting types|different kind of symbol|note: (?:previous|candidate|declared|target)[^\n]*|\/usr\/include/;
const CLEAR =
  /error: (?:unknown type name|no template named|use of undeclared identifier) '[^\n]*did you mean 'std::/;
const decoder = new TextDecoder();
// followed: the last program prepared to be followed, which is recorded again when the execution goes on.
let clang;
let library;
let observer;
let followed;

// Programs written for GCC. EVERYTHING: its header with the whole library. OLDER: names that the standard has taken
// away and GCC still has, such as random_shuffle and auto_ptr, and those that it defines by itself, such as uint; the
// headers already analysed do not have them, so the program is compiled without.
const EVERYTHING =
  'algorithm any array atomic barrier bit bitset cassert cctype cerrno cfenv cfloat charconv chrono cinttypes climits clocale cmath codecvt compare complex concepts coroutine cstdarg cstddef cstdint cstdio cstdlib cstring ctime cwchar cwctype deque exception expected filesystem format forward_list fstream functional initializer_list iomanip ios iosfwd iostream istream iterator limits list locale map mdspan memory memory_resource numbers numeric optional ostream print queue random ranges ratio regex scoped_allocator set source_location span sstream stack stdexcept streambuf string string_view system_error tuple type_traits typeindex typeinfo unordered_map unordered_set utility valarray variant vector version'
    .split(' ')
    .map(name => `#include <${name}>\n`)
    .join('');
const WHOLE = ['-idirafter', 'lab/gcc'];
const OLDER = [
  '-D_GNU_SOURCE',
  '-include',
  'sys/types.h',
  ...[
    '17_REMOVED_AUTO_PTR',
    '17_REMOVED_BINDERS',
    '17_REMOVED_RANDOM_SHUFFLE',
    '17_REMOVED_UNARY_BINARY_FUNCTION',
    '17_REMOVED_UNEXPECTED_FUNCTIONS',
    '20_REMOVED_BINDER_TYPEDEFS',
    '20_REMOVED_NEGATORS',
    '20_REMOVED_RAW_STORAGE_ITERATOR',
    '20_REMOVED_SHARED_PTR_UNIQUE',
    '20_REMOVED_TEMPORARY_BUFFER',
    '20_REMOVED_TYPE_TRAITS',
    '20_REMOVED_UNCAUGHT_EXCEPTION',
  ].map(name => '-D_LIBCPP_ENABLE_CXX' + name),
  '-Wno-error=register',
  '-Wno-error=dynamic-exception-spec',
];
const OLD =
  /error: (?:(?:no (?:type|template|member) named|use of undeclared identifier|unknown type name|no template named) '(?:std::)?(?:random_shuffle|auto_ptr|bind1st|bind2nd|binder1st|binder2nd|ptr_fun|mem_fun|mem_fun_ref|unary_function|binary_function|not1|not2|unary_negate|binary_negate|raw_storage_iterator|get_temporary_buffer|result_of|is_pod|uncaught_exception|set_unexpected|unexpected|uint|ulong|ushort|uint_t)'|ISO C\+\+17 does not allow (?:'register'|dynamic exception))/;
// target: the file to make; without it the compiler writes its answer, which is text.
async function call(files, sources, options, target, limit = Infinity) {
  const messages = [];
  const parts = [];
  let size = 0;
  try {
    const built = await clang(
      [
        'clang++',
        ...sources.map(path => (path.startsWith('-') ? './' + path : path)),
        ...(target ? ['-o', target] : []),
        ...FLAGS,
        ...options,
      ],
      { ...tree(files), lab: library },
      {
        stderr: bytes => {
          if (bytes) messages.push(decoder.decode(bytes));
        },
        stdout: bytes => {
          if (bytes) {
            size += bytes.length;
            if (size > limit) throw new OutputLimit();
            parts.push(bytes);
          }
        },
        fetchProgress: () => {},
      },
    );
    return {
      built: built?.[target],
      text: target ? '' : await new Blob(parts).text(),
      messages: messages.join(''),
    };
  } catch (error) {
    if (error.code === undefined && !(error instanceof OutputLimit)) throw error;
    return { built: null, text: '', messages: messages.join('') };
  }
}
const LINK = [
  '-Llab',
  'lab/lab-runtime.o',
  '-Wl,--wrap=__main_void',
  '-Wl,-z,stack-size=1048576',
  '-Wl,--stack-first',
];
const PREPARED = ['-include-pch', 'lab/lab.pch'];
async function compile(files, sources, prepared, extra = []) {
  const { built, messages } = await call(
    files,
    sources,
    [
      ...extra,
      '-Wall',
      '-Wextra',
      '-Wno-deprecated-declarations',
      '-ferror-limit=6',
      ...LINK,
      ...(prepared ? PREPARED : []),
    ],
    'programma.wasm',
  );
  return { wasm: built, messages };
}
// The sources of the project as the compiler expects them: folders inside folders.
function tree(files) {
  const out = {};
  for (const [path, bytes] of files) {
    if (!SOURCE.test(path) && !HEADER.test(path) && !path.startsWith('lab_')) continue;
    const parts = path.split('/');
    let at = out;
    for (const part of parts.slice(0, -1)) at = at[part] ??= {};
    at[parts.at(-1)] = bytes;
  }
  return out;
}

// Every source of the project is compiled, unless two of them define main: then only the open one.
async function make({ files, entry, only }) {
  progress(it`Compilazione`);
  const list = [...files].map(([path]) => path).filter(path => SOURCE.test(path));
  const text = path => bare(decoder.decode(files.find(([p]) => p === path)[1]), 'cpp');
  const mains = list.filter(path => /\bmain\s*\(/.test(text(path)));
  const sources =
    only ?? (mains.length > 1 ? list.filter(path => path === entry || !mains.includes(path)) : list);
  let extra = files.some(
    ([path]) => (SOURCE.test(path) || HEADER.test(path)) && /<bits\/stdc\+\+\.h>/.test(text(path)),
  )
    ? WHOLE
    : [];
  let result = await compile(files, sources, true, extra);
  let prepared = true;
  if (!result.wasm && OLD.test(result.messages)) {
    prepared = false;
    extra = [...extra, ...OLDER];
    result = await compile(files, sources, false, extra);
  } else if (!result.wasm && DOUBTFUL.test(result.messages) && !CLEAR.test(result.messages)) {
    prepared = false;
    result = await compile(files, sources, false, extra);
  }
  let { wasm, messages } = result;
  // Without main the linker says nothing and the program stops at once.
  if (wasm && !mains.length && !list.some(path => /\bmain\b/.test(text(path)))) {
    wasm = null;
    messages = it`Manca la funzione da cui comincia il programma: int main().\n` + messages;
  }
  return { wasm, messages, sources, prepared, extra };
}
// watch(wasi, output): who follows the program while it runs, if anyone does.
async function execute(wasm, { files, entry, input = '', closed = false, tape: recorded }, watch) {
  progress(it`In esecuzione`);
  const tape = new Tape(recorded);
  const output = new Output();
  const began = performance.now();
  const bytes = new TextEncoder().encode(input);
  const encoder = new TextEncoder();
  let at = 0;
  let watcher = null;
  const project = new Map(files.map(([path, data]) => [path, data]));
  const before = new Map(project);
  const wasi = new Wasi({
    files: project,
    args: [entry.replace(/\.\w+$/, '')],
    tape,
    write: (stream, part) =>
      output.bytes(
        stream,
        watcher && stream === 'err' ? encoder.encode(watcher.message(decoder.decode(part))) : part,
      ),
    read: max => {
      if (at >= bytes.length) {
        if (closed) return new Uint8Array(0);
        watcher?.asks();
        throw new NeedInput();
      }
      const line = bytes.indexOf(10, at);
      const end = Math.min(at + max, line < 0 ? bytes.length : line + 1);
      const part = bytes.subarray(at, end);
      at = end;
      return part;
    },
  });
  watcher = watch?.(wasi, output) ?? null;
  let status = 'ok';
  let exit = 0;
  let error = '';
  try {
    exit = await wasi.run(await WebAssembly.compile(wasm), watcher?.imports(), watcher);
    if (exit === 134) status = 'error';
  } catch (e) {
    if (e instanceof NeedInput) {
      status = 'input';
    } else if (e instanceof Enough) {
      status = 'oltre';
    } else if (
      e instanceof OutputLimit ||
      e instanceof WebAssembly.RuntimeError ||
      e instanceof RangeError ||
      e instanceof WebAssembly.Exception
    ) {
      status = e instanceof OutputLimit ? 'limit' : 'error';
      exit = 139;
      error =
        e.message === 'unreachable'
          ? it`Il programma ha interrotto se stesso, con abort() o con una condizione assert falsa.`
          : e.message;
    } else {
      throw e;
    }
  } finally {
    output.flush();
  }
  const more = status === 'input' || status === 'oltre';
  const changed = [...project].filter(([path, data]) => before.get(path) !== data);
  const removed = [...before.keys()].filter(path => !project.has(path));
  return {
    status,
    exit,
    error,
    tape: more ? tape.saved() : undefined,
    changed: more ? [] : changed,
    removed: more ? [] : removed,
    milliseconds: performance.now() - began,
    watcher,
  };
}
const same = (a, b) =>
  a.length === b.length &&
  a.every(
    ([path, bytes], i) =>
      path === b[i][0] && bytes.length === b[i][1].length && bytes.every((byte, k) => byte === b[i][1][k]),
  );

serve({
  async start() {
    if (typeof DecompressionStream !== 'function')
      throw Error(
        it`Questo browser non sa leggere i file compressi del compilatore. Aggiornalo per usare C++.`,
      );
    const [{ runClang }, ...parts] = await Promise.all([
      import(vendor('clang/bundle.js')),
      ...['libc++.a', 'libc++abi.a', 'lab-runtime.o'].map(name => asset('clang/' + name + '.gz')),
      asset('clang/lab.pch.gz', it`le intestazioni`),
      asset('clang/lab.h'),
    ]);
    clang = runClang;
    library = {
      'libc++.a': parts[0],
      'libc++abi.a': parts[1],
      'lab-runtime.o': parts[2],
      'lab.pch': parts[3],
      'lab.h': parts[4],
      gcc: { bits: { 'stdc++.h': new TextEncoder().encode(EVERYTHING) } },
    };
    progress(it`Preparazione del compilatore`);
    const first = await compile([['prova.cpp', 'int main(){}']], ['prova.cpp'], false);
    if (!first.wasm)
      throw Error(it`Il compilatore non ha superato la prova iniziale. ` + first.messages.slice(0, 300));
    return { version: 'Clang 22 · C++23' };
  },
  async run(request) {
    const started = performance.now();
    const { build, keep = false } = request;
    let wasm = build;
    let messages = '';
    if (!wasm) {
      ({ wasm, messages } = await make(request));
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
  // The instructions that the compiler makes of each line, without running anything. The checks that the
  // laboratory adds to the programs are left out: the prepared headers are the same all the same.
  async translate({ files, entry }) {
    const made =
      followed?.entry === entry && same(followed.files, files) ? followed.made : await make({ files, entry });
    const code = [];
    const paths = files.map(([path]) => path);
    if (!made.wasm) return { code };
    progress(it`Traduzione`);
    for (const path of made.sources) {
      const { text } = await call(
        files,
        [path],
        [
          ...made.extra,
          '-S',
          '-o',
          '-',
          '-g',
          '-w',
          '-fno-sanitize=all',
          ...(made.prepared ? ['-Xclang', '-fno-validate-pch', ...PREPARED] : []),
        ],
        undefined,
        64 << 20,
      );
      code.push(...instructions(text, paths));
    }
    return { code };
  },
  // The same run, with the state after every step from the number `first` on, or from the first breakpoint.
  async trace(request) {
    const { files, entry, first = 0, stops = [] } = request;
    if (!followed || followed.entry !== entry || !same(followed.files, files)) {
      followed = null;
      const made = await make(request);
      if (!made.wasm) return { status: 'compile', messages: made.messages };
      progress(it`Preparazione del rallentatore`);
      observer ??= await Promise.all(
        ['observe.h', 'observe-memory.cpp'].map(async name => {
          const answer = await fetch(new URL(name, import.meta.url).href);
          if (!answer.ok) throw Error(it`File del motore non raggiungibile: ` + name);
          return worded(name, await answer.text());
        }),
      );
      const compiler = (sources, list, options, target) =>
        call(
          list,
          sources,
          [
            ...made.extra,
            ...options,
            ...(target === 'programma.wasm' ? LINK : []),
            ...(!made.prepared || options.includes('-include-pch') ? [] : PREPARED),
          ],
          target,
          48 << 20,
        );
      const ready = await prepare({
        files: files.filter(([path]) => SOURCE.test(path) || HEADER.test(path)),
        sources: made.sources,
        compile: compiler,
        known: made.prepared ? decoder.decode(library['lab.h']) : '',
        header: observer[0],
        memory: observer[1],
      });
      followed = { files, entry, made, ready };
    }
    const { made, ready } = followed;
    if (!ready.wasm) {
      const { watcher, ...result } = await execute(made.wasm, request);
      void watcher;
      return {
        ...result,
        messages: made.messages,
        recording: null,
        note: unfollowed(ready.reason),
        refused: ready.refused,
      };
    }
    const { watcher, ...result } = await execute(
      ready.wasm,
      request,
      (wasi, output) => new Watcher(ready.program, { first, stops, written: () => output.written, wasi }),
    );
    if (result.status !== 'oltre' && result.status !== 'input')
      watcher.finish(result.status === 'error' ? result.error || it`il programma si è interrotto` : '');
    return {
      ...result,
      messages: made.messages,
      recording: watcher.report(),
      note: halfway(ready.program.left),
    };
  },
});
