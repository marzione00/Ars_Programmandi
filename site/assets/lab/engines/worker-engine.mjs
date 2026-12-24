// The page side of an engine that runs in a worker: one request at a time, output as it arrives, and a
// stop that always works because it ends the worker.
//
// The worker starts from a blob, so the browser applies to it the security policy of the page: no site
// other than this one, no code built from text. worker-host.mjs then removes the stored data from reach.
import { LANG, it } from '../../common/i18n.mjs';

/**
 * A request to run a program.
 * @typedef {object} Request
 * @property {Array<[string, Uint8Array]>} files the files that the program sees, by path
 * @property {string} entry the one that runs
 * @property {string} [input] what has already been typed
 * @property {boolean} [closed] nothing more will be typed
 * @property {*} [tape] what the last answer said of the clock and of the random numbers, for a program that starts again
 * @property {*} [build] the program already translated, from the last answer
 *
 * The end of a run. A program that waits for the keyboard ends with `input`: session.mjs asks for a line and runs it
 * again, with the same tape, up to the same point.
 * @typedef {object} Answer
 * @property {'ok' | 'error' | 'compile' | 'input' | 'limit' | 'stopped' | 'oltre'} status oltre: the recording is full
 *   and the program goes on
 * @property {string} [messages] what the compiler says
 * @property {string} [error] what has stopped the program, when it has not been written among the errors
 * @property {number} [exit] the code of the end
 * @property {Array<[string, Uint8Array]>} [changed] the files that the program has written
 * @property {string[]} [removed] those that it has deleted
 * @property {object} [recording] the steps, after trace(): see trace/recording.mjs
 *
 * @typedef {object} Handlers
 * @property {(stream: 'out' | 'err', text: string) => void} [output]
 * @property {(png: Uint8Array) => void} [image]
 * @property {(about: {label: string, loaded?: number, total?: number}) => void} [progress]
 */

const MAX_TEXT = 1 << 20;
const text = value => (typeof value === 'string' ? value.slice(0, MAX_TEXT) : '');

// The user asked to stop while the engine was still being prepared.
export class Stopped extends Error {
  constructor() {
    super(it`Avvio interrotto.`);
  }
}

export class WorkerEngine {
  #worker = null;
  #pending = null;
  #ready = null;
  #abandon = null;
  #next = 0;
  constructor(module) {
    this.module = new URL(module, import.meta.url).href;
    this.version = '';
  }
  get running() {
    return ['run', 'trace'].includes(this.#pending?.type);
  }
  get started() {
    return Boolean(this.#ready);
  }
  /** Loads the engine, once. @param {Handlers} handlers */
  start(handlers = {}) {
    if (this.#ready) return this.#ready;
    const source = URL.createObjectURL(
      new Blob(
        [
          `import(${JSON.stringify(this.module)}).then(()=>postMessage({type:'loaded'}),error=>postMessage({type:'broken',message:String(error?.message??error)}));`,
        ],
        { type: 'text/javascript' },
      ),
    );
    const worker = new Worker(source, { type: 'module', name: LANG });
    this.#worker = worker;
    worker.addEventListener('message', event => this.#receive(worker, event.data));
    worker.addEventListener('error', event => {
      event.preventDefault?.();
      this.#fail(
        worker,
        Error(
          it`Il motore si è interrotto: ` +
            (event.message || it`file non raggiungibile o browser non compatibile`) +
            '.',
        ),
      );
    });
    const loaded = new Promise((resolve, reject) =>
      worker.addEventListener('message', ({ data }) => {
        if (data?.type === 'loaded') resolve();
        if (data?.type === 'broken') reject(Error(it`Il motore non si è avviato: ` + text(data.message)));
      }),
    );
    this.#ready = Promise.race([
      loaded,
      new Promise((_, reject) => {
        this.#abandon = reject;
      }),
    ])
      .then(() => this.#request('start', {}, handlers))
      .then(answer => {
        this.version = text(answer.version);
        return this;
      })
      .finally(() => URL.revokeObjectURL(source));
    this.#ready.catch(() => {
      if (this.#worker === worker) this.stop();
    });
    return this.#ready;
  }
  /** @param {Request} request @param {Handlers} handlers @returns {Promise<Answer>} */
  async run(request, handlers = {}) {
    await this.start(handlers);
    return this.#request('run', request, handlers);
  }
  /** Like run, with the state of the program after every step. */
  async trace(request, handlers = {}) {
    await this.start(handlers);
    return this.#request('trace', request, handlers);
  }
  /** The instructions into which the program is translated, line by line: nothing of the program runs. */
  async translate(request, handlers = {}) {
    await this.start(handlers);
    return this.#request('translate', request, handlers);
  }
  /** A line of the console, in the session of the last run. */
  async evaluate(request, handlers = {}) {
    await this.start(handlers);
    return this.#request('evaluate', request, handlers);
  }
  /** Adds a package that is not in the site. */
  async install(request, handlers = {}) {
    await this.start(handlers);
    return this.#request('install', request, handlers);
  }
  /** Ends the worker, whatever it is doing. */
  stop() {
    const pending = this.#pending;
    this.#worker?.terminate();
    this.#worker = null;
    this.#ready = null;
    this.#pending = null;
    if (pending?.type === 'start') pending.reject(new Stopped());
    else pending?.resolve({ status: 'stopped' });
    this.#abandon?.(new Stopped());
    this.#abandon = null;
  }
  #request(type, payload, handlers) {
    if (this.#pending) return Promise.reject(Error(it`Il motore sta già lavorando.`));
    return new Promise((resolve, reject) => {
      const id = ++this.#next;
      this.#pending = { id, type, handlers, resolve, reject };
      this.#worker.postMessage({ id, type, ...payload });
    });
  }
  #fail(worker, error) {
    if (worker !== this.#worker) return;
    const pending = this.#pending;
    this.#pending = null;
    pending?.reject(error);
    this.#abandon?.(error);
    this.stop();
  }
  // What arrives from the worker is data from the program of the user: it is checked before use.
  #receive(worker, message) {
    const pending = this.#pending;
    if (worker !== this.#worker || !pending || message?.id !== pending.id) return;
    const { handlers } = pending;
    if (message.type === 'output') {
      handlers.output?.(message.stream === 'err' ? 'err' : 'out', text(message.text));
    } else if (
      message.type === 'image' &&
      message.png instanceof Uint8Array &&
      message.png.length < 1 << 23
    ) {
      handlers.image?.(message.png);
    } else if (message.type === 'progress') {
      handlers.progress?.({
        label: text(message.label),
        loaded: Number(message.loaded) || 0,
        total: Number(message.total) || 0,
      });
    } else if (message.type === 'result') {
      this.#pending = null;
      // An engine that a program has broken cannot be used again: the next run prepares another one.
      if (message.result?.broken) this.stop();
      pending.resolve(message.result ?? {});
    } else if (message.type === 'failure') {
      this.#pending = null;
      pending.reject(Error(text(message.message) || it`Errore del motore.`));
    }
  }
}
