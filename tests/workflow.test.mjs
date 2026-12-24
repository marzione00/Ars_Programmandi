import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LOCALE, it, both, word } from '../site/assets/i18n.mjs';
import vm from 'node:vm';
import { cleanIde, cleanRegistry, validTitle } from '../site/assets/advanced.mjs';
import { scriptName } from '../site/assets/core.mjs';
import { checkScript, checkedState, boundedText } from '../site/assets/security.mjs';
import {
  MAX_NOTEBOOK_IMAGES,
  MAX_CELL_IMAGES,
  MAX_IMAGE,
  missingPackage,
} from '../site/assets/workspace.mjs';
import { MAX_RMD_CELL, chunkInfo, cellHead, headInner, chunkHead, defaultYaml } from '../site/assets/rmd.mjs';

// Run the actual application functions with controllable storage/R promises.
// This complements the browser suites; it does not claim DOM or runtime coverage.
const source = readFileSync(new URL('../site/assets/app.mjs', import.meta.url), 'utf8');
function section(start, end) {
  const a = source.indexOf(start);
  const b = source.indexOf(end, a + start.length);
  assert.ok(a >= 0 && b > a, `Missing source section: ${start}`);
  return source.slice(a, b);
}
function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
function harness({ write, commit, execute } = {}) {
  const nodes = new Set();
  const byId = new Map();
  const db = new Map();
  const logs = [];
  class Element {
    constructor(tag = 'div') {
      this.tag = tag;
      this.children = [];
      this.dataset = {};
      this.attributes = {};
      this.listeners = {};
      this.disabled = false;
      this.textContent = '';
      nodes.add(this);
    }
    append(...items) {
      this.children.push(...items);
    }
    replaceChildren(...items) {
      this.children = [...items];
    }
    setAttribute(key, value) {
      this.attributes[key] = String(value);
    }
    addEventListener(event, fn) {
      this.listeners[event] = fn;
    }
    click() {
      if (!this.disabled) {
        return (this.onclick ?? this.listeners.click)?.();
      }
    }
    querySelector(selector) {
      for (const child of this.children) {
        if (typeof child !== 'object') continue;
        if (selector === '.' + child.className) return child;
        const found = child.querySelector?.(selector);
        if (found) return found;
      }
      return null;
    }
  }
  const $ = id => {
    if (!byId.has(id)) byId.set(id, new Element());
    return byId.get(id);
  };
  const terminal = new Element();
  terminal.inert = false;
  const ctx = vm.createContext({
    LOCALE,
    it,
    both,
    word,
    console,
    Map,
    Promise,
    Error,
    cleanIde,
    cleanRegistry,
    validTitle,
    scriptName,
    checkScript,
    checkedState,
    boundedText,
    MAX_NOTEBOOK_IMAGES,
    MAX_CELL_IMAGES,
    MAX_IMAGE,
    WeakMap,
    omittedFigures: new WeakMap(),
    MAX_RMD_CELL,
    chunkInfo,
    cellHead,
    headInner,
    chunkHead,
    defaultYaml,
    missingPackage,
    installed: [],
    exclusive: async (label, fn) => {
      try {
        await fn();
      } catch (error) {
        logs.push(['install', error.message]);
      }
    },
    install: async () => {},
    $,
    editor: { value: 'x <- 1' },
    name: { value: 'analisi.R' },
    document: {
      createElement: tag => new Element(tag),
      querySelector: () => terminal,
      querySelectorAll: selector => {
        const key = {
          '[data-ready]': 'ready',
          '[data-file]': 'file',
          '[data-notebook-edit]': 'notebookEdit',
        }[selector];
        return key ? [...nodes].filter(node => Object.hasOwn(node.dataset, key)) : [];
      },
    },
    log: (...args) => logs.push(args),
    errText: e => e.message ?? String(e),
    clearTimeout() {},
    startWatch() {},
    stopWatch() {},
    writeEmergency() {},
    writeTabCopy() {},
    dropTabCopy() {},
    restoreTabCopy() {},
    renderProjectSelect() {},
    invalidateRepro() {},
    renderMarkup() {},
    renderDocumentTitle() {},
    checkNotebookData() {},
    scheduleSave() {
      ctx.scheduled = (ctx.scheduled ?? 0) + 1;
    },
    prompt: () => 'Renamed project',
    confirm: () => true,
    setLocal: async (key, value) => {
      if (write) await write(key, value);
      db.set(key, structuredClone(value));
    },
    setBatch: async (entries, remove = []) => {
      if (commit) await commit(entries, remove);
      for (const [key, value] of entries) db.set(key, structuredClone(value));
      for (const key of remove) db.delete(key);
    },
    execute: async (code, options) => {
      ctx.busy = true;
      ctx.ui();
      try {
        if (execute) await execute(code, options, ctx);
        else options.onResult(code, true);
      } finally {
        ctx.busy = false;
        ctx.ui();
      }
    },
    purging: false,
    initialized: true,
    sessionOnly: false,
    notebookActive: true,
    ready: true,
    busy: false,
    starting: false,
    projectChanging: false,
    notebookRunning: false,
    pendingSaves: 0,
    filesReady: true,
    activeProject: 'initial',
    activeScript: 'analisi.R',
    autosaveTimer: undefined,
    savedElsewhere: false,
    unsavedFiles: [],
    keepFocus: () => () => {},
    saveFailures: new Map(),
    saveAttempts: new Map(),
    saveQueue: Promise.resolve(),
    localFiles: new Map(),
    restoredPackages: [],
    registry: cleanRegistry(),
    ide: cleanIde({
      tabs: [{ name: 'analisi.R', code: 'x <- 1' }],
      cells: [
        { type: 'r', source: 'A' },
        { type: 'r', source: 'B' },
      ],
    }),
  });
  vm.runInContext(
    [
      section('function status(s,error=false)', 'function log('),
      section('function notebookStructureLocked()', 'function showTab('),
      section('function button(label,fn,requiresR=true)', 'function empty('),
      section('function snapshotState()', 'function scheduleSave()'),
      section('function persistFiles()', 'function setEditor('),
      section('async function fileOperation(', 'function fileButton('),
      section('function rememberTab()', 'function renderScriptTabs()'),
      section(
        'async function projectMetadataOperation(',
        "window.addEventListener('storage',e=>{if(e.key==='lab-r-project-change'",
      ),
      section('function notebookProgress(', "$('save-notebook').onclick="),
    ].join('\n'),
    ctx,
  );
  return { ctx, $, db, logs, terminal };
}

