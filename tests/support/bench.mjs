// The bench of R inside Node: the real page in jsdom, the real modules, and doubles for what Node does not have.
// Each copy has its own page and its own modules, so that a test does not find the state of another one.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { JSDOM } from 'jsdom';
import { SITE } from './files.mjs';

const BENCH = new URL('assets/bench/', SITE).href;
// The functions that a test can replace, by module. All the others are those of the site.
const REPLACED = {
  'execution.mjs': ['execute'],
  'packages.mjs': ['install'],
  'storage.mjs': ['getLocal', 'setLocal', 'setBatch'],
};
const doubles = (globalThis.benchDoubles = new Map());

// …/run.mjs?copy=3 is the module of the third copy. Where some functions are replaced, that name leads to a module that
// passes on the rest of the real one, which is …/run.mjs?copy=3&real.
registerHooks({
  resolve(specifier, context, next) {
    const found = next(specifier, context);
    const copy = /[?&]copy=(\d+)/.exec(context.parentURL ?? '')?.[1];
    if (!copy || !found.url.startsWith(BENCH) || found.url.includes('?')) return found;
    return { ...found, url: found.url + '?copy=' + copy };
  },
  load(url, context, next) {
    const [, name, copy] = /([\w-]+\.mjs)\?copy=(\d+)$/.exec(url) ?? [];
    if (!url.startsWith(BENCH) || !REPLACED[name]) return next(url, context);
    const lines = REPLACED[name].map(
      item => `export const ${item} = (...given) => globalThis.benchDoubles.get(${copy}).${item}(...given);`,
    );
    return {
      format: 'module',
      shortCircuit: true,
      source: [`export * from './${name}?copy=${copy}&real';`, ...lines].join('\n'),
    };
  },
});

/** Puts the page of the bench in the place of the globals of the browser. */
function openPage() {
  const { window } = new JSDOM(readFileSync(new URL('r.html', SITE), 'utf8'), {
    url: 'https://lab.example/Ars_Programmandi/r.html',
    pretendToBeVisual: true,
  });
  const names = ['window', 'document', 'location', 'localStorage', 'sessionStorage', 'DOMParser', 'Element'];
  names.push('HTMLElement', 'MutationObserver', 'getComputedStyle', 'requestAnimationFrame');
  for (const name of names)
    Object.defineProperty(globalThis, name, { value: window[name], configurable: true, writable: true });
  window.matchMedia = globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
  globalThis.addEventListener = window.addEventListener.bind(window);
  globalThis.CSS = { escape: text => text };
  return window;
}

let copies = 0;
/**
 * A new copy of the bench. replaced: functions in place of the doubles below. connected: the modules whose commands the
 * test uses, besides which every exported function can be called through module('name').
 */
export async function openBench({ connected = [], ...replaced } = {}) {
  const copy = ++copies;
  const window = openPage();
  const saved = new Map();
  const own = {
    getLocal: async key => saved.get(key),
    setLocal: async (key, value) => void saved.set(key, structuredClone(value)),
    setBatch: async (entries, remove = []) => {
      for (const [key, value] of entries) saved.set(key, structuredClone(value));
      for (const key of remove) saved.delete(key);
    },
    execute: async (code, { onResult }) => onResult(code, true),
    install: async () => {},
    ...replaced,
  };
  doubles.set(copy, own);
  const module = name => import(`${BENCH}${name}.mjs?copy=${copy}`);
  const { bench } = await module('state');
  for (const name of connected) (await module(name)).connect();
  return { bench, doubles: own, module, saved, window, $: id => window.document.getElementById(id) };
}
