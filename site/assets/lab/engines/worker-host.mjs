// The worker side shared by the engines. Import it first: it takes the stored data of the site, and the
// ways to reach other sites, out of the reach of the programs before any engine starts.
import { it } from '../../common/i18n.mjs';

const assets = new URL('../../../vendor/', import.meta.url).href;
const own = new URL('./', import.meta.url).href;
const permitted = [assets, own];
const routes = new Map();
const nativeFetch = globalThis.fetch.bind(globalThis);
const systemTime = Date.now.bind(Date);
const elapsed = performance.now.bind(performance);
const systemRandom = crypto.getRandomValues.bind(crypto);

function remove(target, names) {
  for (const name of names) {
    for (let holder = target; holder; holder = Object.getPrototypeOf(holder)) {
      if (!Object.getOwnPropertyDescriptor(holder, name)) continue;
      try {
        Object.defineProperty(holder, name, { value: undefined, writable: false, configurable: false });
      } catch {
        try {
          delete holder[name];
        } catch {}
      }
    }
  }
}
remove(globalThis, [
  'indexedDB',
  'caches',
  'cookieStore',
  'BroadcastChannel',
  'Worker',
  'SharedWorker',
  'WebSocket',
  'WebSocketStream',
  'EventSource',
  'WebTransport',
  'XMLHttpRequest',
  'importScripts',
  'Notification',
  'RTCPeerConnection',
  'ServiceWorkerRegistration',
]);
if (globalThis.navigator)
  remove(navigator, [
    'storage',
    'locks',
    'serviceWorker',
    'sendBeacon',
    'storageBuckets',
    'usb',
    'serial',
    'hid',
  ]);
for (const name of [
  'indexedDB',
  'caches',
  'BroadcastChannel',
  'Worker',
  'WebSocket',
  'EventSource',
  'XMLHttpRequest',
])
  if (globalThis[name] !== undefined) throw Error(it`Isolamento del motore non riuscito: ` + name);

export const vendor = path => new URL(path, assets).href;
export function permit(prefix) {
  permitted.push(prefix);
}
// An engine that fetches a file by itself can receive it from here, for example out of a compressed copy.
export function route(path, respond) {
  routes.set(vendor(path), respond);
}
const address = input =>
  new URL(typeof input === 'string' ? input : (input.url ?? String(input)), assets).href;
function read(input, options = {}) {
  const url = address(input);
  if (!permitted.some(prefix => url.startsWith(prefix)))
    return Promise.reject(new TypeError(it`Indirizzo non consentito nel laboratorio: ` + url));
  if (options.method && options.method.toUpperCase() !== 'GET')
    return Promise.reject(new TypeError(it`Il laboratorio consente soltanto la lettura.`));
  return nativeFetch(url, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    integrity: options.integrity ?? '',
  });
}
const confinedFetch = (input, options) => routes.get(address(input))?.() ?? read(input, options);
Object.defineProperty(globalThis, 'fetch', { value: confinedFetch, writable: false, configurable: false });

const post = globalThis.postMessage.bind(globalThis);
let current = 0;
export function progress(label, loaded = 0, total = 0) {
  post({ id: current, type: 'progress', label, loaded, total });
}
export function image(png) {
  post({ id: current, type: 'image', png });
}

// A file of an engine, with the progress of the download. Names in .gz are stored compressed.
export async function asset(path, label = '') {
  const answer = await read(vendor(path));
  if (!answer.ok) throw Error(it`File del motore non raggiungibile: ` + path + ' (' + answer.status + ').');
  const total = Number(answer.headers.get('content-length')) || 0;
  let loaded = 0;
  let shown = 0;
  const counted = answer.body.pipeThrough(
    new TransformStream({
      transform(chunk, controller) {
        loaded += chunk.length;
        controller.enqueue(chunk);
        if (label && loaded - shown > 262144) {
          shown = loaded;
          progress(label, loaded, total);
        }
      },
    }),
  );
  const plain = path.endsWith('.gz') ? counted.pipeThrough(new DecompressionStream('gzip')) : counted;
  return new Uint8Array(await new Response(plain).arrayBuffer());
}

export class OutputLimit extends Error {}
export class NeedInput extends Error {}
// Output in blocks: a message for every line would stop the page when a program prints in a loop.
export class Output {
  #parts = [];
  #size = 0;
  #last = 0;
  #stream = 'out';
  #total = 0;
  constructor(limit = 1 << 20) {
    this.limit = limit;
    this.decoders = { out: new TextDecoder(), err: new TextDecoder() };
  }
  get written() {
    return this.#total;
  }
  bytes(stream, bytes) {
    this.text(stream, this.decoders[stream].decode(bytes, { stream: true }));
  }
  text(stream, text) {
    if (!text) return;
    if (stream !== this.#stream) this.flush();
    this.#stream = stream;
    this.#parts.push(text);
    this.#size += text.length;
    this.#total += text.length;
    const now = elapsed();
    if (this.#size > 16384 || now - this.#last > 40) this.flush(now);
    if (this.#total > this.limit) {
      this.flush();
      throw new OutputLimit(it`Il programma ha scritto più di un milione di caratteri ed è stato fermato.`);
    }
  }
  flush(now = elapsed()) {
    this.#last = now;
    if (this.#size) post({ id: current, type: 'output', stream: this.#stream, text: this.#parts.join('') });
    this.#parts = [];
    this.#size = 0;
  }
}

// When a program asks for input that is not there yet, it stops; after the answer it runs again from the
// beginning. The tape gives the new run the same times and random numbers, so it reaches the same point.
export class Tape {
  constructor(recorded) {
    this.clock = recorded?.clock?.slice() ?? [];
    this.random = recorded?.random?.slice() ?? [];
    this.at = { clock: 0, random: 0 };
    this.known = this.clock.length;
  }
  // Still in the part of the program that has already run once.
  get replaying() {
    return this.at.clock < this.known;
  }
  now(read = systemTime) {
    if (this.at.clock < this.clock.length) return this.clock[this.at.clock++];
    const value = read();
    if (this.clock.length < 200000) {
      this.clock.push(value);
      this.at.clock++;
    }
    return value;
  }
  fill(bytes) {
    for (let i = 0; i < bytes.length; i++) {
      if (this.at.random >= this.random.length) {
        if (this.random.length >= 1 << 20) {
          systemRandom(bytes.subarray(i));
          return bytes;
        }
        this.random.push(...systemRandom(new Uint8Array(256)));
      }
      bytes[i] = this.random[this.at.random++];
    }
    return bytes;
  }
  saved() {
    return { clock: this.clock, random: this.random };
  }
}

export function serve(actions) {
  globalThis.addEventListener('message', async event => {
    const { id, type, ...request } = event.data ?? {};
    current = id;
    try {
      if (!Object.hasOwn(actions, type)) throw Error(it`Richiesta sconosciuta: ` + type);
      const result = await actions[type](request);
      post({ id, type: 'result', result });
    } catch (error) {
      post({ id, type: 'failure', message: String(error?.message || error?.stack || error) });
    }
  });
}