test('rename waits for earlier saves and preserves edits made before commit', async () => {
  const { ctx, $, db, terminal } = harness();
  const pending = deferred();
  ctx.saveQueue = pending.promise;
  const renamed = $('project-rename').onclick();
  assert.equal(terminal.inert, true);
  assert.equal(ctx.projectChanging, true);
  ctx.ide.cells[0].source = 'LATEST_NOTEBOOK';
  pending.resolve();
  await renamed;
  assert.equal(ctx.ide.title, 'Renamed project');
  assert.equal(ctx.ide.cells[0].source, 'LATEST_NOTEBOOK');
  assert.equal(db.get('ide').cells[0].source, 'LATEST_NOTEBOOK');
  assert.equal(terminal.inert, false);
  assert.equal(ctx.projectChanging, false);
  await ctx.saveIde();
  assert.equal(db.get('ide').cells[0].source, 'LATEST_NOTEBOOK');
});

test('rename never restores a stale IDE snapshot after an asynchronous commit', async () => {
  const started = deferred();
  const pending = deferred();
  const { ctx, $, db } = harness({
    commit: async () => {
      started.resolve();
      await pending.promise;
    },
  });
  const renamed = $('project-rename').onclick();
  await started.promise;
  // Input is inert in the UI; also preserve changes from any pending callback.
  ctx.ide.cells[0].source = 'EDIT_DURING_COMMIT';
  pending.resolve();
  await renamed;
  assert.equal(ctx.ide.cells[0].source, 'EDIT_DURING_COMMIT');
  await ctx.saveIde();
  assert.equal(db.get('ide').cells[0].source, 'EDIT_DURING_COMMIT');
});

