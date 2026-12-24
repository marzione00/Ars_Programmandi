// Python: CPython compiled to WebAssembly (Pyodide). Its access to JavaScript is an empty object.
import { it } from '../../i18n.mjs';
import { worded } from './words.mjs';
import {
  serve,
  asset,
  route,
  vendor,
  permit,
  progress,
  image,
  Output,
  Tape,
  OutputLimit,
} from './worker-host.mjs';

const NUMPY = 'pyodide/numpy-2.6.0rc1-cp314-cp314-pyemscripten_2026_0_wasm32.whl';
export const REPOSITORY = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
let python;
let session;
let scope;
let output = new Output();
let tape = new Tape();
let packages;
const interrupt = new Uint8Array(1);
let observe;
let bytecode;

route(
  'pyodide/pyodide.asm.wasm',
  async () =>
    new Response(await asset('pyodide/pyodide.asm.wasm', it`l’interprete`), {
      headers: { 'content-type': 'application/wasm' },
    }),
);
route(
  'pyodide/python_stdlib.zip',
  async () => new Response(await asset('pyodide/python_stdlib.zip', it`la libreria standard`)),
);
permit(REPOSITORY);
// Times and random numbers come from the tape, so that a program that waits for input can run again.
const now = Date.now.bind(Date);
const elapsed = performance.now.bind(performance);
const fill = crypto.getRandomValues.bind(crypto);
let recording = false;
Date.now = () => (recording ? tape.now() : now());
Object.defineProperty(performance, 'now', {
  value: () => (recording ? tape.now() - performance.timeOrigin : elapsed()),
});
crypto.getRandomValues = target =>
  recording
    ? (tape.fill(new Uint8Array(target.buffer, target.byteOffset, target.byteLength)), target)
    : fill(target);

const list = value => {
  const out = value.toJs({ create_proxies: false });
  value.destroy();
  return out;
};
function write(stream) {
  return bytes => {
    try {
      output.bytes(stream, bytes);
    } catch (error) {
      if (!(error instanceof OutputLimit)) throw error;
      interrupt[0] = 2;
    }
    return bytes.length;
  };
}

