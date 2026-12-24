import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// assets/common/recover.js in a bare context that imitates the page: the decisions, not the browser.
// tests/browser/offline.py checks the same behaviour in Chromium with a real service worker.
const source = readFileSync(new URL('../../site/assets/common/recover.js', import.meta.url), 'utf8');
class HTMLScriptElement {
  constructor(integrity) {
    this.integrity = integrity;
  }
}
class HTMLLinkElement {
  constructor(integrity) {
    this.integrity = integrity;
  }
}
class HTMLImageElement {
  constructor() {
    this.integrity = '';
  }
}

function page({ controlled = true, storage = true, previous = null, now = 1_000_000, lang = 'it' } = {}) {
  const calls = { reloads: 0, unregistered: [], status: null };
  const stored = new Map(previous === null ? [] : [['lab-r-recovery', String(previous)]]);
  let listener = null;
  const context = vm.createContext({
    HTMLScriptElement,
    HTMLLinkElement,
    Date: { now: () => now },
    addEventListener: (type, handler, capture) => {
      assert.equal(type, 'error');
      assert.equal(capture, true);
      listener = handler;
    },
    sessionStorage: storage
      ? { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) }
      : {
          getItem() {
            throw new Error('denied');
          },
          setItem() {
            throw new Error('denied');
          },
        },
    navigator: {
      serviceWorker: {
        controller: controlled ? {} : null,
        getRegistration: () =>
          Promise.resolve({
            unregister: () => {
              calls.unregistered.push('lab');
              return Promise.resolve(true);
            },
          }),
        getRegistrations: () => {
          throw new Error('the workers of other sites of the origin must not be touched');
        },
      },
    },
    location: {
      reload: () => {
        calls.reloads += 1;
      },
    },
    document: {
      readyState: 'complete',
      documentElement: { lang },
      getElementById: id =>
        id === 'status'
          ? {
              set textContent(text) {
                calls.status = text;
              },
            }
          : null,
    },
  });
  vm.runInContext(source, context);
  const fire = async target => {
    listener({ target });
    await new Promise(resolve => setTimeout(resolve, 0));
  };
  return { calls, stored, fire };
}

test('a protected resource refused under a service worker: the page drops its worker and reloads once', async () => {
  const lab = page();
  await lab.fire(new HTMLScriptElement('sha384-x'));
  await lab.fire(new HTMLLinkElement('sha384-y'));
  assert.deepEqual(lab.calls.unregistered, ['lab']);
  assert.equal(lab.calls.reloads, 1);
  assert.equal(lab.stored.get('lab-r-recovery'), '1000000');
  assert.equal(lab.calls.status, 'Aggiornamento del laboratorio in corso…');
});

test('other failures are left alone', async () => {
  for (const [options, target] of [
    [{}, new HTMLImageElement()],
    [{}, new HTMLScriptElement('')],
    [{}, { integrity: 'sha384-x' }],
    [{ controlled: false }, new HTMLScriptElement('sha384-x')],
  ]) {
    const lab = page(options);
    await lab.fire(target);
    assert.deepEqual([lab.calls.unregistered, lab.calls.reloads, lab.calls.status], [[], 0, null]);
  }
});

test('no loop: a second failure within a minute, or no session storage, only explains what to do', async () => {
  for (const options of [{ previous: 1_000_000 - 59_000 }, { storage: false }]) {
    const lab = page(options);
    await lab.fire(new HTMLScriptElement('sha384-x'));
    assert.deepEqual([lab.calls.unregistered, lab.calls.reloads], [[], 0]);
    assert.match(lab.calls.status, /Chiudi tutte le schede del laboratorio e riaprilo\.$/);
  }
  const later = page({ previous: 1_000_000 - 61_000 });
  await later.fire(new HTMLScriptElement('sha384-x'));
  assert.equal(later.calls.reloads, 1);
});

test('the page loads the script first and the offline shell keeps it', () => {
  const html = readFileSync(new URL('../../site/r.html', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../../site/sw.js', import.meta.url), 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  // Before the style sheets and the module: it must be listening when their integrity check fails.
  assert.match(
    /<(?:script|link rel="stylesheet")\b[^>]*>/.exec(head)[0],
    /^<script src="assets\/common\/recover\.js"/,
  );
  assert.match(
    head,
    /<script src="assets\/common\/recover\.js" integrity="sha384-[A-Za-z0-9+/=]+"><\/script>\s*<script src="assets\/common\/guard\.js" integrity="sha384-[A-Za-z0-9+/=]+"><\/script>\s*<link rel="stylesheet" href="assets\/common\/fonts\.css"/,
  );
  assert.ok(sw.includes("'assets/common/recover.js'"));
  assert.ok(
    !/\b(?:innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|srcdoc)\b|document\.write|(?<![:.\w])eval\s*\(|new\s+Function\b/.test(
      source,
    ),
  );
});
