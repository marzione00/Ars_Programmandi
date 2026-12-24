// R: the webR engine of the site, driven as the other engines of the laboratory: a run begins from the first line of
// the program with an empty workspace, and what it prints arrives while it is printed.
//
// webR starts its own worker. Only the confined one of the site can start, assets/r-worker.js, which narrows what R
// can reach before the engine runs.
import { LANG, it } from '../../i18n.mjs';
import { worded } from './words.mjs';
import { ROOT as OLD, BASE, rQuote } from '../../core.mjs';
import { Stopped } from './worker-engine.mjs';
import { ScriptRecording } from '../trace/r.mjs';

const ROOT = '/progetto';
const LIMIT = 1 << 20;
const LINE = 16;
const PLOTS = 40;
const text = value => (typeof value === 'string' ? value : '');
const WIDTH = 560;
const HEIGHT = 420;
// webR would hold what R prints until the end, and turn messages into its own objects: here they go straight on.
const PLAIN = {
  captureStreams: false,
  captureConditions: false,
  captureGraphics: false,
  withAutoprint: false,
  withHandlers: false,
};
const MISSING = it`Il motore di R ha bisogno di file che non riesce a scaricare. Controlla la rete e riprova.`;
let started = null;
// What webR asks for is replaced by the confined worker; any other worker is refused.
{
  const Native = globalThis.Worker;
  const engine = new URL('webr-worker.js', BASE).href;
  const confined = new URL('../../r-worker.js', import.meta.url).href;
  if (Native) {
    globalThis.Worker = class extends Native {
      constructor(url, options) {
        if (String(url) !== engine)
          throw new DOMException(it`Il laboratorio di R avvia soltanto il proprio motore.`, 'SecurityError');
        super(confined, { ...options, name: LANG });
        started = this;
        // The addresses R was not allowed to reach: webR never sees these messages.
        this.refused = new Set();
        this.addEventListener('message', event => {
          if (event.data?.type !== 'lab-r-refused') return;
          event.stopImmediatePropagation();
          if (this.refused.size < 4) this.refused.add(text(event.data.site));
        });
      }
    };
  }
}
async function own(name) {
  const answer = await fetch(new URL(name, import.meta.url).href);
  if (!answer.ok) throw Error(it`File del motore non raggiungibile: ` + name);
  return worded(name, await answer.text());
}
// What the page says when the engine itself stops.
const broken = error => {
  const said = String(error?.message ?? error).slice(0, 300);
  return /call stack/i.test(said) ? it`troppe chiamate una dentro l’altra.` : said.replace(/[^.!?]$/, '$&.');
};
const ask = (r, kind, code) => r[kind === 'void' ? 'evalRVoid' : 'evalRString'](code, PLAIN);
const mark = () =>
  [...crypto.getRandomValues(new Uint8Array(9))].map(n => n.toString(36).padStart(2, '0')).join('') + ':';
const vector = (items, write) => (items.length ? `c(${items.map(write).join(',')})` : 'character()');