function program({ files, entry }) {
  const source = files.find(([path]) => path === entry);
  if (!source) throw Error(it`Il file da eseguire non esiste più.`);
  return new TextDecoder().decode(source[1]);
}
async function work({ files, input = '', closed = false, tape: recorded, code = '' }, action) {
  tape = new Tape(recorded);
  output = new Output();
  interrupt[0] = 0;
  const bytes = python.toPy(files.map(([path, data]) => [path, data]));
  session.put_files(bytes);
  bytes.destroy();
  session.input = input;
  session.position = 0;
  session.closed = closed;
  await loadBundled(files, code);
  session.again = Boolean(recorded);
  const started = elapsed();
  recording = true;
  let status;
  let exit;
  let missing;
  try {
    [status, exit, missing] = list(action());
  } catch (error) {
    return broken(error, started);
  } finally {
    recording = false;
    interrupt[0] = 0;
    output.flush();
  }
  const milliseconds = elapsed() - started;
  if (status === 'input') return { status, tape: tape.saved(), changed: [], removed: [] };
  const [changed, removed] = list(session.changed());
  let variables = [];
  try {
    variables = list(session.variables());
  } catch (error) {
    return { ...broken(error, started), changed, removed };
  }
  return {
    status,
    exit,
    error:
      status === 'limit'
        ? it`Il programma ha scritto più di un milione di caratteri ed è stato fermato.`
        : '',
    missing: missing && packages[missing] ? missing : '',
    changed: changed.map(([path, data]) => [path, data]),
    removed,
    variables,
    milliseconds,
  };
}
// The interpreter itself has stopped, as when a method calls itself through str() or repr() without end:
// no program can run in it any more, so the page prepares another one.
function broken(error, started) {
  const deep = /call stack|recursion/i.test(String(error?.message ?? error));
  return {
    status: 'error',
    exit: 1,
    broken: true,
    milliseconds: elapsed() - started,
    changed: [],
    removed: [],
    variables: [],
    missing: '',
    error:
      (deep
        ? it`RecursionError: il programma ha esaurito lo spazio delle chiamate.`
        : it`L’interprete si è interrotto: ` + String(error?.message ?? error).slice(0, 300)) +
      it` Alla prossima esecuzione Python riparte da capo.`,
  };
}
// NumPy is part of the site: it is loaded the first time a program mentions it.
async function loadBundled(files, code = '') {
  if (python.loadedPackages.numpy) return;
  const decoder = new TextDecoder();
  if (
    !/(?:^|[;:])[ \t]*(?:from[ \t]+numpy\b|import[ \t][^\n;#]*\bnumpy\b)/m.test(
      code +
        '\n' +
        files
          .filter(([path]) => /\.py$/.test(path))
          .map(([, data]) => decoder.decode(data))
          .join('\n'),
    )
  )
    return;
  progress('NumPy');
  await python.loadPackage(vendor(NUMPY), {
    checkIntegrity: false,
    messageCallback() {},
    errorCallback() {},
  });
}

serve({
  async start() {
    const base = vendor('pyodide/');
    const { loadPyodide } = await import(base + 'pyodide.mjs');
    python = await loadPyodide({
      indexURL: base,
      jsglobals: Object.freeze(Object.create(null)),
      packageBaseUrl: REPOSITORY,
      env: { HOME: '/progetto' },
    });
    python.setStdout({ write: write('out'), isatty: false });
    python.setStderr({ write: write('err'), isatty: false });
    python.setInterruptBuffer(interrupt);
    const lock = JSON.parse(new TextDecoder().decode(await asset('pyodide/pyodide-lock.json')));
    packages = Object.fromEntries(
      Object.entries(lock.packages).flatMap(([key, item]) => [
        [key, key],
        ...item.imports.map(name => [name.split('.')[0], key]),
      ]),
    );
    const source = await own('lab.py');
    scope = python.toPy({ __name__: 'laboratorio' });
    python.runPython(source, { globals: scope, filename: '<laboratorio>' });
    session = scope.get('session');
    session.written = () => output.written;
    session.image = png => {
      const bytes = png.toJs();
      png.destroy();
      image(bytes);
    };
    return {
      version:
        'Python ' + python.runPython('import sys; sys.version.split()[0]') + ' · Pyodide ' + python.version,
      packages,
    };
  },
  async run(request) {
    return work(request, () => session.script(request.entry, program(request)));
  },
  // The same run, with the state after every step from the number `first` on, or from the first of the
  // lines in `stops` that the program meets after it.
  async trace(request) {
    const text = program(request);
    const first = Number(request.first) || 0;
    const stops = (request.stops ?? []).map(([path, line]) => [String(path), Number(line)]);
    if (!observe) {
      python.runPython(await own('observe.py'), { globals: scope, filename: '<laboratorio>' });
      observe = scope.get('observe');
    }
    let recording = '';
    const result = await work(request, () => {
      const places = python.toPy(stops);
      try {
        const outcome = observe(request.entry, text, first, places);
        const [status, exit, missing] = outcome;
        recording = outcome.get(3);
        outcome.destroy();
        return python.toPy([status, exit, missing]);
      } finally {
        places.destroy();
      }
    });
    return { ...result, recording: recording ? JSON.parse(recording) : null };
  },
  async translate({ files }) {
    if (!bytecode) {
      python.runPython(await own('bytecode.py'), { globals: scope, filename: '<laboratorio>' });
      bytecode = scope.get('bytecode');
    }
    const decoder = new TextDecoder();
    const sources = python.toPy(
      files.filter(([path]) => /\.py$/.test(path)).map(([path, data]) => [path, decoder.decode(data)]),
    );
    try {
      return { code: JSON.parse(bytecode(sources)) };
    } finally {
      sources.destroy();
    }
  },
  evaluate(request) {
    return work(request, () => session.console(request.code));
  },
  // A package of the distribution of Pyodide, with its dependencies. The file names and their SHA-256
  // are those of the lock file that comes with the site.
  async install({ name }) {
    const key = packages[name];
    if (!key) throw Error(it`Il pacchetto «` + name + it`» non è disponibile per Python nel browser.`);
    if (['matplotlib', 'pandas', 'scipy', 'scikit-learn'].includes(key))
      await loadBundled([], 'import numpy');
    const problems = [];
    progress(it`Pacchetto ` + key);
    await python.loadPackage(key, {
      messageCallback(text) {
        progress(String(text).slice(0, 200));
      },
      errorCallback(text) {
        problems.push(String(text));
      },
    });
    if (!python.loadedPackages[key])
      throw Error(
        it`Il pacchetto «` +
          name +
          it`» non è stato scaricato. ` +
          (/Failed to fetch|NetworkError|Load failed/.test(problems.join(' '))
            ? it`La distribuzione di Pyodide non è raggiungibile: controlla la connessione e riprova.`
            : problems.join(' ').slice(0, 300)),
      );
    return { name: key };
  },
});
async function own(name) {
  const answer = await fetch(new URL(name, import.meta.url).href);
  if (!answer.ok) throw Error(it`File del motore non raggiungibile: ` + name);
  return worded(name, await answer.text());
}