test('failed metadata transaction keeps the old project and releases the UI lock', async () => {
  let fail = true;
  const { ctx, $, terminal } = harness({
    commit: async () => {
      if (fail) throw Error('QuotaExceededError');
    },
  });
  const title = ctx.ide.title;
  await $('project-rename').onclick();
  assert.equal(ctx.ide.title, title);
  assert.equal(ctx.busy, false);
  assert.equal(ctx.projectChanging, false);
  assert.equal(terminal.inert, false);
  assert.match($('status').textContent, /QuotaExceededError/);
  fail = false;
  await $('project-rename').onclick();
  assert.equal(ctx.ide.title, 'Renamed project');
});

test('concurrent rename/delete requests cannot overlap a project transaction', async () => {
  let commits = 0;
  const started = deferred();
  const pending = deferred();
  const { ctx, $ } = harness({
    commit: async () => {
      commits++;
      started.resolve();
      await pending.promise;
    },
  });
  const renamed = $('project-rename').onclick();
  await started.promise;
  await $('project-rename').onclick();
  await $('project-delete').onclick();
  assert.equal(commits, 1);
  pending.resolve();
  await renamed;
  assert.equal(ctx.busy, false);
});

test('file persistence failure survives unrelated successful script and IDE saves', async () => {
  let fail = true;
  const { ctx, $ } = harness({
    write: async key => {
      if (key === 'files' && fail) throw Error('QuotaExceededError');
    },
  });
  assert.equal(await ctx.persistFiles(), false);
  assert.equal(await ctx.persistState(), true);
  assert.equal(await ctx.saveIde(), true);
  assert.match($('autosave').textContent, /Modifiche non salvate \(file\)/);
  ctx.status('Sessione R pronta.');
  assert.equal($('status').dataset.error, 'true');
  assert.match($('status').textContent, /non salvate/);
  fail = false;
  assert.equal(await ctx.persistFiles(), true);
  assert.equal(ctx.saveFailures.size, 0);
  assert.equal($('autosave').dataset.error, 'false');
  ctx.status('Sessione R pronta.');
  assert.equal($('status').dataset.error, 'false');
});

test('file operations show failure in the primary status when durable saving fails', async () => {
  const { ctx, $ } = harness({
    write: async () => {
      throw Error('Transaction aborted');
    },
  });
  await ctx.fileOperation('Importazione…', () => ctx.persistFiles());
  assert.equal(ctx.busy, false);
  assert.equal($('status').dataset.error, 'true');
  assert.match($('status').textContent, /non salvate/);
});

test('queued saves keep their order and suspension prevents pending writes', async () => {
  const first = deferred();
  const started = deferred();
  const writes = [];
  const { ctx } = harness({
    write: async key => {
      writes.push(key);
      if (key === 'state') {
        started.resolve();
        await first.promise;
      }
    },
  });
  const a = ctx.persistState();
  const b = ctx.persistFiles();
  await started.promise;
  assert.deepEqual(writes, ['state']);
  ctx.sessionOnly = true;
  first.resolve();
  assert.equal(await a, true);
  assert.equal(await b, false);
  assert.deepEqual(writes, ['state']);
  assert.equal(ctx.pendingSaves, 0);
});

test('purge during a pending failed save does not restore warnings or change frozen UI', async () => {
  const pending = deferred();
  const started = deferred();
  const { ctx, $ } = harness({
    write: async () => {
      started.resolve();
      await pending.promise;
    },
  });
  const save = ctx.persistFiles();
  await started.promise;
  ctx.purging = true;
  $('autosave').textContent = 'SESSIONE CHIUSA';
  pending.reject(Error('Database deleted'));
  await save;
  assert.equal(ctx.saveFailures.size, 0);
  assert.equal($('autosave').textContent, 'SESSIONE CHIUSA');
});

