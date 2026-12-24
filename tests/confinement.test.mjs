import { it } from '../site/assets/i18n.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { siteOrigin } from '../site/assets/workspace.mjs';

// assets/r-worker.js runs here inside a bare context that imitates a worker: the checks cover the
// decisions of the confinement, not the browser. tests/security_runtime.py repeats the attacks in
// Chromium with the real engine.
const read = path => readFileSync(new URL(path.replace('../', '../site/'), import.meta.url), 'utf8');
const source = read('../assets/r-worker.js');
const list = name => {
  const a = source.indexOf(`const ${name} = new Set([`);
  const b = source.indexOf('\n  ]);', a);
  assert.ok(a >= 0 && b > a, name);
  return JSON.parse(
    '[' +
      source
        .slice(source.indexOf('\n', a), b)
        .replace(/^\s*\/\/.*$/gm, '')
        .replace(/,\s*$/, '') +
      ']',
  );
};
const constant = name => JSON.parse(new RegExp(`const ${name} = (".*");`).exec(source)[1]);
const TRUSTED = list('TRUSTED');
const RESERVED = list('RESERVED');
const LIBRARIES = list('LIBRARIES');
const HEAD = constant('HEAD');
const READ_MID = constant('READ_MID');
const READ_TAIL = constant('READ_TAIL');
const SAVE_MID = constant('SAVE_MID');
const SAVE_DEST = constant('SAVE_DEST');
const SAVE_TAIL = constant('SAVE_TAIL');
const quote = text => '`' + text + '`';
const readForm = (url, headers = []) => HEAD + url + READ_MID + headers.map(quote).join(',') + READ_TAIL;
const saveForm = (url, path, headers = []) =>
  HEAD + url + SAVE_MID + headers.map(quote).join(',') + SAVE_DEST + path + SAVE_TAIL;

class RError extends Error {}
function engine(page = 'https://lab.example/Ars_Programmandi/') {
  const calls = {
    fetch: [],
    open: [],
    scripts: [],
    databases: [],
    downloads: [],
    warnings: [],
    listeners: [],
    reports: [],
    records: [],
  };
  const context = vm.createContext({
    URL,
    DOMException,
    console: { warn: (...a) => calls.warnings.push(a.join(' ')) },
  });
  const run = code => vm.runInContext(code, context);
  run('globalThis.self=globalThis;');
  const self = run('self');
  self.location = new URL('assets/r-worker.js', page);
  self.addEventListener = (type, listener) => calls.listeners.push([type, listener]);
  self.fetch = input => {
    calls.fetch.push(typeof input === 'string' ? input : input.url);
    return Promise.resolve('sent');
  };
  self.importScripts = (...urls) => {
    calls.scripts.push(...urls);
  };
  self.postMessage = data => calls.reports.push(data);
  self.performance = { now: () => calls.time ?? 0 };
  // Emscripten's allocate(): copies the bytes into the heap of the engine and returns their address.
  self.allocate = (bytes, kind) => {
    calls.records.push([Array.from(bytes), kind]);
    return 0x10000 + 8 * calls.records.length;
  };
  self.Request = class Request {
    constructor(url) {
      this.url = url;
    }
  };
  self.XMLHttpRequest = class XMLHttpRequest {
    open(method, url) {
      calls.open.push(url);
    }
  };
  for (const name of [
    'WebSocket',
    'Worker',
    'SharedWorker',
    'EventSource',
    'WebTransport',
    'BroadcastChannel',
  ])
    self[name] = class {
      constructor() {
        this.native = name;
      }
    };
  self.caches = { open: () => Promise.resolve('cache') };
  self.CacheStorage = class CacheStorage {
    open() {
      return Promise.resolve('cache');
    }
    match() {}
    has() {}
    delete() {}
    keys() {}
  };
  self.IDBFactory = class IDBFactory {
    open(name, version) {
      calls.databases.push(['open', name, version]);
      return 'request';
    }
    deleteDatabase(name) {
      calls.databases.push(['delete', name]);
      return 'request';
    }
    databases() {
      return Promise.resolve([
        { name: '/lab-r-library-v060' },
        { name: 'GeoStat-Lab-R-v1' },
        { name: 'emscripten_filesystem' },
      ]);
    }
  };
  self.indexedDB = new self.IDBFactory();
  self.StorageManager = class StorageManager {
    getDirectory() {
      return Promise.resolve('directory');
    }
  };
  self.Module = {
    allocateUTF8OnStack: text => text,
    _Rf_error: message => {
      throw new RError(message);
    },
    downloadFileContent: (url, headers) => {
      calls.downloads.push([url, headers]);
      return { status: 404 };
    },
  };
  vm.runInContext(source, context, { filename: 'r-worker.js' });
  const message = data => {
    let stopped = false;
    for (const [type, listener] of calls.listeners)
      if (type === 'message')
        listener({
          data,
          stopImmediatePropagation() {
            stopped = true;
          },
        });
    return stopped;
  };
  return { self, run, calls, message };
}
const rError = (fn, pattern) =>
  assert.throws(fn, error => error instanceof RError && pattern.test(error.message));
const NO_LIBRARY =
  /non può caricare questa libreria: contiene JavaScript che il laboratorio non ha verificato\.$/;
const jsError = (fn, pattern = /non può eseguire JavaScript in questo laboratorio\.$/) =>
  assert.throws(fn, error => !(error instanceof RError) && pattern.test(error.message));