export class REngine {
  #r = null;
  #worker = null;
  #ready = null;
  #pending = null;
  #abandon = null;
  #observer = false;
  #translator = false;
  #stamps = new Map();
  #sheet = null;
  #figures = 0;
  #hidden = false;
  #queue = [];
  #timer = 0;
  constructor() {
    this.version = '';
  }
  get running() {
    return ['run', 'trace'].includes(this.#pending?.type);
  }
  get started() {
    return Boolean(this.#ready);
  }
  start(handlers = {}) {
    if (this.#ready) return this.#ready;
    const stopped = new Promise((_, reject) => {
      this.#abandon = reject;
    });
    stopped.catch(() => {});
    const attempt = this.#boot(handlers);
    attempt.catch(() => {});
    this.#ready = Promise.race([attempt, stopped]).then(() => this);
    this.#ready.catch(() => this.stop());
    return this.#ready;
  }
  async #boot({ progress }) {
    progress?.({ label: it`Primo avvio: scarico il motore di R, circa 26 MB` });
    const { WebR, ChannelType } = await import(BASE + 'webr.mjs').catch(() => {
      throw Error(MISSING);
    });
    const r = new WebR({ baseUrl: BASE, channelType: ChannelType.PostMessage });
    this.#r = r;
    this.#worker = started;
    // R asks for its files while it works: without network its worker ends with an error, and would leave the page waiting.
    started.addEventListener('error', event => {
      event.preventDefault();
      if (r !== this.#r) return;
      const error = Error(MISSING);
      this.#abandon?.(error);
      this.#pending?.fail(error);
    });
    await r.init();
    this.#listen(r);
    await ask(
      r,
      'void',
      it`dir.create(${rQuote(ROOT)},showWarnings=FALSE);unlink(${rQuote(OLD)},recursive=TRUE);setwd(${rQuote(ROOT)});options(device=function(...) webr::canvas(width=${WIDTH},height=${HEIGHT},bg='white'),webr.show_menu=FALSE,browser=function(url) message('Il laboratorio non apre altre pagine: ',url))`,
    );
    await ask(r, 'void', await own('session.R'));
    this.version = await ask(r, 'string', 'R.version.string');
  }
  async #listen(r) {
    for (;;) {
      const message = await r.read();
      if (message.type === 'closed' || r !== this.#r) return;
      try {
        await this.#receive(message);
      } catch (error) {
        this.#pending?.fail(error);
      }
    }
  }
  // What arrives is data of the program of the user. A line that contains the mark of this run is an event.
  async #receive({ type, data }) {
    const run = this.#pending;
    if (!run) return;
    if (type === 'canvas') {
      if (data.event === 'canvasNewPage') {
        await this.#figure();
        this.#sheet = null;
      } else if (data.event === 'canvasImage') {
        const { image } = data;
        if (!this.#sheet) {
          const sheet = document.createElement('canvas');
          sheet.width = Math.min(image.width, 2400);
          sheet.height = Math.min(image.height, 2400);
          this.#sheet = sheet;
        }
        this.#sheet.getContext('2d').drawImage(image, 0, 0);
        image.close?.();
      }
      return;
    }
    if (type === 'stderr') {
      this.#write('err', text(data) + '\n');
      return;
    }
    if (type !== 'stdout') return;
    const line = text(data);
    const at = run.mark ? line.indexOf('\u0001' + run.mark) : -1;
    if (at < 0) {
      this.#write('out', line + '\n');
      return;
    }
    if (at) this.#write('out', line.slice(0, at));
    const kind = line[at + 1 + run.mark.length];
    const rest = line.slice(at + 2 + run.mark.length);
    if (kind === 'e') this.#write('err', text(JSON.parse(rest)));
    if (kind === 'f') {
      await this.#figure();
      this.#flush();
      run.done(JSON.parse(rest));
    }
  }
  async #figure() {
    const sheet = this.#sheet;
    this.#sheet = null;
    if (!sheet) return;
    if (this.#figures >= PLOTS) {
      this.#hidden = true;
      return;
    }
    this.#figures++;
    this.#flush();
    const blob = await new Promise(resolve => sheet.toBlob(resolve, 'image/png'));
    sheet.width = sheet.height = 0;
    if (blob) this.#pending?.handlers.image?.(new Uint8Array(await blob.arrayBuffer()));
  }
  // A program that prints in a loop sends many lines: the page receives them together. A short line, which costs as
  // much as a longer one, counts for LINE characters.
  #write(stream, part) {
    const run = this.#pending;
    run.size += Math.max(LINE, part.length);
    if (run.size > LIMIT) {
      this.#flush();
      run.done({ status: 'limit' });
      return;
    }
    run.told.push([stream, part]);
    if (this.#queue.length && this.#queue[0] !== stream) this.#flush();
    if (!this.#queue.length) this.#queue.push(stream);
    this.#queue.push(part);
    this.#timer ||= setTimeout(() => this.#flush(), 30);
  }
  #flush() {
    clearTimeout(this.#timer);
    this.#timer = 0;
    const [stream, ...parts] = this.#queue.splice(0);
    if (parts.length) this.#pending?.handlers.output?.(stream, parts.join(''));
  }
  // One piece of work at a time; stopping ends the worker, whatever R is doing.
  async #work(type, handlers, action) {
    await this.start(handlers);
    if (this.#pending) throw Error(it`Il motore sta già lavorando.`);
    let run;
    const ended = new Promise((resolve, reject) => {
      run = {
        type,
        handlers,
        mark: '',
        size: 0,
        told: [],
        stop: () => resolve({ status: 'stopped' }),
        fail: reject,
      };
    });
    run.finished = new Promise(resolve => {
      run.done = resolve;
    });
    this.#pending = run;
    this.#figures = 0;
    this.#hidden = false;
    this.#sheet = null;
    const work = action(this.#r, run);
    work.catch(() => {});
    // An engine that has written too much is still writing: it stops, and the next run starts another one.
    try {
      const result = await Promise.race([work, ended]);
      if (result?.broken) this.stop();
      return result;
    } catch (error) {
      this.stop();
      return {
        status: 'error',
        exit: 1,
        broken: true,
        error: it`Il motore di R si è interrotto: ${broken(error)} Alla prossima esecuzione riparte da capo.`,
        changed: [],
        removed: [],
        variables: [],
      };
    } finally {
      if (this.#pending === run) {
        this.#flush();
        this.#pending = null;
      }
    }
  }
  // The folder of the program holds its files and nothing else.
  async #files(r, files, fresh) {
    if (fresh)
      await ask(
        r,
        'void',
        `setwd('/');unlink(${rQuote(ROOT)},recursive=TRUE);dir.create(${rQuote(ROOT)});setwd(${rQuote(ROOT)})`,
      );
    const folders = [
      ...new Set(files.map(([path]) => path.split('/').slice(0, -1).join('/')).filter(Boolean)),
    ];
    if (folders.length)
      await ask(
        r,
        'void',
        `for(p in ${vector(folders, rQuote)})dir.create(p,recursive=TRUE,showWarnings=FALSE)`,
      );
    for (const [path, bytes] of files) await r.FS.writeFile(ROOT + '/' + path, Uint8Array.from(bytes));
    this.#stamps = new Map(
      JSON.parse(await ask(r, 'string', 'getOption("lab.sessione")$esito()')).files.map(([path, stamp]) => [
        path,
        stamp,
      ]),
    );
  }
  async #outcome(r, run, began) {
    const milliseconds = performance.now() - began;
    const { variables, files } = JSON.parse(await ask(r, 'string', 'getOption("lab.sessione")$esito()'));
    const changed = [];
    const now = new Set(files.map(([path]) => path));
    for (const [path, stamp, size] of files)
      if (this.#stamps.get(path) !== stamp && size <= 32 * 1048576)
        changed.push([path, new Uint8Array(await r.FS.readFile(ROOT + '/' + path))]);
    const removed = [...this.#stamps.keys()].filter(path => !now.has(path));
    const note = [
      this.#hidden
        ? it`Il programma ha disegnato più di ${PLOTS} figure: la pagina mostra le prime ${PLOTS}.`
        : '',
      this.#worker?.refused?.size
        ? it`R ha chiesto un indirizzo di rete che questo laboratorio non raggiunge. Per leggere dati da un sito usa il banco di analisi, che chiede il permesso.`
        : '',
    ]
      .filter(Boolean)
      .join(' ');
    this.#worker?.refused?.clear();
    return { variables, changed, removed, milliseconds, ...(note ? { note } : {}) };
  }
  async #run(type, request, handlers) {
    return this.#work(type, handlers, async (r, run) => {
      const { files, entry, input = '', closed = false, tape, first = 0, stops = [] } = request;
      const seed = tape?.seed ?? crypto.getRandomValues(new Uint32Array(1))[0] >>> 1;
      const source = new TextDecoder().decode(
        files.find(([path]) => path === entry)?.[1] ?? new Uint8Array(0),
      );
      if (type === 'trace' && !this.#observer) {
        await ask(r, 'void', await own('observe.R'));
        this.#observer = true;
      }
      await ask(r, 'void', `getOption("lab.sessione")$prepara(${seed}L)`);
      await this.#files(r, files, true);
      const began = performance.now();
      const end = await this.#execute(r, run, {
        source,
        entry,
        input,
        closed,
        rest:
          type === 'trace'
            ? `,TRUE,${Number(first) || 0},as.integer(${vector(
                stops.map(([, line]) => Number(line) || 0),
                String,
              )})`
            : '',
      });
      if (end.status === 'limit')
        return {
          status: 'limit',
          exit: 1,
          broken: true,
          error: it`Il programma ha scritto troppo, oltre un milione di caratteri o 65.000 righe, ed è stato fermato.`,
          changed: [],
          removed: [],
          variables: [],
        };
      const data =
        type === 'trace' && end.status !== 'compile'
          ? JSON.parse(await ask(r, 'string', 'getOption("lab.passi")$dati()'))
          : null;
      // The functions that are followed are copies: the line of an error is the one of the last statement reached.
      if (data && end.status === 'error')
        end.line =
          data.statements[
            data.events.findLast(({ event }) => event === 'riga' || event === 'giro')?.at
          ]?.[1] ?? end.line;
      const recording = data ? { recording: { ...data, before: data.events[0]?.state, told: run.told } } : {};
      if (end.status === 'input')
        return { status: 'input', tape: { seed }, changed: [], removed: [], ...recording };
      return { ...end, tape: { seed }, ...(await this.#outcome(r, run, began)), ...recording };
    });
  }
  async #execute(r, run, { source, entry, input, closed, rest = '' }) {
    run.mark = mark();
    const lines = input.split('\n');
    if (lines.at(-1) === '') lines.pop();
    const call = ask(
      r,
      'void',
      `getOption("lab.sessione")$esegui(${rQuote(source)},${rQuote(entry)},${vector(lines, rQuote)},${closed ? 'TRUE' : 'FALSE'},${rQuote(run.mark)}${rest})`,
    );
    const end = await Promise.race([run.finished, call.then(() => run.finished)]);
    // The answer has arrived before R has finished putting its things back.
    if (end.status !== 'limit') await call;
    return end;
  }
  // request {files,entry,input,closed,tape}; handlers {output(stream,text), image(png), progress(…)}
  run(request, handlers = {}) {
    return this.#run('run', request, handlers);
  }
  trace(request, handlers = {}) {
    return this.#run('trace', request, handlers);
  }
  // A command of the console goes on with the names left by the last program.
  evaluate({ code, files = [], input = '', closed = false }, handlers = {}) {
    return this.#work('evaluate', handlers, async (r, run) => {
      const began = performance.now();
      await this.#files(r, files, false);
      const end = await this.#execute(r, run, { source: code, entry: 'console', input, closed });
      if (end.status === 'limit')
        return {
          status: 'error',
          broken: true,
          error: it`Il comando ha scritto troppo, oltre un milione di caratteri o 65.000 righe, ed è stato fermato.`,
          changed: [],
          removed: [],
        };
      if (end.status === 'input') return { status: 'input', changed: [], removed: [] };
      return {
        ...end,
        status: end.status === 'compile' ? 'error' : end.status,
        error: end.error || end.messages.replace(/^console:/, it`riga `),
        ...(await this.#outcome(r, run, began)),
      };
    });
  }
  // The instructions of the R virtual machine for each statement. Nothing is executed.
  translate({ texts = [] }, handlers = {}) {
    return this.#work('translate', handlers, async r => {
      if (!this.#translator) {
        await ask(r, 'void', await own('bytecode.R'));
        this.#translator = true;
      }
      return {
        code: JSON.parse(await ask(r, 'string', `getOption("lab.codice")(${vector(texts, rQuote)})`)),
      };
    });
  }
  // A package compiled for WebAssembly, with those it needs, from the repository of webR.
  async install({ name }, handlers = {}) {
    if (!/^[A-Za-z][A-Za-z0-9.]{0,99}$/.test(name)) throw Error(it`Nome di pacchetto non valido.`);
    handlers.progress?.({ label: it`Scarico il pacchetto ` + name + it` e quelli di cui ha bisogno` });
    const result = await this.#work('install', {}, async r => ({
      found: await ask(
        r,
        'string',
        `tryCatch({suppressMessages(webr::install(${rQuote(name)},quiet=TRUE));if(nzchar(system.file(package=${rQuote(name)})))'ok' else ''},error=function(e) '')`,
      ),
    }));
    if (result.found !== 'ok')
      throw Error(
        it`Il pacchetto «${name}» non è stato scaricato: non esiste per R nel browser, oppure la rete non è raggiungibile.`,
      );
    return { name };
  }
  // What a recording of R means: its events, and where each one ends in the text that the page has received.
  read(data, source) {
    const written = [];
    let out = 0;
    let at = 0;
    let k = 0;
    const events = data.events;
    const decoder = new TextDecoder();
    const bytes = new TextEncoder().encode(data.output);
    const reach = events.map(({ state }) => decoder.decode(bytes.subarray(0, state.out)).length);
    // before: what had been written when the recording began is already in its first state.
    const ends = Array(events.length).fill(0);
    const limit = (from, to) => {
      for (let i = from; i < ends.length; i++) ends[i] = Math.max(ends[i], to);
    };
    for (const [stream, part] of data.told) {
      at += part.length;
      if (stream === 'out') {
        written.push([out, out + part.length, at]);
        out += part.length;
        continue;
      }
      // A message belongs to the first event that carries one from here on.
      let i = events.findIndex((event, j) => j >= k && reach[j] >= out && (event.message || event.warning));
      if (i < 0)
        i = Math.max(
          k,
          reach.findIndex(n => n >= out),
        );
      if (i < 0) i = events.length - 1;
      limit(i, at);
      k = i;
    }
    reach.forEach((n, i) => {
      for (const [from, to, end] of written) {
        if (from >= n) break;
        ends[i] = Math.max(ends[i], end - Math.max(0, to - n));
      }
    });
    return new ScriptRecording(data, source, ends);
  }
  stop() {
    const run = this.#pending;
    const r = this.#r;
    this.#flush();
    this.#worker?.terminate();
    try {
      r?.close();
    } catch {
      /* the worker has already gone */
    }
    this.#r = this.#worker = this.#ready = this.#pending = this.#sheet = null;
    this.#observer = this.#translator = false;
    run?.stop();
    this.#abandon?.(new Stopped());
    this.#abandon = null;
  }
}