test('notebook locks reorder/delete/add until all cells finish and executes A,B once', async () => {
  const started = deferred();
  const pending = deferred();
  const calls = [];
  const { ctx, $ } = harness({
    execute: async (code, { onResult }) => {
      calls.push(code);
      if (calls.length === 1) {
        started.resolve();
        await pending.promise;
      }
      onResult(code, true);
    },
  });
  ctx.renderNotebook();
  const running = ctx.runNotebook();
  await started.promise;
  const first = $('notebook-cells').children[0];
  const tools = first.children[0].children;
  const down = tools.find(node => node.textContent === '↓');
  const remove = tools.find(node => node.textContent === 'Elimina');
  assert.equal(down.disabled, true);
  assert.equal(remove.disabled, true);
  assert.equal($('add-r-cell').disabled, true);
  down.click();
  remove.click();
  // Guards also reject stale/programmatic event callbacks.
  down.listeners.click();
  remove.listeners.click();
  ctx.addCell('r');
  assert.equal(ctx.ide.cells.length, 2);
  assert.equal(ctx.ide.cells[0].source, 'A');
  assert.equal(await ctx.runCell(1), false);
  await ctx.runNotebook();
  pending.resolve();
  await running;
  assert.deepEqual(calls, ['A', 'B']);
  assert.equal(ctx.notebookRunning, false);
  assert.equal($('add-r-cell').disabled, false);
  assert.equal(ctx.ide.cells[0].output, 'A');
  assert.equal(ctx.ide.cells[1].output, 'B');
});

test('notebook stops on R error and always releases the sequence lock', async () => {
  const calls = [];
  const { ctx, $ } = harness({
    execute: async (code, { onResult }) => {
      calls.push(code);
      onResult('R error', false);
    },
  });
  await ctx.runNotebook();
  assert.deepEqual(calls, ['A']);
  assert.equal(ctx.notebookRunning, false);
  assert.equal($('add-r-cell').disabled, false);
});

test('editing code while a cell runs does not attach stale output to new source', async () => {
  const started = deferred();
  const pending = deferred();
  const { ctx } = harness({
    execute: async (code, { onResult }) => {
      started.resolve();
      await pending.promise;
      onResult('OLD_OUTPUT', true);
    },
  });
  const run = ctx.runCell(0);
  await started.promise;
  ctx.ide.cells[0].source = 'CHANGED';
  pending.resolve();
  await run;
  assert.equal(ctx.ide.cells[0].output, '');
});

test('an older successful save cannot clear a newer validation failure', async () => {
  const pending = deferred();
  const started = deferred();
  let delay = true;
  const { ctx, $ } = harness({
    write: async () => {
      if (delay) {
        started.resolve();
        await pending.promise;
      }
    },
  });
  const old = ctx.persistState();
  await started.promise;
  ctx.name.value = '../invalid';
  assert.equal(await ctx.persistState(), false);
  pending.resolve();
  await old;
  assert.equal(ctx.saveFailures.has('state'), true);
  assert.match($('autosave').textContent, /non salvate/);
  ctx.name.value = 'valid.R';
  delay = false;
  await ctx.persistState();
  assert.equal(ctx.saveFailures.has('state'), false);
});

test('notebook associates figures with the executed cell and invalidates dependent output', async () => {
  const png =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0v8AAAAASUVORK5CYII=';
  const { ctx } = harness({ execute: async (code, { onResult }) => onResult('result', true, [png]) });
  await ctx.runCell(0);
  assert.equal(ctx.ide.cells[0].images[0], png);
  assert.equal(ctx.ide.cells[0].stale, false);
  assert.equal(ctx.ide.cells[1].stale, true);
  await ctx.saveQueue;
});

test('editing a running cell never attaches figures generated for the former source', async () => {
  const pending = deferred();
  const started = deferred();
  const { ctx } = harness({
    execute: async (code, { onResult }) => {
      started.resolve();
      await pending.promise;
      onResult('old', true, ['data:image/png;base64,iVBORw0KGgoAAAA']);
    },
  });
  const run = ctx.runCell(0);
  await started.promise;
  ctx.ide.cells[0].source = 'changed';
  pending.resolve();
  await run;
  assert.equal(ctx.ide.cells[0].images.length, 0);
  assert.equal(ctx.ide.cells[0].output, '');
});