// Values built inside the context belong to another realm: compare errors by name and data by value.
const typeError = fn => assert.throws(fn, error => error.name === 'TypeError');
// A refused url() read is answered with the address of a response record: HTTP 403, no content.
const RECORD = [[0x93, 1, 0, 0, 0, 0, 0, 0], 0];
const refusedRead = (lab, code) => {
  const before = [lab.calls.downloads.length, lab.calls.records.length];
  const address = lab.self.eval(code);
  assert.equal(address, 0x10000 + 8 * lab.calls.records.length);
  assert.deepEqual(plain(lab.calls.records.at(-1)), RECORD);
  assert.deepEqual([lab.calls.downloads.length, lab.calls.records.length], [before[0], before[1] + 1]);
};
const sites = lab =>
  plain(lab.calls.reports).map(report => {
    assert.equal(report.type, 'lab-r-refused');
    return report.site;
  });
const plain = value => JSON.parse(JSON.stringify(value));

test('the confinement loads only the bundled webR worker, after its own setup', () => {
  const { calls } = engine();
  assert.deepEqual(calls.scripts, ['https://lab.example/Ars_Programmandi/vendor/webr/webr-worker.js']);
  assert.equal(source.match(/^importScripts\(/gm).length, 1);
  assert.ok(
    source
      .trimEnd()
      .endsWith("importScripts(new URL('../vendor/webr/webr-worker.js', self.location.href).href);"),
  );
});

test('eval runs the snippets of the bundle and nothing else', () => {
  const { self, run, calls } = engine();
  assert.equal(TRUSTED.length, 58);
  for (const snippet of TRUSTED) assert.equal(typeof self.eval(snippet), 'function', snippet.slice(0, 60));
  // Text in the shape of a library's own is refused under that name, the rest as JavaScript.
  for (const code of [
    '1+1',
    'self.pwned=1',
    'fetch("https://evil.example")',
    ' ' + TRUSTED[0],
    TRUSTED[0] + ' ',
    TRUSTED[0] + 'self.pwned=1;',
    TRUSTED[0].replace('=>', '=> self.pwned=1,'),
  ]) {
    const pattern = code.startsWith('(') ? NO_LIBRARY : undefined;
    jsError(() => self.eval(code), pattern);
    jsError(() => run(`eval(${JSON.stringify(code)})`), pattern);
    jsError(() => run(`(0,eval)(${JSON.stringify(code)})`), pattern);
    jsError(() => run(`globalThis.eval(${JSON.stringify(code)})`), pattern);
  }
  for (const value of [undefined, null, 7, { toString: () => TRUSTED[0] }, [TRUSTED[0]]])
    jsError(() => self.eval(value));
  assert.equal(self.pwned, undefined);
  assert.ok(calls.warnings.some(text => text.includes('JavaScript rifiutato')));
});

test('text carried by the library of a package runs only if it is one of the reviewed texts', () => {
  const { self, calls } = engine();
  // SHA-256 of the texts read on 2026-12-12 in the libraries served by https://repo.r-wasm.org for
  // R 4.6: s2 1.1.7, later 1.4.2.9000 and sodium 1.4.0 (two texts). A transcription slip in
  // assets/r-worker.js would leave those packages, and sf with them, unable to load.
  assert.deepEqual(
    LIBRARIES.map(text => createHash('sha256').update(text).digest('hex')),
    [
      '4e4706f5daea552f421cfb206dab979ec7da25abf1e9707be9c3214a952bd943',
      'e43a828d696d8e6e5220f2ef999c5ad614e006b1a25e2454ed6c4c28f8ac8f9f',
      '208bb8f9a9907e374d05dcca509154e4d323510af34528264fd0678d0de611e8',
      '2c301159bf384b4da81c9b4418dcf6c5bb234ab02d7bd97e2006364295ef2dcb',
    ],
  );
  for (const text of LIBRARIES) {
    assert.equal(typeof self.eval(text), 'function', text.slice(0, 60));
    assert.ok(!TRUSTED.includes(text) && !RESERVED.includes(text));
    // Reviewed means: no network, no storage, no channel to the page, no code built from text.
    assert.ok(
      !/fetch|XMLHttpRequest|importScripts|WebSocket|Worker|indexedDB|caches|\beval\b|\bFunction\b|postMessage|import\s*\(|Module\.FS|downloadFileContent/.test(
        text,
      ),
      text.slice(0, 60),
    );
  }
  // Any other library is refused as a whole, among them the functions with which V8 would run JavaScript.
  for (const code of [
    '() => { { return 42; } };',
    "($0) => { { fetch('https://evil.example/' + $0); } };",
    LIBRARIES[0] + ' ',
    LIBRARIES[0].replace("'undefined'", "'undefined' || (self.pwned = 1)"),
    '() => 1;',
    '(ctx,str) => { const worker = globalThis._webr_v8_handles.get(ctx); self.pwned = 1; return 0; };',
  ])
    jsError(() => self.eval(code), NO_LIBRARY);
  assert.equal(self.pwned, undefined);
  assert.equal(calls.warnings.filter(text => text.includes('JavaScript rifiutato')).length, 6);
});

test('webr::eval_js and the persistence snippets end as ordinary R errors', () => {
  const { self } = engine();
  for (const code of [
    'globalThis.Module.webr.evalJs(0x1d96658, 0)',
    'globalThis.Module.webr.evalJs(0xabc, 1)',
  ])
    rError(() => self.eval(code), /non può eseguire JavaScript/);
  for (const code of [
    'globalThis.Module.webr.evalJs(0x1, 0);self.pwned=1',
    'globalThis.Module.webr.evalJs(self.pwned=1, 0)',
  ])
    jsError(() => self.eval(code));
  assert.equal(RESERVED.length, 4);
  for (const marker of [
    'Module.FS.syncfs(',
    'filesystems.IDBFS',
    'filesystems.NODEFS',
    'Module.mountDriveFS(',
  ])
    assert.equal(RESERVED.filter(s => s.includes(marker)).length, 1, marker);
  for (const snippet of RESERVED) {
    assert.ok(!TRUSTED.includes(snippet));
    const stub = self.eval(snippet);
    rError(() => stub(1, 2, 3), /archivi persistenti/);
  }
  assert.equal(self.pwned, undefined);
});

test('the gate cannot be replaced or bypassed through function constructors and timers', () => {
  const { self, run } = engine();
  const gate = self.eval;
  run('try{eval=function(){return "open";};}catch{}');
  assert.throws(() => run('"use strict";eval=1;'));
  typeError(() => run('Object.defineProperty(self,"eval",{value:()=>"open"})'));
  assert.equal(run('delete self.eval'), false);
  assert.equal(self.eval, gate);
  for (const code of [
    'new Function("return 1")',
    'Function("return 1")',
    '(function(){}).constructor("return 1")',
    '(()=>{}).constructor("return 1")',
    '(async()=>{}).constructor("return 1")',
    '(function*(){}).constructor("yield 1")',
    '(async function*(){}).constructor("yield 1")',
    'Reflect.construct(Function,["return 1"])',
    'setTimeout("self.pwned=1",0)',
    'setInterval("self.pwned=1",1000)',
  ])
    jsError(() => run(code));
  assert.equal(run('(function(){}) instanceof Function&&typeof (()=>1)==="function"'), true);
  typeError(() => run('Object.defineProperty(Function.prototype,"constructor",{value:1})'));
});

test('downloads run only as the two webR forms, towards permitted sites', () => {
  const lab = engine();
  const { self, calls, message } = lab;
  for (const url of [
    'https://lab.example/Ars_Programmandi/dati.csv',
    'dati.csv',
    '/altro/dati.csv',
    'https://repo.r-wasm.org/bin/emscripten/contrib/4.6/PACKAGES.rds',
    'HTTPS://REPO.R-WASM.ORG/x',
  ]) {
    assert.equal(self.eval(readForm(url)), null);
    assert.equal(
      self.eval(saveForm(url, '/tmp/Rtmp/file con spazi.rds', ['X-Uno: valore uno', 'Accept: text/plain'])),
      404,
    );
  }
  assert.equal(calls.downloads.length, 10);
  assert.deepEqual(plain(calls.downloads.at(-1)), [
    'HTTPS://REPO.R-WASM.ORG/x',
    ['X-Uno: valore uno', 'Accept: text/plain'],
  ]);
  // A refusal is the answer of a failed request, never an R error: the C code of webR goes on to
  // release what it allocated.
  const foreign = [
    'https://evil.example/x',
    'https://lab.example.evil.example/x',
    'https://lab.example@evil.example/x',
    '//evil.example/x',
    'https://repo.r-wasm.org.evil.example/x',
    'https://repo.r-wasm.org:444/x',
    'http://repo.r-wasm.org/x',
    'http://lab.example/Ars_Programmandi/x',
  ];
  for (const url of foreign) {
    refusedRead(lab, readForm(url));
    assert.equal(self.eval(saveForm(url, 'x.rds')), 403);
  }
  for (const url of [
    'ftp://lab.example/x',
    'file:///etc/passwd',
    'javascript:self.pwned=1',
    'blob:https://lab.example/1',
    'data:text/plain,x',
    'ws://lab.example/x',
    'https://',
  ])
    refusedRead(lab, readForm(url));
  assert.equal(calls.downloads.length, 10);
  // The page hears which site was refused: once per site, four sites at most for each of its requests.
  assert.deepEqual(sites(lab), [
    'https://evil.example',
    'https://lab.example.evil.example',
    'https://repo.r-wasm.org.evil.example',
    'https://repo.r-wasm.org:444',
  ]);
  // An address that cannot be authorised (other schemes, plain HTTP from an HTTPS laboratory) is
  // reported without a site.
  assert.equal(message({ type: 'request' }), false);
  refusedRead(lab, readForm('ftp://lab.example/x'));
  refusedRead(lab, readForm('http://lab.example/x'));
  assert.deepEqual(sites(lab).slice(4), ['']);
  // The user agrees to one site: only that origin opens.
  refusedRead(lab, readForm('https://dati.example/a.csv'));
  assert.equal(sites(lab).at(-1), 'https://dati.example');
  assert.equal(message({ type: 'lab-r-network', origin: 'https://dati.example' }), true);
  assert.equal(self.eval(readForm('https://dati.example/a.csv')), null);
  refusedRead(lab, readForm('https://altro.dati.example/a.csv'));
  assert.equal(calls.downloads.length, 11);
});

test('text spliced into a download cannot leave its template literal', t => {
  const lab = engine();
  const { self, calls } = lab;
  const ok = 'https://lab.example/x';
  let reached = 0;
  self.pwned = () => {
    reached++;
  };
  // A lone dollar sign is ordinary text (OData addresses use it); "${", backticks and backslashes are not.
  assert.equal(self.eval(readForm(ok + '?$top=5&costo=10$', ['Filtro: $a'])), null);
  assert.equal(self.eval(saveForm(ok + '?$select=a', '/tmp/$R/a$', ['a: $'])), 404);
  assert.deepEqual(plain(calls.downloads), [
    [ok + '?$top=5&costo=10$', ['Filtro: $a']],
    [ok + '?$select=a', ['a: $']],
  ]);
  const refusedDownloads = [
    readForm(ok + '`+self.pwned(1)+`'),
    readForm(ok + '${self.pwned(1)}'),
    readForm(ok + '\\'),
    readForm(ok + '\\`'),
    readForm(ok + '$`+self.pwned(1)+`'),
    readForm(ok, ['a: b`,self.pwned(1),`c']),
    readForm(ok, ['a: ${self.pwned(1)}']),
    readForm(ok, ['a\\']),
    readForm(ok, ['$${self.pwned(1)}']),
    saveForm(ok, 'x`);self.pwned(1);(`'),
    saveForm(ok, '${self.pwned(1)}'),
    saveForm(ok, 'x\\'),
    saveForm(ok, 'x', ['a`+self.pwned(1)+`']),
    readForm(ok) + 'self.pwned(1);',
    readForm(ok).replace('return null;', 'self.pwned(1);return null;'),
    saveForm(ok, 'x').replace("'w+'", "'w+',self.pwned(1)"),
    readForm(ok) + '\n',
    readForm(ok).replace(READ_MID, '`,[ '),
    saveForm(ok, 'x').replace(SAVE_MID, '`, [ '),
    HEAD + ok,
    readForm(ok, ['a']).replace('`a`', '`a`,'),
    readForm(ok, ['a']).replace('`a`', ',`a`'),
    readForm(ok, ['a']).replace('`a`', '`a``b`'),
    readForm(ok, ['a']).replace('`a`', 'self.pwned(1)'),
  ];
  for (const code of refusedDownloads) refusedRead(lab, code);
  assert.deepEqual(sites(lab), ['']);
  for (const code of [
    ';self.pwned(1);' + readForm(ok),
    ' ' + readForm(ok),
    readForm(ok).replace('Module.downloadFileContent', 'self.pwned'),
    readForm(ok).replace('(() => {', '(() => {self.pwned(1);'),
  ])
    jsError(() => self.eval(code));
  assert.equal(reached, 0);
  assert.equal(calls.downloads.length, 2);
  // Deterministic mutations of valid requests: whatever still runs is one of the two forms with inert parts.
  let seed = 20261212;
  const random = n => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return seed % n;
  };
  const alphabet = ['`', '$', '{', '}', '\\', ')', '(', ';', ',', ' ', 'a', '/', '.', "'", '"', '\n'];
  const inert = text => !/[`\\]|\$\{/.test(text);
  let ran = 0;
  let refused = 0;
  for (let i = 0; i < 4000; i++) {
    const base =
      i % 2
        ? readForm('https://lab.example/dati/a.csv', i % 4 === 1 ? ['A: b', 'C: d'] : [])
        : saveForm('https://repo.r-wasm.org/p.rds', '/tmp/R/p.rds', i % 4 === 0 ? ['A: b'] : []);
    const at = random(base.length + 1);
    const kind = random(3);
    const insert = alphabet[random(alphabet.length)];
    const code =
      kind === 0
        ? base.slice(0, at) + insert + base.slice(at)
        : kind === 1
          ? base.slice(0, at) + base.slice(at + 1)
          : base.slice(0, at) + insert + base.slice(at + 1);
    const before = calls.downloads.length;
    try {
      self.eval(code);
    } catch {
      /* text that is not a download at all */
    }
    if (calls.downloads.length === before) {
      refused++;
      continue;
    }
    ran++;
    // What ran is exactly one of the two forms, rebuilt here from the parts the engine received.
    const [url, headers] = plain(calls.downloads.at(-1));
    const path = code.includes(SAVE_DEST)
      ? code.slice(code.indexOf(SAVE_DEST) + SAVE_DEST.length, code.length - SAVE_TAIL.length)
      : '';
    assert.ok(inert(url) && headers.every(inert) && inert(path), code);
    assert.ok(code === readForm(url, headers) || code === saveForm(url, path, headers), code);
    assert.ok(
      ['https://lab.example', 'https://repo.r-wasm.org'].includes(
        new URL(url, 'https://lab.example/Ars_Programmandi/assets/r-worker.js').origin,
      ),
      url,
    );
  }
  t.diagnostic(`4000 mutazioni: ${ran} eseguite come forma valida, ${refused} rifiutate`);
  assert.ok(ran > 150 && refused > 3000, `${ran} eseguite, ${refused} rifiutate`);
  assert.equal(reached, 0);
});

test('fetch, XMLHttpRequest and importScripts follow the same list of sites', async () => {
  const { self, calls, message } = engine();
  assert.equal(await self.fetch('dati.csv'), 'sent');
  assert.equal(await self.fetch(new self.Request('https://repo.r-wasm.org/x')), 'sent');
  assert.equal(await self.fetch('blob:https://lab.example/1'), 'sent');
  assert.deepEqual(calls.fetch, [
    'https://lab.example/Ars_Programmandi/assets/dati.csv',
    'https://repo.r-wasm.org/x',
    'blob:https://lab.example/1',
  ]);
  for (const input of [
    'https://evil.example/x',
    new self.Request('https://evil.example/x'),
    new URL('https://evil.example/x'),
    'ftp://lab.example/x',
    'javascript:1',
  ]) {
    await assert.rejects(
      self.fetch(input),
      error => error.name === 'TypeError' && /non è autorizzato|non può contattare/.test(error.message),
    );
  }
  assert.equal(calls.fetch.length, 3);
  const request = new self.XMLHttpRequest();
  request.open('GET', '../vendor/webr/R.wasm');
  request.open('GET', 'https://repo.r-wasm.org/x', false);
  assert.deepEqual(calls.open, [
    'https://lab.example/Ars_Programmandi/vendor/webr/R.wasm',
    'https://repo.r-wasm.org/x',
  ]);
  // The address is read once: an object cannot answer the check and the request differently.
  let turn = 0;
  const shifting = { toString: () => (turn++ ? 'https://evil.example/x' : 'https://lab.example/x') };
  request.open('GET', shifting);
  assert.equal(calls.open.at(-1), 'https://lab.example/x');
  for (const url of [
    'https://evil.example/x',
    '//evil.example/x',
    'https://lab.example:8443/x',
    'file:///x',
  ]) {
    assert.throws(
      () => request.open('GET', url),
      error => error.name === 'NetworkError' && /^Ars Programmandi: /.test(error.message),
    );
  }
  assert.equal(calls.open.length, 3);
  self.importScripts('https://lab.example/Ars_Programmandi/vendor/webr/R.js');
  assert.equal(calls.scripts.at(-1), 'https://lab.example/Ars_Programmandi/vendor/webr/R.js');
  message({ type: 'lab-r-network', origin: 'https://dati.example' });
  for (const url of [
    'https://lab.example/Ars_Programmandi/assets/app.mjs',
    'https://lab.example/Altro_Sito/vendor/webr/R.js',
    'https://lab.example/Ars_Programmandi/vendor/webr/../../x.js',
    'https://repo.r-wasm.org/x.js',
    'https://dati.example/x.js',
    'blob:https://lab.example/1',
    'data:text/javascript,1',
    'https://evil.example/Ars_Programmandi/vendor/webr/R.js',
  ]) {
    assert.throws(() => self.importScripts(url), /non può caricare questo script/);
  }
  assert.throws(
    () =>
      self.importScripts(
        'https://lab.example/Ars_Programmandi/vendor/webr/R.js',
        'https://evil.example/x.js',
      ),
    /non può caricare/,
  );
  assert.equal(calls.scripts.length, 2);
});

test('only the page can add a site, and only a complete HTTPS origin', () => {
  const secure = engine();
  for (const origin of [
    'https://dati.example/percorso',
    'https://dati.example/',
    'https://*.example',
    '*',
    'http://dati.example',
    'ftp://dati.example',
    'javascript:1',
    '',
    null,
    undefined,
    7,
    ['https://dati.example'],
    { toString: () => 'https://dati.example' },
    'https://DATI.example',
    'https://dati.example:443',
  ]) {
    assert.equal(secure.message({ type: 'lab-r-network', origin }), true, String(origin));
  }
  refusedRead(secure, readForm('https://dati.example/a'));
  refusedRead(secure, readForm('http://dati.example/a'));
  assert.deepEqual(sites(secure), ['https://dati.example', '']);
  assert.equal(secure.message({ type: 'lab-r-network', origin: 'https://dati.example' }), true);
  assert.equal(secure.self.eval(readForm('https://dati.example/a')), null);
  // Messages of webR pass untouched.
  for (const data of [{ type: 'request', data: {} }, { type: 'lab-r-other' }, null, 'testo', undefined])
    assert.equal(secure.message(data), false);
  // Plain HTTP can be authorised only while the laboratory itself is served over HTTP (development).
  const local = engine('http://127.0.0.1:8000/');
  refusedRead(local, readForm('http://127.0.0.1:9000/a'));
  assert.deepEqual(sites(local), ['http://127.0.0.1:9000']);
  local.message({ type: 'lab-r-network', origin: 'http://127.0.0.1:9000' });
  assert.equal(local.self.eval(readForm('http://127.0.0.1:9000/a')), null);
});

test('channels, site cache and databases of the laboratory are out of reach', async () => {
  const { self, run, calls } = engine();
  for (const name of [
    'WebSocket',
    'Worker',
    'SharedWorker',
    'EventSource',
    'WebTransport',
    'BroadcastChannel',
  ])
    assert.throws(() => new self[name]('https://evil.example'), /non può aprire questo canale/, name);
  // webR installs its own proxies for the first two; the others stay closed.
  class Proxy {}
  self.WebSocket = Proxy;
  self.Worker = Proxy;
  assert.equal(self.WebSocket, Proxy);
  assert.equal(self.Worker, Proxy);
  for (const name of ['SharedWorker', 'EventSource', 'WebTransport', 'BroadcastChannel']) {
    run(`try{${name}=function(){};}catch{}`);
    assert.throws(() => new self[name](), /non può aprire/);
  }
  assert.equal(self.caches, undefined);
  await assert.rejects(self.CacheStorage.prototype.open.call({}, 'lab-r-shell'), /cache del sito/);
  await assert.rejects(self.CacheStorage.prototype.keys.call({}), /cache del sito/);
  assert.equal(self.indexedDB.open('/lab-r-library-v060', 21), 'request');
  for (const [name, version] of [
    ['GeoStat-Lab-R-v1', 1],
    ['GeoStat-Lab-R-v1', 21],
    ['emscripten_filesystem', 1],
    ['/lab-r-library-v060', 22],
    ['/lab-r-library-v060', undefined],
    ['lab-r-library', 21],
    ['', 21],
    [{ toString: () => '/x' }, 21],
  ]) {
    assert.throws(
      () => self.indexedDB.open(name, version),
      error => error.name === 'SecurityError',
      `${name}@${version}`,
    );
  }
  assert.equal(self.indexedDB.deleteDatabase('/lab-r-library-v060'), 'request');
  assert.throws(
    () => self.indexedDB.deleteDatabase('GeoStat-Lab-R-v1'),
    error => error.name === 'SecurityError',
  );
  assert.deepEqual(calls.databases, [
    ['open', '/lab-r-library-v060', 21],
    ['delete', '/lab-r-library-v060'],
  ]);
  assert.deepEqual(plain(await self.indexedDB.databases()), [{ name: '/lab-r-library-v060' }]);
  await assert.rejects(self.StorageManager.prototype.getDirectory.call({}), /file privati/);
  for (const [owner, name] of [
    ['XMLHttpRequest.prototype', 'open'],
    ['IDBFactory.prototype', 'open'],
    ['IDBFactory.prototype', 'databases'],
    ['CacheStorage.prototype', 'open'],
    ['self', 'fetch'],
    ['self', 'importScripts'],
    ['self', 'caches'],
    ['self', 'setTimeout'],
  ]) {
    typeError(() => run(`Object.defineProperty(${owner},${JSON.stringify(name)},{value:1})`));
  }
});

test('the page starts the engine only through the confinement and asks about refused sites', () => {
  const app = read('../assets/app.mjs');
  const a = app.indexOf('let engineWorker=null;');
  const b = app.indexOf('let r=null,', a);
  assert.ok(a > 0 && b > a);
  const created = [];
  const posted = [];
  const logs = [];
  const answers = [];
  class Worker {
    constructor(url, options) {
      created.push([String(url), options]);
      this.listeners = [];
    }
    postMessage(data) {
      posted.push(data);
    }
    addEventListener(type, listener) {
      this.listeners.push([type, listener]);
    }
  }
  const context = vm.createContext({
    it,
    LANG: 'it',
    Worker,
    URL,
    DOMException,
    String,
    BASE: 'https://lab.example/Ars_Programmandi/vendor/webr/',
    MODULE: 'https://lab.example/Ars_Programmandi/assets/app.mjs',
    siteOrigin,
    location: { protocol: 'https:' },
    purging: false,
    log: text => logs.push(text),
    confirm: text => {
      answers.push(text);
      return answers.length > 1;
    },
  });
  vm.runInContext(
    'globalThis.globalThis=globalThis;' +
      app.slice(a, b).replaceAll('import.meta.url', 'MODULE') +
      ';globalThis.offerSites=offerSites;',
    context,
  );
  const Locked = context.Worker;
  assert.notEqual(Locked, Worker);
  for (const url of [
    'https://evil.example/w.js',
    'blob:https://lab.example/1',
    'data:text/javascript,1',
    'https://lab.example/Ars_Programmandi/assets/r-worker.js',
    'https://lab.example/Ars_Programmandi/vendor/webr/webr-worker.js?x',
    'https://lab.example/Ars_Programmandi/vendor/webr/R.js',
  ]) {
    assert.throws(
      () => new Locked(url),
      error => error.name === 'SecurityError',
      url,
    );
  }
  assert.equal(created.length, 0);
  const worker = new Locked('https://lab.example/Ars_Programmandi/vendor/webr/webr-worker.js', {
    name: 'webR',
  });
  assert.ok(worker instanceof Worker);
  // The worker receives the language of the page as its name.
  assert.deepEqual(
    created.map(([url, options]) => [url, { ...options }]),
    [['https://lab.example/Ars_Programmandi/assets/r-worker.js', { name: 'it' }]],
  );
  // The engine reports through messages that webR never sees; anything else passes untouched.
  const deliver = (target, data) => {
    let stopped = false;
    for (const [type, listener] of target.listeners)
      if (type === 'message')
        listener({
          data,
          stopImmediatePropagation() {
            stopped = true;
          },
        });
    return stopped;
  };
  const refused = site => assert.equal(deliver(worker, { type: 'lab-r-refused', site }), true);
  for (const data of [
    { type: 'response', data: {} },
    { type: 'lab-r-network', origin: 'https://dati.example' },
    null,
    'testo',
  ])
    assert.equal(deliver(worker, data), false);
  context.offerSites();
  assert.equal(answers.length + logs.length, 0, 'nothing refused, nothing asked');
  refused('https://dati.example');
  refused('https://dati.example');
  context.offerSites(); // first answer: no
  assert.equal(answers.length, 1);
  assert.equal(posted.length, 0);
  assert.ok(answers[0].includes('https://dati.example') && answers[0].includes('progetto aperto'));
  assert.deepEqual(logs.splice(0), [
    'Sito non autorizzato: https://dati.example. La scelta vale fino al prossimo riavvio di R.',
  ]);
  refused('https://dati.example');
  context.offerSites(); // not asked again in this session of R
  assert.equal(answers.length, 1);
  assert.deepEqual(logs.splice(0), ['Sito non autorizzato in questa sessione di R: https://dati.example.']);
  refused('https://altri.example');
  context.offerSites(); // second answer: yes
  assert.deepEqual(plain(posted), [{ type: 'lab-r-network', origin: 'https://altri.example' }]);
  assert.ok(
    logs.splice(0)[0].startsWith('Sito autorizzato fino al prossimo riavvio di R: https://altri.example.'),
  );
  // What cannot be authorised is explained and never proposed; a report is a claim, checked again here.
  for (const site of [
    '',
    'http://dati.example',
    'https://dati.example/x',
    undefined,
    { toString: () => 'https://x.example' },
  ])
    refused(site);
  context.offerSites();
  assert.equal(answers.length, 2);
  assert.equal(posted.length, 1);
  assert.ok(
    logs.length >= 1 &&
      logs
        .splice(0)
        .every(text => text === 'Il motore R ha chiesto un indirizzo che il laboratorio non consente.'),
  );
  // A flood of sites becomes a handful of questions.
  for (let i = 0; i < 50; i++) refused(`https://sito${i}.example`);
  context.offerSites();
  assert.equal(answers.length, 6);
  assert.equal(posted.length, 5);
  logs.length = 0;
  const again = new Locked('https://lab.example/Ars_Programmandi/vendor/webr/webr-worker.js'); // a restarted engine forgets refusals
  assert.equal(deliver(again, { type: 'lab-r-refused', site: 'https://dati.example' }), true);
  context.offerSites();
  assert.equal(answers.length, 7);
  // No other place of the application creates workers or reaches the engine worker.
  for (const path of [
    '../assets/app.mjs',
    '../assets/advanced.mjs',
    '../assets/workspace.mjs',
    '../assets/core.mjs',
    '../assets/security.mjs',
    '../assets/storage.mjs',
    '../assets/zip.mjs',
    '../assets/rmd.mjs',
  ]) {
    assert.ok(!/new\s+(?:Shared)?Worker\s*\(/.test(read(path)), path);
  }
  assert.equal(app.match(/engineWorker\.postMessage\(/g).length, 1);
});

test('siteOrigin accepts only a complete origin over HTTPS', () => {
  assert.equal(siteOrigin('https://dati.example'), 'https://dati.example');
  assert.equal(siteOrigin('https://xn--80ak6aa92e.com:8443'), 'https://xn--80ak6aa92e.com:8443');
  assert.equal(siteOrigin('http://127.0.0.1:9000'), '');
  assert.equal(siteOrigin('http://127.0.0.1:9000', true), 'http://127.0.0.1:9000');
  for (const value of [
    '',
    'https://dati.example/',
    'https://dati.example/x',
    'https://dati.example:443',
    'https://DATI.example',
    'https://user@dati.example',
    'https://аpple.example',
    'javascript:alert(1)',
    'ftp://dati.example',
    'blob:https://dati.example/1',
    'null',
    '*',
    'https://' + 'a'.repeat(300) + '.example',
    null,
    undefined,
    7,
    {},
    ['https://dati.example'],
    { toString: () => 'https://dati.example' },
  ]) {
    assert.equal(siteOrigin(value, true), '', String(value));
  }
  // The engine applies the same rule to what it reports and accepts.
  assert.ok(
    source.includes(
      "return typeof value === 'string' && target.origin === value && (target.protocol === 'https:' || (target.protocol === 'http:' && self.location.protocol === 'http:')) ? value : '';",
    ),
  );
});

test('default sites, document policy and offline shell agree with the confinement', () => {
  const html = read('../r.html');
  const sw = read('../sw.js');
  const policy = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
  const directive = name =>
    policy
      .split(';')
      .map(part => part.trim().split(/\s+/))
      .find(part => part[0] === name)
      ?.slice(1);
  assert.deepEqual(directive('connect-src'), ["'self'", 'https://repo.r-wasm.org']);
  assert.ok(source.includes("const NETWORK = new Set([self.location.origin, 'https://repo.r-wasm.org']);"));
  assert.deepEqual(directive('script-src'), ["'self'", "'wasm-unsafe-eval'"]);
  assert.deepEqual(directive('worker-src'), ["'self'", 'blob:']);
  assert.ok(sw.includes("'assets/r-worker.js'"));
  // First-party code keeps no sink that turns text into markup or code (eval inside R source is R's).
  for (const path of [
    '../assets/app.mjs',
    '../assets/advanced.mjs',
    '../assets/workspace.mjs',
    '../assets/core.mjs',
    '../assets/security.mjs',
    '../assets/storage.mjs',
    '../assets/zip.mjs',
    '../assets/rmd.mjs',
    '../sw.js',
  ]) {
    assert.ok(
      !/\b(?:innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|srcdoc)\b|document\.write|(?<![:.\w])eval\s*\(|new\s+Function\b|javascript:/.test(
        read(path),
      ),
      path,
    );
  }
});

test('the allow-list is exactly the JavaScript text carried by the pinned engine', () => {
  // Every WebAssembly module of the bundle: the engine, its two numerical libraries and the
  // libraries packed in the file-system images. Their integrity is pinned by SHA256SUMS.
  const root = new URL('../site/vendor/webr/', import.meta.url);
  const modules = [];
  for (const name of ['R.wasm', 'libRblas.so', 'libRlapack.so'])
    modules.push([name, readFileSync(new URL(name, root))]);
  for (const name of readdirSync(root, { recursive: true })) {
    if (!name.endsWith('.js.metadata')) continue;
    const files = JSON.parse(readFileSync(new URL(name, root), 'utf8')).files.filter(file =>
      file.filename.endsWith('.so'),
    );
    if (!files.length) continue;
    const image = gunzipSync(readFileSync(new URL(name.replace(/\.js\.metadata$/, '.data.gz'), root)));
    for (const file of files) modules.push([name + file.filename, image.subarray(file.start, file.end)]);
  }
  assert.equal(modules.length, 5);
  for (const [name, bytes] of modules) assert.equal(bytes.subarray(0, 4).toString('latin1'), '\0asm', name);
  const script =
    /Module\.|globalThis|=> ?\{|importScripts|XMLHttpRequest|fetch\(|new Worker|indexedDB|eval\(/;
  const strings = new Set();
  for (const [, bytes] of modules)
    for (const match of bytes.toString('latin1').matchAll(/[\t\n\x20-\x7e]{12,}/g)) strings.add(match[0]);
  const carried = [...strings].filter(text => script.test(text));
  const body = snippet => /^\((?:\$\d+(?:,\$\d+)*)?\) => \{ ([\s\S]*) \};$/.exec(snippet)[1];
  const listed = new Set([...TRUSTED, ...RESERVED].map(body));
  assert.equal(listed.size, 62);
  const forms = new Set([
    'globalThis.Module.webr.evalJs(%p, %d)',
    HEAD + '%s' + READ_MID + '%s' + READ_TAIL,
    HEAD + '%s' + SAVE_MID + '%s' + SAVE_DEST + '%s' + SAVE_TAIL,
  ]);
  const unknown = carried.filter(
    text => !listed.has(text) && !forms.has(text) && !text.startsWith('#  File src/library/'),
  );
  assert.deepEqual(unknown, [], 'JavaScript text of the engine that the confinement does not know');
  for (const text of [...listed, ...forms])
    assert.ok(strings.has(text), 'not in the engine: ' + text.slice(0, 80));
  assert.ok(carried.length >= 60);
  // The arguments webR prints into the eval_js call are the ones the gate recognises.
  assert.ok(
    source.includes('const EVAL_JS = /^globalThis\\.Module\\.webr\\.evalJs\\(0x[0-9a-f]+, [01]\\)$/;'),
  );
});

test('a program that draws without rest sends the page a few pictures, and the last one is never lost', () => {
  const lab = engine();
  const { self, calls, message } = lab;
  const sent = () =>
    calls.reports
      .splice(0)
      .map(report =>
        report.type === 'canvas'
          ? report.data.event === 'canvasImage'
            ? `${report.data.image.join('')}`
            : 'pagina'
          : report.type,
      );
  const picture = self.eval(TRUSTED.find(code => code.includes("event: 'canvasImage'")));
  const page = self.eval(TRUSTED.find(code => code.includes("event: 'canvasNewPage'")));
  const remove = self.eval(TRUSTED.find(code => code.includes('delete Module.webr.canvas[')));
  // Each picture carries what was drawn since the one before.
  let drawn = [];
  const sheet = { offscreen: { transferToImageBitmap: () => drawn.splice(0) } };
  self.Module.webr = {
    canvas: { 1: sheet },
    channel: { write: (data, transfer) => self.postMessage(data, transfer) },
  };
  const draw = what => {
    drawn.push(what);
    picture(1);
  };
  page(1);
  for (let i = 0; i < 3000; i++) draw('.');
  const burst = sent();
  assert.equal(burst[0], 'pagina');
  assert.equal(burst.length, 25);
  assert.equal(drawn.length, 3000 - 24);
  // Text does not hurry the pictures; time does.
  self.postMessage({ type: 'stdout', data: 'ciao' });
  assert.deepEqual(sent(), ['stdout']);
  calls.time = 100;
  draw('x');
  assert.deepEqual(sent(), ['.'.repeat(3000 - 24) + 'x']);
  // The end of a run, a new sheet, a sheet that closes and the answer to a request come after what is waiting.
  draw('a');
  self.postMessage({ type: 'stdout', data: '\u0001abc123:e"avviso"' });
  assert.deepEqual(sent(), ['stdout']);
  self.postMessage({ type: 'stdout', data: '\u0001abc123:f{"status":"ok"}' });
  assert.deepEqual(sent(), ['a', 'stdout']);
  draw('b');
  page(1);
  assert.deepEqual(sent(), ['b', 'pagina']);
  draw('c');
  self.postMessage({ type: 'response' });
  assert.deepEqual(sent(), ['c', 'response']);
  draw('d');
  remove(1);
  assert.deepEqual(sent(), ['d']);
  assert.equal(self.Module.webr.canvas[1], undefined);
  // Sheets without end: after some of them nothing leaves, until the page asks for something else.
  self.Module.webr.canvas[1] = sheet;
  message({ type: 'request' });
  for (let i = 0; i < 500; i++) {
    page(1);
    draw('.');
  }
  self.postMessage({ type: 'response' });
  assert.equal(sent().filter(what => what === 'pagina').length, 48);
  message({ type: 'request' });
  drawn = [];
  page(1);
  draw('e');
  self.postMessage({ type: 'response' });
  assert.deepEqual(sent(), ['pagina', 'e', 'response']);
  // A sheet that R keeps for itself sends nothing.
  self.Module.webr.canvas[1] = { capture: true };
  page(1);
  picture(1);
  self.postMessage({ type: 'response' });
  assert.deepEqual(sent(), ['response']);
});
