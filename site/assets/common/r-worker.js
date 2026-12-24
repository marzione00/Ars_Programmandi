// Ars Programmandi: confinement of the R engine.
// This script is the only worker the page starts. It runs before webR and narrows what code inside
// the engine can reach, then loads the unmodified webR worker. R code is arbitrary code chosen by the
// user, and a worker loaded from the network does not inherit the Content-Security-Policy of the page:
// the limits below are what keeps R away from other sites, from the projects saved in this browser
// and from the files of the application itself.
(() => {
  'use strict';

  // Sites the engine may contact: this one and the WebAssembly package repository. Keep in step
  // with connect-src in index.html. The laboratory can add a site until the engine restarts, after
  // asking the user; the request arrives from the page as a message that webR never sees.
  const NETWORK = new Set([self.location.origin, 'https://repo.r-wasm.org']);
  // A site the user may be asked about: an origin written in full, over HTTPS unless the laboratory
  // itself is being served over plain HTTP on a development machine.
  const site = value => {
    try {
      const target = new URL(value);
      return typeof value === 'string' &&
        target.origin === value &&
        (target.protocol === 'https:' || (target.protocol === 'http:' && self.location.protocol === 'http:'))
        ? value
        : '';
    } catch {
      return '';
    }
  };
  const reported = new Set(); // sites refused while the engine serves the current request of the page
  self.addEventListener('message', event => {
    const data = event.data;
    reported.clear();
    if (!data || data.type !== 'lab-r-network') return;
    event.stopImmediatePropagation();
    if (site(data.origin)) NETWORK.add(data.origin);
  });

  // JavaScript the engine may evaluate: the EM_ASM constants compiled into the bundled webR 0.6.0
  // libraries, compared as exact text. Anything else is refused, including webr::eval_js() and
  // snippets carried by a WebAssembly library that is not part of the bundle, unless LIBRARIES
  // below lists them.
  const TRUSTED = new Set([
    '($0) => { { Module.canvasCtx.setLineDash([$0]); } };',
    "($0) => { { const canvas = Module.webr.canvas[$0]; if (!canvas.capture) { const image = canvas.offscreen.transferToImageBitmap(); Module.webr.channel.write({ type: 'canvas', data: { event: 'canvasImage', image, id: $0, } }, [image]); } } };",
    '($0) => { { delete Module.webr.canvas[$0]; } };',
    "($0) => { { if (!Module.webr.canvas[$0].capture) { Module.webr.channel.write({ type: 'canvas', data: { event: 'canvasNewPage', id: $0, } }); } } };",
    '($0) => { { if (Module.webr.canvas[$0]) { Module.canvasCtx = Module.webr.canvas[$0].ctx; } } };',
    '($0) => { { return Module.canvasCtx.measureText( String.fromCharCode($0) ).actualBoundingBoxAscent; } };',
    '($0) => { { return Module.canvasCtx.measureText( String.fromCharCode($0) ).actualBoundingBoxDescent; } };',
    '($0) => { { return Module.canvasCtx.measureText( String.fromCharCode($0) ).width; } };',
    '($0) => { { return Object.keys(Module.webr.canvas)[$0]; } };',
    "($0) => { { throw new globalThis.Module.webr.UnwindProtectException( 'A non-local transfer of control occurred during evaluation', $0 ); } };",
    "($0) => { { try { Module.FS.unmount(UTF8ToString($0)); } catch (e) { if (e.name === 'ErrnoError') { const msg = Module.allocateUTF8OnStack( `${e.name}: ${e.message} ${e.errno}.` ); Module._Rf_error(msg); } else { throw e; } } } };",
    '($0) => { {Module.canvasCtx.fill($0 ? "nonzero" : "evenodd");} };',
    '($0) => { {Module.canvasCtx.lineWidth = $0;} };',
    '($0) => { {Module.canvasCtx.miterLimit = $0;} };',
    '($0) => { {Module.canvasCtx.rotate($0 / 180 * Math.PI);} };',
    '($0,$1) => { { Module.canvasCtx.clearRect(0, 0, $0, $1); } };',
    '($0,$1) => { { Module.canvasCtx.fillRect(0, 0, $0, $1); } };',
    '($0,$1) => { { Module.canvasCtx.setLineDash([$0, $1]); } };',
    '($0,$1) => { { const source = UTF8ToString($0); const mountpoint = UTF8ToString($1); try { if (ENVIRONMENT_IS_NODE && !/^https?:/.test(source)) { Module.mountImagePath(source, mountpoint); } else { Module.mountImageUrl(source, mountpoint); } } catch (e) { let msg = e.message; if (e.name === "ErrnoError" && e.errno === 10) { const dir = Module.UTF8ToString($1); msg = "Unable to mount image, `" + dir + "` is already mounted."; } Module._Rf_error(Module.allocateUTF8OnStack(msg)); } } };',
    '($0,$1) => { {Module.canvasCtx.lineTo($0, $1);} };',
    '($0,$1) => { {Module.canvasCtx.moveTo($0, $1);} };',
    '($0,$1) => { {Module.canvasCtx.translate($0, $1);} };',
    '($0,$1,$2) => { { Module.canvasCtx.arc($0, $1, $2, 0, Math.PI*2, true); } };',
    '($0,$1,$2) => { { Module.canvasCtx.fillText(UTF8ToString($0), $1, $2); } };',
    '($0,$1,$2) => { { Module.canvasCtx.fillText(UTF8ToString($0), -$1*$2, 0); } };',
    '($0,$1,$2) => { { Module.canvasCtx.setLineDash([$0, $1, $2]); } };',
    '($0,$1,$2) => { { const fface = (["", "", "bold", "italic", "bold italic"]); const fsans = (["", "sans-serif", "sans"]); const ffamily = (f) => fsans.includes(f) ? "sans-serif" : f; const font = `${fface[$2]} ${$0}px ${ffamily(UTF8ToString($1))}`; Module.canvasCtx.font = font; } };',
    '($0,$1,$2,$3) => { { Module.canvasCtx.beginPath(); Module.canvasCtx.rect($0, $1, $2, $3); Module.canvasCtx.clip(); } };',
    '($0,$1,$2,$3) => { { Module.canvasCtx.fillRect($0, $1, $2, $3); } };',
    '($0,$1,$2,$3) => { { Module.canvasCtx.fillStyle=`rgba(${$0}, ${$1}, ${$2}, ${$3})`; } };',
    '($0,$1,$2,$3) => { { Module.canvasCtx.setLineDash([$0, $1, $2, $3]); } };',
    '($0,$1,$2,$3) => { { Module.canvasCtx.strokeRect($0, $1, $2, $3); } };',
    '($0,$1,$2,$3) => { { Module.canvasCtx.strokeStyle=`rgba(${$0}, ${$1}, ${$2}, ${$3})`; } };',
    '($0,$1,$2,$3) => { { const fface = (["", "", "bold", "italic", "bold italic"]); const fsans = (["", "sans-serif", "sans"]); const ffamily = (f) => fsans.includes(f) ? "sans-serif" : f; const font = `${fface[$2]} ${$0}px ${ffamily(UTF8ToString($1))}`; Module.canvasCtx.font = font; return Module.canvasCtx.measureText(UTF8ToString($3)).width; } };',
    "($0,$1,$2,$3) => { { if (!Module.webr.canvas[$0]) { const offscreen = new OffscreenCanvas($2, $3); Module.webr.canvas[$0] = {}; Module.webr.canvas[$0].offscreen = offscreen; Module.webr.canvas[$0].ctx = offscreen.getContext('2d'); Module.webr.canvas[$0].capture = $1; } Module.canvasCtx = Module.webr.canvas[$0].ctx; } };",
    '($0,$1,$2,$3,$4) => { { Module.canvasCtx.fillText(UTF8ToString($0), $1-$2*$3, $4); } };',
    '($0,$1,$2,$3,$4) => { { Module.canvasCtx.setLineDash([$0, $1, $2, $3, $4]); } };',
    '($0,$1,$2,$3,$4,$5) => { { Module.canvasCtx.setLineDash([$0, $1, $2, $3, $4, $5]); } };',
    '($0,$1,$2,$3,$4,$5,$6) => { { Module.canvasCtx.setLineDash([$0, $1, $2, $3, $4, $5, $6]); } };',
    "($0,$1,$2,$3,$4,$5,$6) => { { const raster = Module.HEAPU8.subarray($0, $0 + 4 * $1 * $2); const img = new ImageData(new Uint8ClampedArray(raster), $1, $2); const buffer = new OffscreenCanvas($1, $2); buffer.getContext('2d').putImageData(img, 0, 0); Module.canvasCtx.save(); Module.canvasCtx.scale($5, $6); Module.canvasCtx.drawImage(buffer, 0, 0, $3, $4); Module.canvasCtx.restore(); } };",
    '($0,$1,$2,$3,$4,$5,$6,$7) => { { Module.canvasCtx.setLineDash([$0, $1, $2, $3, $4, $5, $6, $7]); } };',
    '() => { { Module.webr.canvas = {}; Module.canvasCtx = undefined; } };',
    '() => { { return Object.keys(Module.webr.canvas).length; } };',
    '() => { { return typeof OffscreenCanvas === "undefined"; } };',
    '() => { {Module.canvasCtx.beginPath();} };',
    '() => { {Module.canvasCtx.closePath();} };',
    '() => { {Module.canvasCtx.fill();} };',
    '() => { {Module.canvasCtx.imageSmoothingEnabled = false;} };',
    '() => { {Module.canvasCtx.imageSmoothingEnabled = true;} };',
    "() => { {Module.canvasCtx.lineCap = 'butt';} };",
    "() => { {Module.canvasCtx.lineCap = 'round';} };",
    "() => { {Module.canvasCtx.lineJoin = 'bevel';} };",
    "() => { {Module.canvasCtx.lineJoin = 'miter';} };",
    "() => { {Module.canvasCtx.lineJoin = 'round';} };",
    '() => { {Module.canvasCtx.restore();} };',
    '() => { {Module.canvasCtx.save();} };',
    '() => { {Module.canvasCtx.setLineDash([]);} };',
    '() => { {Module.canvasCtx.stroke();} };',
  ]);
  // Snippets of the bundle that make storage persistent from R code (IDBFS and other mounts, syncfs).
  // The laboratory performs these operations itself; called from R they raise an ordinary R error.
  const RESERVED = new Set([
    '($0) => { { Module.FS.syncfs($0, () => {}) } };',
    '($0) => { { if (typeof IN_NODE === \'boolean\' && IN_NODE === true) { const msg = Module.allocateUTF8OnStack( \'The `IDBFS` filesystem object can only be used when running in a web browser.\' ); Module._Rf_error(msg); } const mountpoint = UTF8ToString($0); try { Module.FS.mount(Module.FS.filesystems.IDBFS, {}, mountpoint); } catch (e) { let msg = e.message; if (e.name === "ErrnoError" && e.errno === 10) { const dir = Module.UTF8ToString($0); msg = "Unable to mount directory, `" + dir + "` is already mounted."; } Module._Rf_error(Module.allocateUTF8OnStack(msg)); } } };',
    '($0,$1) => { { if (typeof IN_NODE === \'boolean\' && IN_NODE === false) { const msg = Module.allocateUTF8OnStack( \'The `NODEFS` filesystem object can only be used when running in Node.\' ); Module._Rf_error(msg); } const root = UTF8ToString($0); const mountpoint = UTF8ToString($1); try { Module.FS.mount(Module.FS.filesystems.NODEFS, { root }, mountpoint); } catch (e) { let msg = e.message; if (e.name === "ErrnoError" && e.errno === 10) { const dir = Module.UTF8ToString($1); msg = "Unable to mount directory, `" + dir + "` is already mounted."; } Module._Rf_error(Module.allocateUTF8OnStack(msg)); } } };',
    '($0,$1,$2) => { { const driveName = UTF8ToString($0); const browsingContextId = UTF8ToString($1); const mountpoint = UTF8ToString($2); try { Module.mountDriveFS(mountpoint, { driveName, browsingContextId }); } catch (e) { let msg = e.message; if (e.name === "ErrnoError" && e.errno === 10) { const dir = Module.UTF8ToString($2); msg = "Unable to mount directory, `" + dir + "` is already mounted."; } Module._Rf_error(Module.allocateUTF8OnStack(msg)); } } };',
  ]);
  // Text carried by libraries of packages of the webR repository, read in full and found harmless:
  // none of it reaches the network, the storage of the browser or code built from text. A library
  // with any other text does not load; the refused text goes to the console of the engine, where it
  // can be read before it is added here (docs/sicurezza/configurazione.md). Packages that exist to run
  // JavaScript, such as V8, stay out by design.
  const LIBRARIES = new Set([
    // s2 1.1.7, needed by sf, gstat, stars, spdep and tmap: a question about the build.
    "() => { { return (typeof wasmOffsetConverter !== 'undefined'); } };",
    // later 1.4.2.9000, needed by shiny, plotly and DT: a timer of webR that calls a function of the library.
    '($0,$1,$2) => { { globalThis.Module.webr.setTimeoutWasm($0, $1, $2); } };',
    // sodium 1.4.0: the source of random numbers of libsodium.
    '() => { { return Module.getRandomValue(); } };',
    "() => { { if (Module.getRandomValue === undefined) { try { var window_ = 'object' === typeof window ? window : self; var crypto_ = typeof window_.crypto !== 'undefined' ? window_.crypto : window_.msCrypto; crypto_ = (crypto_ === undefined) ? crypto : crypto_; var randomValuesStandard = function() { var buf = new Uint32Array(1); crypto_.getRandomValues(buf); return buf[0] >>> 0; }; randomValuesStandard(); Module.getRandomValue = randomValuesStandard; } catch (e) { try { var crypto = require('crypto'); var randomValueNodeJS = function() { var buf = crypto['randomBytes'](4); return (buf[0] << 24 | buf[1] << 16 | buf[2] << 8 | buf[3]) >>> 0; }; randomValueNodeJS(); Module.getRandomValue = randomValueNodeJS; } catch (e) { throw 'No secure random number generator found'; } } } } };",
  ]);

  // Downloads. webR writes every download of R (url(), download.file(), package indexes) as a
  // snippet with the address, the headers and the destination spliced into template literals.
  // Such a snippet runs only when those parts are inert text and the address is a permitted site.
  // Inert text has no backtick, no backslash and no "${": it cannot end its literal or compute.
  const HEAD = '(() => {let resp = Module.downloadFileContent(`';
  const READ_MID = '`, [ ';
  const READ_TAIL =
    ' ]);if (resp.status >= 200 && resp.status < 300) {  var data = new Uint8Array(resp.response.byteLength + 8);  var lengthArr = new ArrayBuffer(4);  var lengthArrView = new DataView(lengthArr);  lengthArrView.setUint32(0, resp.status, true);  data.set(new Uint8Array(lengthArr));  lengthArrView.setUint32(0, resp.response.byteLength, true);  data.set(new Uint8Array(lengthArr), 4);  data.set(new Uint8Array(resp.response), 8);  return allocate(data, 0);}return null;})();';
  const SAVE_MID = '`,[ ';
  const SAVE_DEST = ' ]);if (resp.status >= 200 && resp.status < 300) {  var stream = Module.FS.open(`';
  const SAVE_TAIL =
    "`, 'w+');  var data = new Uint8Array(resp.response);  Module.FS.write(stream, data, 0, data.length, 0);  Module.FS.close(stream);}return resp.status;})();";
  const INERT = '(?:[^`$\\\\]|\\$(?!\\{))*';
  const LIST = '(?:`' + INERT + '`(?:,`' + INERT + '`)*)?';
  const literal = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const DOWNLOADS = [
    // url() connections first, download.file() second
    new RegExp('^' + literal(HEAD) + '(' + INERT + ')' + literal(READ_MID) + LIST + literal(READ_TAIL) + '$'),
    new RegExp(
      '^' +
        literal(HEAD) +
        '(' +
        INERT +
        ')' +
        literal(SAVE_MID) +
        LIST +
        literal(SAVE_DEST) +
        INERT +
        literal(SAVE_TAIL) +
        '$',
    ),
  ];
  // webr::eval_js() reaches the engine as this call.
  const EVAL_JS = /^globalThis\.Module\.webr\.evalJs\(0x[0-9a-f]+, [01]\)$/;

  // The page gives its language to the worker as a name.
  const english = self.name === 'en';
  const refusal = what =>
    english
      ? 'Ars Programmandi: the R engine cannot ' + what + '.'
      : 'Ars Programmandi: il motore R non può ' + what + '.';
  const NO_SCRIPT = refusal(
    english ? 'run JavaScript in this laboratory' : 'eseguire JavaScript in questo laboratorio',
  );
  const NO_ADDRESS = refusal(english ? 'contact this address' : 'contattare questo indirizzo');
  const NO_LIBRARY = refusal(
    english
      ? 'load this library: it contains JavaScript that the laboratory has not verified'
      : 'caricare questa libreria: contiene JavaScript che il laboratorio non ha verificato',
  );
  // The shape of the text of a library, as the engine evaluates it while loading the library.
  const CARRIED = /^\([\w$, ]*\) => /;
  // Where webR itself raises R errors from JavaScript (eval_js, mounts) a refusal becomes an ordinary
  // R error, which tryCatch() and the console treat like any other. Rf_error() does not return.
  const raise = message => {
    const engine = self.Module;
    if (engine && typeof engine._Rf_error === 'function')
      engine._Rf_error(engine.allocateUTF8OnStack(message));
    throw new Error(message);
  };
  // A download that may not run is answered as a failed request, in the shape the C code of the engine
  // expects from these snippets: a response record (status, length) for url(), the status alone for
  // download.file(). An R error raised here would leave the connection half built: webR frees a
  // buffer that it sets only after the snippet returns.
  const FORBIDDEN = 403;
  const failure = () => self.allocate(new Uint8Array(new Uint32Array([FORBIDDEN, 0]).buffer), 0);
  // The page is told which site was refused (an empty text when the address cannot be authorised), so
  // that the laboratory can explain it and ask the user: once per site and a few sites per request.
  const tell = self.postMessage.bind(self);
  const report = origin => {
    if (reported.has(origin) || reported.size >= 4) return;
    reported.add(origin);
    tell({ type: 'lab-r-refused', site: origin });
  };
  const lock = (target, name, value, writable = false) => {
    Object.defineProperty(target, name, { value, writable, configurable: false, enumerable: false });
  };
  // A property can live on the global object or on one of its prototypes: cover every level.
  const everywhere = (name, value) => {
    for (let scope = self; scope && scope !== Object.prototype; scope = Object.getPrototypeOf(scope)) {
      if (scope === self || Object.prototype.hasOwnProperty.call(scope, name)) lock(scope, name, value);
    }
  };
  // Drawings. After every drawing command webR sends the page a picture of the sheet: a loop that adds a
  // few thousand points would fill the memory of the browser. BURST pictures leave at once, then RATE per
  // second; what is drawn in between stays on the sheet and leaves with the next picture, or when the sheet
  // changes or the engine has finished. After PAGES sheets in one request no more are sent: the laboratory
  // shows fewer (PLOTS in assets/lab/engines/r.mjs).
  const BURST = 24;
  const RATE = 15;
  const PAGES = 48;
  const waiting = new Map(); // number of the sheet -> the snippet that sends its picture
  let budget = BURST;
  let counted = 0;
  let pages = 0;
  const affordable = () => {
    const now = performance.now();
    budget = Math.min(BURST, budget + ((now - counted) * RATE) / 1000);
    counted = now;
    return budget >= 1;
  };
  const deliver = always => {
    for (const [sheet, send] of [...waiting]) {
      if (!always && !affordable()) return;
      budget--;
      waiting.delete(sheet);
      if (self.Module.webr.canvas[sheet]) send(sheet);
    }
  };
  const paced = (code, run) => {
    if (code.includes("event: 'canvasImage'"))
      return sheet => {
        if (pages <= PAGES) {
          waiting.set(sheet, run);
          deliver(false);
        }
      };
    if (code.includes("event: 'canvasNewPage'"))
      return sheet => {
        deliver(true);
        if (++pages <= PAGES) run(sheet);
      };
    if (code.includes('delete Module.webr.canvas['))
      return sheet => {
        deliver(true);
        run(sheet);
      };
    return run;
  };
  self.addEventListener('message', () => {
    pages = 0;
  });
  // The laboratory ends a run with a line that carries its mark; the answer to a request is not text either.
  const LAST = /\u0001[\da-z]+:f\{/;
  const post = self.postMessage;
  everywhere('postMessage', function (data, ...rest) {
    const type = data?.type;
    if (waiting.size && type !== 'canvas')
      deliver((type !== 'stdout' && type !== 'stderr') || LAST.test(data.data));
    return post.call(self, data, ...rest);
  });
  // Where a request may go: the absolute address, or the reason why it is refused.
  const route = (url, local) => {
    let target = null;
    try {
      target = new URL(String(url), self.location.href);
    } catch {
      /* refused below */
    }
    if (target && (target.protocol === 'blob:' || target.protocol === 'data:') && local)
      return { address: target.href };
    const web = target && (target.protocol === 'https:' || target.protocol === 'http:');
    if (web && NETWORK.has(target.origin)) return { address: target.href };
    const origin = web ? site(target.origin) : '';
    report(origin);
    return {
      refused: !origin
        ? NO_ADDRESS
        : english
          ? 'Ars Programmandi: the site ' +
            origin +
            ' is not authorized. The laboratory asks for confirmation before R contacts an external site.'
          : 'Ars Programmandi: il sito ' +
            origin +
            ' non è autorizzato. Il laboratorio chiede conferma prima che R contatti un sito esterno.',
    };
  };

  // Dynamic code.
  const nativeEval = self.eval;
  const reserved = () =>
    raise(
      english
        ? 'Ars Programmandi: R code cannot mount or synchronize persistent storage. Use the commands of the laboratory.'
        : 'Ars Programmandi: da codice R non si possono montare o sincronizzare archivi persistenti. Usa i comandi del laboratorio.',
    );
  everywhere('eval', function (code) {
    if (typeof code === 'string') {
      if (TRUSTED.has(code)) return paced(code, nativeEval(code));
      if (LIBRARIES.has(code)) return nativeEval(code);
      if (RESERVED.has(code)) return reserved;
      for (const [index, form] of DOWNLOADS.entries()) {
        const match = form.exec(code);
        if (!match) continue;
        if (route(match[1], false).address) return nativeEval(code);
        return index === 0 ? failure() : FORBIDDEN;
      }
      // A download whose address or headers are not inert text. The record is a valid answer for
      // both forms: read as a status by download.file(), its address is not a success code.
      if (code.startsWith(HEAD)) {
        report('');
        return failure();
      }
      if (EVAL_JS.test(code)) return raise(NO_SCRIPT);
      // The text helps whoever maintains the list above; it goes to the console of the engine.
      console.warn(
        english
          ? 'Ars Programmandi: JavaScript refused to the R engine:'
          : 'Ars Programmandi: JavaScript rifiutato al motore R:',
        code.slice(0, 2000),
      );
      if (CARRIED.test(code)) throw new Error(NO_LIBRARY);
    }
    throw new Error(NO_SCRIPT);
  });
  // Neither the engine nor webR builds functions from text: the constructors that do so are closed.
  for (const sample of [function () {}, async function () {}, function* () {}, async function* () {}]) {
    const family = Object.getPrototypeOf(sample);
    const closed = function () {
      throw new Error(NO_SCRIPT);
    };
    closed.prototype = family.constructor.prototype;
    lock(family, 'constructor', closed);
    if (family === Function.prototype) everywhere('Function', closed);
  }
  for (const name of ['setTimeout', 'setInterval']) {
    const native = self[name];
    everywhere(name, function (handler, ...rest) {
      if (typeof handler !== 'function') throw new Error(NO_SCRIPT);
      return native.call(self, handler, ...rest);
    });
  }

  // Network.
  const nativeFetch = self.fetch;
  everywhere('fetch', function (input, init) {
    const request = typeof Request === 'function' && input instanceof Request;
    const { address, refused } = route(request ? input.url : input, true);
    return address
      ? nativeFetch.call(self, request ? input : address, init)
      : Promise.reject(new TypeError(refused));
  });
  const nativeOpen = XMLHttpRequest.prototype.open;
  lock(XMLHttpRequest.prototype, 'open', function (method, url, ...rest) {
    const { address, refused } = route(url, true);
    if (!address) throw new DOMException(refused, 'NetworkError');
    return nativeOpen.call(this, method, address, ...rest);
  });
  // Scripts: only the files of the bundled engine.
  const ENGINE = new URL('../../vendor/webr/', self.location.href).href;
  const nativeImport = self.importScripts;
  everywhere('importScripts', function (...urls) {
    const addresses = urls.map(url => {
      try {
        return new URL(String(url), self.location.href).href;
      } catch {
        return '';
      }
    });
    if (!addresses.every(address => address.startsWith(ENGINE)))
      throw new Error(refusal(english ? 'load this script' : 'caricare questo script'));
    return nativeImport.apply(self, addresses);
  });
  // webR replaces WebSocket and Worker with proxies served by the page, where the policy of the page
  // and its own limit on workers apply. Until then, and in any mode where webR keeps the native
  // ones, they stay unusable from the engine.
  const blocked = function () {
    throw new Error(refusal(english ? 'open this channel' : 'aprire questo canale'));
  };
  for (const name of ['WebSocket', 'Worker']) if (name in self) lock(self, name, blocked, true);
  for (const name of ['SharedWorker', 'EventSource', 'WebTransport', 'BroadcastChannel'])
    if (name in self) everywhere(name, blocked);

  // Storage of the site. The engine keeps only the databases of its own file system, which the
  // laboratory mounts for the package cache (IDBFS: the name is an absolute path, the schema version
  // is the one below). The projects of the laboratory and the application cache are out of reach.
  const IDBFS_SCHEMA = 21;
  if ('caches' in self) everywhere('caches', undefined);
  if (typeof CacheStorage === 'function')
    for (const name of ['open', 'match', 'has', 'delete', 'keys'])
      lock(CacheStorage.prototype, name, () =>
        Promise.reject(new Error(refusal(english ? 'use the cache of the site' : 'usare la cache del sito'))),
      );
  if (typeof IDBFactory === 'function') {
    const own = name => typeof name === 'string' && name.startsWith('/');
    const open = IDBFactory.prototype.open;
    const remove = IDBFactory.prototype.deleteDatabase;
    const list = IDBFactory.prototype.databases;
    const denied = () =>
      new DOMException(refusal(english ? 'open this storage' : 'aprire questo archivio'), 'SecurityError');
    lock(IDBFactory.prototype, 'open', function (database, version) {
      if (!own(database) || version !== IDBFS_SCHEMA) throw denied();
      return open.call(this, database, version);
    });
    lock(IDBFactory.prototype, 'deleteDatabase', function (database) {
      if (!own(database)) throw denied();
      return remove.call(this, database);
    });
    if (list)
      lock(IDBFactory.prototype, 'databases', function () {
        return list.call(this).then(all => all.filter(entry => own(entry.name)));
      });
  }
  if (typeof StorageManager === 'function' && StorageManager.prototype.getDirectory)
    lock(StorageManager.prototype, 'getDirectory', () =>
      Promise.reject(
        new Error(refusal(english ? 'use the private files of the site' : 'usare i file privati del sito')),
      ),
    );
})();

importScripts(new URL('../../vendor/webr/webr-worker.js', self.location.href).href);