test('a full run skips chunks marked eval=FALSE; the chunk button still runs them', async () => {
  const calls = [];
  const { ctx } = harness({
    execute: async (code, { onResult }) => {
      calls.push(code);
      onResult(code, true);
    },
  });
  ctx.ide = cleanIde({
    cells: [
      { type: 'text', yaml: true, source: '---\ntitle: x\n---' },
      { type: 'r', source: 'A' },
      { type: 'r', source: 'B', head: '```{r, eval=FALSE}' },
      { type: 'r', source: '#| eval: false\nC' },
      { type: 'text', source: 'testo' },
      { type: 'r', source: 'D' },
    ],
  });
  await ctx.runNotebook();
  assert.deepEqual(calls, ['A', 'D']);
  assert.equal(await ctx.runCell(2), true);
  assert.deepEqual(calls, ['A', 'D', 'B']);
  assert.equal(await ctx.runCell(0), false);
  assert.equal(await ctx.runCell(4), false);
});

test('running the chunks above stops before the chosen chunk', async () => {
  const calls = [];
  const { ctx, $ } = harness({
    execute: async (code, { onResult }) => {
      calls.push(code);
      onResult(code, true);
    },
  });
  ctx.ide = cleanIde({
    cells: [
      { type: 'r', source: 'A' },
      { type: 'text', source: 't' },
      { type: 'r', source: 'B' },
      { type: 'r', source: 'C' },
    ],
  });
  ctx.renderNotebook();
  const third = $('notebook-cells').children[3].children[0].children.find(
    node => node.textContent === '⤒ Precedenti',
  );
  await third.listeners.click();
  assert.deepEqual(calls, ['A', 'B']);
  assert.equal(ctx.ide.cells[3].output, '');
  assert.equal(ctx.notebookRunning, false);
  // The toolbar handler ignores the click event and runs everything.
  await $('run-notebook').onclick({ type: 'click' });
  assert.deepEqual(calls, ['A', 'B', 'A', 'B', 'C']);
});

test('YAML header stays first; new cells land below it and chunk headers are validated', async () => {
  const { ctx, $ } = harness();
  ctx.ide = cleanIde({ title: 'Rocce', cells: [{ type: 'r', source: 'A' }] });
  $('add-yaml-cell').onclick();
  assert.equal(ctx.ide.cells[0].yaml, true);
  assert.match(ctx.ide.cells[0].source, /^---\ntitle: "Rocce"\noutput: html_notebook\n---$/);
  $('add-yaml-cell').onclick();
  assert.equal(ctx.ide.cells.filter(cell => cell.yaml).length, 1);
  ctx.addCell('r', 0);
  assert.equal(ctx.ide.cells[0].yaml, true);
  assert.equal(ctx.ide.cells[1].source, '# Scrivi codice R\n');
  ctx.renderNotebook();
  const [header, first] = $('notebook-cells').children;
  assert.equal(
    header.children[0].children.some(node => node.textContent === '↑' || node.textContent === '↓'),
    false,
  );
  // Nothing moves above the header.
  first.children[0].children.find(node => node.textContent === '↑').listeners.click();
  assert.equal(ctx.ide.cells[0].yaml, true);
  const options = first.children[1].children[1];
  assert.equal(options.value, 'r');
  options.value = 'r dati, eval=FALSE';
  options.onchange();
  assert.equal(ctx.ide.cells[1].head, '```{r dati, eval=FALSE}');
  const again = $('notebook-cells').children[1];
  assert.match(again.children[0].children[0].textContent, /Codice R · dati$/);
  const field = again.children[1].children[1];
  field.value = 'python';
  field.onchange();
  assert.equal(field.value, 'r dati, eval=FALSE');
  assert.equal(ctx.ide.cells[1].head, '```{r dati, eval=FALSE}');
  assert.equal($('status').dataset.error, 'true');
});

test('editing prose leaves results current; editing code marks them stale', async () => {
  const { ctx, $ } = harness();
  ctx.ide = cleanIde({
    cells: [
      { type: 'text', source: 't' },
      { type: 'r', source: 'A', output: '1' },
      { type: 'r', source: 'B', output: '2' },
    ],
  });
  ctx.renderNotebook();
  const [prose, first] = $('notebook-cells').children;
  const area = cell => cell.children.find(node => node.tag === 'textarea');
  area(prose).value = 'testo nuovo';
  area(prose).oninput();
  assert.equal(ctx.ide.cells[0].source, 'testo nuovo');
  assert.deepEqual(
    ctx.ide.cells.map(cell => cell.stale),
    [false, false, false],
  );
  area(first).value = 'A2';
  area(first).oninput();
  assert.deepEqual(
    ctx.ide.cells.map(cell => cell.stale),
    [false, true, true],
  );
});

test('a chunk that needs a missing package offers the download once and runs again', async () => {
  const calls = [];
  const asked = [];
  const wanted = [];
  let available = false;
  const { ctx } = harness({
    execute: async (code, { onResult }) => {
      calls.push(code);
      if (available) onResult('fatto', true);
      else onResult('Error in loadNamespace(x) : there is no package called ‘knitr’', false);
    },
  });
  ctx.confirm = message => {
    asked.push(message);
    return true;
  };
  ctx.install = async names => {
    wanted.push(...names);
    available = true;
    ctx.installed.push({ name: 'knitr' });
  };
  ctx.ide = cleanIde({
    cells: [
      { type: 'r', source: 'knitr::opts_chunk$set(echo = TRUE)' },
      { type: 'r', source: 'B' },
    ],
  });
  await ctx.runNotebook();
  assert.deepEqual(wanted, ['knitr']);
  assert.equal(asked.length, 1);
  assert.match(asked[0], /knitr/);
  assert.deepEqual(calls, ['knitr::opts_chunk$set(echo = TRUE)', 'knitr::opts_chunk$set(echo = TRUE)', 'B']);
  assert.equal(ctx.ide.cells[0].output, 'fatto');
  assert.equal(ctx.notebookRunning, false);
});

test('a refused or failed package download leaves the R error in the cell and stops the run', async () => {
  const calls = [];
  let answer = false;
  let installs = 0;
  const { ctx, logs } = harness({
    execute: async (code, { onResult }) => {
      calls.push(code);
      onResult("Errore: non c'è alcun pacchetto chiamato 'sf'", false);
    },
  });
  ctx.confirm = () => answer;
  ctx.install = async () => {
    installs++;
    throw Error('Non installati o non disponibili per WebR: sf');
  };
  ctx.ide = cleanIde({
    cells: [
      { type: 'r', source: 'library(sf)' },
      { type: 'r', source: 'B' },
    ],
  });
  await ctx.runNotebook();
  assert.equal(installs, 0);
  assert.deepEqual(calls, ['library(sf)']);
  assert.match(ctx.ide.cells[0].output, /sf/);
  answer = true;
  assert.equal(await ctx.runCell(0), false);
  // One offer per run: the chunk is not executed again when the package is still missing.
  assert.equal(installs, 1);
  assert.deepEqual(calls, ['library(sf)', 'library(sf)']);
  assert.ok(logs.some(entry => entry[0] === 'install'));
  assert.equal(missingPackage('there is no package called "a;b"'), '');
  assert.equal(missingPackage('object not found'), '');
});

test('a chunk that ran without printing is told apart from one never run', async () => {
  const { ctx, $ } = harness({ execute: async (code, { onResult }) => onResult('', true) });
  ctx.ide = cleanIde({
    cells: [
      { type: 'r', source: 'x <- 1' },
      { type: 'r', source: 'y <- 2' },
    ],
  });
  await ctx.runCell(0);
  assert.equal(ctx.ide.cells[0].ran, true);
  assert.equal('ran' in ctx.ide.cells[1], false);
  const output = cell => cell.children.find(node => node.className === 'cell-output').textContent;
  const [first, second] = $('notebook-cells').children;
  assert.equal(output(first), 'Eseguita senza output testuale.');
  assert.equal(output(second), 'Non eseguita');
  assert.equal(cleanIde(JSON.parse(JSON.stringify(ctx.ide))).cells[0].ran, true);
});
