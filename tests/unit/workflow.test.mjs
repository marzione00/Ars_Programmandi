// The work of the bench: saving, projects, the cells of a notebook. The modules are those of the site, on its page; the
// storage and the engine of R are doubles, which a test can delay or make fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanIde } from '../../site/assets/bench/record.mjs';
import { missingPackage } from '../../site/assets/common/webr.mjs';
import { openBench } from '../support/bench.mjs';

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
/** The bench with a script and two chunks, R ready. The options replace the doubles of support/bench.mjs. */
async function harness({ write, commit, execute, ...others } = {}) {
  const opened = await openBench({
    connected: ['saving', 'projects', 'notebook', 'notebook-run'],
    ...others,
  });
  const { bench, doubles, module, saved, window, $ } = opened;
  const { setLocal, setBatch } = doubles;
  doubles.setLocal = async (key, value) => {
    await write?.(key, value);
    return setLocal(key, value);
  };
  doubles.setBatch = async (entries, remove) => {
    await commit?.(entries, remove);
    return setBatch(entries, remove);
  };
  const { ui, ...controls } = await module('controls');
  if (execute)
    doubles.execute = async (code, options) => {
      bench.busy = true;
      ui();
      try {
        await execute(code, options);
      } finally {
        bench.busy = false;
        ui();
      }
    };
  Object.assign(bench, { ready: true, filesReady: true, initialized: true });
  bench.ide = cleanIde({
    tabs: [{ name: 'analisi.R', code: 'x <- 1' }],
    cells: [
      { type: 'r', source: 'A' },
      { type: 'r', source: 'B' },
    ],
  });
  $('script-name').value = 'analisi.R';
  $('editor').value = 'x <- 1';
  globalThis.confirm = () => true;
  globalThis.prompt = () => 'Renamed project';
  (await module('documents')).showNotebook?.();
  return {
    ...opened,
    db: saved,
    window,
    controls,
    saving: await module('saving'),
    scripts: await module('scripts'),
    messages: await module('messages'),
    notebook: await module('notebook'),
    runner: await module('notebook-run'),
    terminal: window.document.querySelector('.r-terminal'),
  };
}
const cells = $ => [...$('notebook-cells').children];
const named = (cell, label) => [...cell.querySelectorAll('button')].find(node => node.textContent === label);

test('rename waits for earlier saves and preserves edits made before commit', async () => {
  const pending = deferred();
  const { bench, saving, scripts, db, terminal, $ } = await harness({
    write: key => (key === 'files' ? pending.promise : null),
  });
  saving.persistFiles();
  const renamed = $('project-rename').onclick();
  assert.equal(terminal.inert, true);
  assert.equal(bench.projectChanging, true);
  bench.ide.cells[0].source = 'LATEST_NOTEBOOK';
  pending.resolve();
  await renamed;
  assert.equal(bench.ide.title, 'Renamed project');
  assert.equal(bench.ide.cells[0].source, 'LATEST_NOTEBOOK');
  assert.equal(db.get('ide').cells[0].source, 'LATEST_NOTEBOOK');
  assert.equal(terminal.inert, false);
  assert.equal(bench.projectChanging, false);
  await scripts.saveIde();
  assert.equal(db.get('ide').cells[0].source, 'LATEST_NOTEBOOK');
});

test('rename never restores a stale IDE snapshot after an asynchronous commit', async () => {
  const started = deferred();
  const pending = deferred();
  const { bench, scripts, db, $ } = await harness({
    commit: async () => {
      started.resolve();
      await pending.promise;
    },
  });
  const renamed = $('project-rename').onclick();
  await started.promise;
  // Input is inert in the UI; also preserve changes from any pending callback.
  bench.ide.cells[0].source = 'EDIT_DURING_COMMIT';
  pending.resolve();
  await renamed;
  assert.equal(bench.ide.cells[0].source, 'EDIT_DURING_COMMIT');
  await scripts.saveIde();
  assert.equal(db.get('ide').cells[0].source, 'EDIT_DURING_COMMIT');
});

test('failed metadata transaction keeps the old project and releases the UI lock', async () => {
  let fail = true;
  const { bench, terminal, $ } = await harness({
    commit: async () => {
      if (fail) throw Error('QuotaExceededError');
    },
  });
  const title = bench.ide.title;
  await $('project-rename').onclick();
  assert.equal(bench.ide.title, title);
  assert.equal(bench.busy, false);
  assert.equal(bench.projectChanging, false);
  assert.equal(terminal.inert, false);
  assert.match($('status').textContent, /QuotaExceededError/);
  fail = false;
  await $('project-rename').onclick();
  assert.equal(bench.ide.title, 'Renamed project');
});

test('concurrent rename/delete requests cannot overlap a project transaction', async () => {
  let commits = 0;
  const started = deferred();
  const pending = deferred();
  const { bench, $ } = await harness({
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
  assert.equal(bench.busy, false);
});

test('file persistence failure survives unrelated successful script and IDE saves', async () => {
  let fail = true;
  const { saving, scripts, messages, $ } = await harness({
    write: async key => {
      if (key === 'files' && fail) throw Error('QuotaExceededError');
    },
  });
  assert.equal(await saving.persistFiles(), false);
  assert.equal(await saving.persistState(), true);
  assert.equal(await scripts.saveIde(), true);
  assert.match($('autosave').textContent, /Modifiche non salvate \(file\)/);
  messages.status('Sessione R pronta.');
  assert.equal($('status').dataset.error, 'true');
  assert.match($('status').textContent, /non salvate/);
  fail = false;
  assert.equal(await saving.persistFiles(), true);
  assert.equal(saving.saveFailures.size, 0);
  assert.equal($('autosave').dataset.error, 'false');
  messages.status('Sessione R pronta.');
  assert.equal($('status').dataset.error, 'false');
});

test('file operations show failure in the primary status when durable saving fails', async () => {
  const { bench, saving, controls, $ } = await harness({
    write: async () => {
      throw Error('Transaction aborted');
    },
  });
  await controls.fileOperation('Importazione…', () => saving.persistFiles());
  assert.equal(bench.busy, false);
  assert.equal($('status').dataset.error, 'true');
  assert.match($('status').textContent, /non salvate/);
});

test('queued saves keep their order and suspension prevents pending writes', async () => {
  const first = deferred();
  const started = deferred();
  const writes = [];
  const { bench, saving } = await harness({
    write: async key => {
      writes.push(key);
      if (key === 'state') {
        started.resolve();
        await first.promise;
      }
    },
  });
  const a = saving.persistState();
  const b = saving.persistFiles();
  await started.promise;
  assert.deepEqual(writes, ['state']);
  bench.sessionOnly = true;
  first.resolve();
  assert.equal(await a, true);
  assert.equal(await b, false);
  assert.deepEqual(writes, ['state']);
});

test('purge during a pending failed save does not restore warnings or change frozen UI', async () => {
  const pending = deferred();
  const started = deferred();
  const { bench, saving, $ } = await harness({
    write: async () => {
      started.resolve();
      await pending.promise;
    },
  });
  const save = saving.persistFiles();
  await started.promise;
  bench.purging = true;
  $('autosave').textContent = 'SESSIONE CHIUSA';
  pending.reject(Error('Database deleted'));
  await save;
  assert.equal(saving.saveFailures.size, 0);
  assert.equal($('autosave').textContent, 'SESSIONE CHIUSA');
});

test('notebook locks reorder/delete/add until all cells finish and executes A,B once', async () => {
  const started = deferred();
  const pending = deferred();
  const calls = [];
  const { bench, runner, notebook, $ } = await harness({
    execute: async (code, { onResult }) => {
      calls.push(code);
      if (calls.length === 1) {
        started.resolve();
        await pending.promise;
      }
      onResult(code, true);
    },
  });
  notebook.renderNotebook();
  const running = runner.runNotebook();
  await started.promise;
  const [first] = cells($);
  const down = named(first, '↓');
  const remove = named(first, 'Elimina');
  assert.equal(down.disabled, true);
  assert.equal(remove.disabled, true);
  assert.equal($('add-r-cell').disabled, true);
  down.click();
  remove.click();
  // A click that arrives late, on a button enabled in the meantime, is refused by the command itself.
  for (const late of [down, remove]) {
    late.disabled = false;
    late.click();
  }
  notebook.addCell('r');
  assert.equal(bench.ide.cells.length, 2);
  assert.equal(bench.ide.cells[0].source, 'A');
  assert.equal(await runner.runCell(1), false);
  await runner.runNotebook();
  pending.resolve();
  await running;
  assert.deepEqual(calls, ['A', 'B']);
  assert.equal(runner.notebookRunning, false);
  assert.equal($('add-r-cell').disabled, false);
  assert.equal(bench.ide.cells[0].output, 'A');
  assert.equal(bench.ide.cells[1].output, 'B');
});

test('notebook stops on R error and always releases the sequence lock', async () => {
  const calls = [];
  const { runner, $ } = await harness({
    execute: async (code, { onResult }) => {
      calls.push(code);
      onResult('R error', false);
    },
  });
  await runner.runNotebook();
  assert.deepEqual(calls, ['A']);
  assert.equal(runner.notebookRunning, false);
  assert.equal($('add-r-cell').disabled, false);
});

test('editing code while a cell runs does not attach stale output to new source', async () => {
  const started = deferred();
  const pending = deferred();
  const { bench, runner } = await harness({
    execute: async (code, { onResult }) => {
      started.resolve();
      await pending.promise;
      onResult('OLD_OUTPUT', true);
    },
  });
  const run = runner.runCell(0);
  await started.promise;
  bench.ide.cells[0].source = 'CHANGED';
  pending.resolve();
  await run;
  assert.equal(bench.ide.cells[0].output, '');
});

test('an older successful save cannot clear a newer validation failure', async () => {
  const pending = deferred();
  const started = deferred();
  let delay = true;
  const { saving, $ } = await harness({
    write: async () => {
      if (delay) {
        started.resolve();
        await pending.promise;
      }
    },
  });
  const old = saving.persistState();
  await started.promise;
  $('script-name').value = '../invalid';
  assert.equal(await saving.persistState(), false);
  pending.resolve();
  await old;
  assert.equal(saving.saveFailures.has('state'), true);
  assert.match($('autosave').textContent, /non salvate/);
  $('script-name').value = 'valid.R';
  delay = false;
  await saving.persistState();
  assert.equal(saving.saveFailures.has('state'), false);
});

test('notebook associates figures with the executed cell and invalidates dependent output', async () => {
  const png =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0v8AAAAASUVORK5CYII=';
  const { bench, saving, runner } = await harness({
    execute: async (code, { onResult }) => onResult('result', true, [png]),
  });
  await runner.runCell(0);
  assert.equal(bench.ide.cells[0].images[0], png);
  assert.equal(bench.ide.cells[0].stale, false);
  assert.equal(bench.ide.cells[1].stale, true);
  await saving.saveQueue;
});

test('editing a running cell never attaches figures generated for the former source', async () => {
  const pending = deferred();
  const started = deferred();
  const { bench, runner } = await harness({
    execute: async (code, { onResult }) => {
      started.resolve();
      await pending.promise;
      onResult('old', true, ['data:image/png;base64,iVBORw0KGgoAAAA']);
    },
  });
  const run = runner.runCell(0);
  await started.promise;
  bench.ide.cells[0].source = 'changed';
  pending.resolve();
  await run;
  assert.equal(bench.ide.cells[0].images.length, 0);
  assert.equal(bench.ide.cells[0].output, '');
});

test('a full run skips chunks marked eval=FALSE; the chunk button still runs them', async () => {
  const calls = [];
  const { bench, runner } = await harness({
    execute: async (code, { onResult }) => {
      calls.push(code);
      onResult(code, true);
    },
  });
  bench.ide = cleanIde({
    cells: [
      { type: 'text', yaml: true, source: '---\ntitle: x\n---' },
      { type: 'r', source: 'A' },
      { type: 'r', source: 'B', head: '```{r, eval=FALSE}' },
      { type: 'r', source: '#| eval: false\nC' },
      { type: 'text', source: 'testo' },
      { type: 'r', source: 'D' },
    ],
  });
  await runner.runNotebook();
  assert.deepEqual(calls, ['A', 'D']);
  assert.equal(await runner.runCell(2), true);
  assert.deepEqual(calls, ['A', 'D', 'B']);
  assert.equal(await runner.runCell(0), false);
  assert.equal(await runner.runCell(4), false);
});

test('running the chunks above stops before the chosen chunk', async () => {
  const calls = [];
  const { bench, runner, notebook, $ } = await harness({
    execute: async (code, { onResult }) => {
      calls.push(code);
      onResult(code, true);
    },
  });
  bench.ide = cleanIde({
    cells: [
      { type: 'r', source: 'A' },
      { type: 'text', source: 't' },
      { type: 'r', source: 'B' },
      { type: 'r', source: 'C' },
    ],
  });
  notebook.renderNotebook();
  const above = named(cells($)[3], '⤒ Precedenti');
  above.click();
  while (runner.notebookRunning || calls.length < 2) await new Promise(done => setTimeout(done));
  assert.deepEqual(calls, ['A', 'B']);
  assert.equal(bench.ide.cells[3].output, '');
  assert.equal(runner.notebookRunning, false);
  // The toolbar handler ignores the click event and runs everything.
  await $('run-notebook').onclick({ type: 'click' });
  assert.deepEqual(calls, ['A', 'B', 'A', 'B', 'C']);
});

test('YAML header stays first; new cells land below it and chunk headers are validated', async () => {
  const { bench, notebook, $ } = await harness();
  bench.ide = cleanIde({ title: 'Rocce', cells: [{ type: 'r', source: 'A' }] });
  $('add-yaml-cell').onclick();
  assert.equal(bench.ide.cells[0].yaml, true);
  assert.match(bench.ide.cells[0].source, /^---\ntitle: "Rocce"\noutput: html_notebook\n---$/);
  $('add-yaml-cell').onclick();
  assert.equal(bench.ide.cells.filter(cell => cell.yaml).length, 1);
  notebook.addCell('r', 0);
  assert.equal(bench.ide.cells[0].yaml, true);
  assert.equal(bench.ide.cells[1].source, '# Scrivi codice R\n');
  notebook.renderNotebook();
  const [header, first] = cells($);
  assert.ok(!named(header, '↑') && !named(header, '↓'));
  // Nothing moves above the header.
  named(first, '↑').click();
  assert.equal(bench.ide.cells[0].yaml, true);
  const options = first.querySelector('.chunk-options input');
  assert.equal(options.value, 'r');
  options.value = 'r dati, eval=FALSE';
  options.onchange();
  assert.equal(bench.ide.cells[1].head, '```{r dati, eval=FALSE}');
  const again = cells($)[1];
  assert.match(again.querySelector('strong').textContent, /Codice R · dati$/);
  const field = again.querySelector('.chunk-options input');
  field.value = 'python';
  field.onchange();
  assert.equal(field.value, 'r dati, eval=FALSE');
  assert.equal(bench.ide.cells[1].head, '```{r dati, eval=FALSE}');
  assert.equal($('status').dataset.error, 'true');
});

test('editing prose leaves results current; editing code marks them stale', async () => {
  const { bench, notebook, $ } = await harness();
  bench.ide = cleanIde({
    cells: [
      { type: 'text', source: 't' },
      { type: 'r', source: 'A', output: '1' },
      { type: 'r', source: 'B', output: '2' },
    ],
  });
  notebook.renderNotebook();
  const [prose, first] = cells($);
  const area = cell => cell.querySelector('textarea');
  area(prose).value = 'testo nuovo';
  area(prose).oninput();
  assert.equal(bench.ide.cells[0].source, 'testo nuovo');
  assert.deepEqual(
    bench.ide.cells.map(cell => cell.stale),
    [false, false, false],
  );
  area(first).value = 'A2';
  area(first).oninput();
  assert.deepEqual(
    bench.ide.cells.map(cell => cell.stale),
    [false, true, true],
  );
});

test('a chunk that needs a missing package offers the download once and runs again', async () => {
  const calls = [];
  const asked = [];
  const wanted = [];
  let available = false;
  const { bench, doubles, runner } = await harness({
    execute: async (code, { onResult }) => {
      calls.push(code);
      if (available) onResult('fatto', true);
      else onResult('Error in loadNamespace(x) : there is no package called ‘knitr’', false);
    },
  });
  globalThis.confirm = message => {
    asked.push(message);
    return true;
  };
  doubles.install = async names => {
    wanted.push(...names);
    available = true;
    bench.installed.push({ name: 'knitr' });
  };
  bench.ide = cleanIde({
    cells: [
      { type: 'r', source: 'knitr::opts_chunk$set(echo = TRUE)' },
      { type: 'r', source: 'B' },
    ],
  });
  await runner.runNotebook();
  assert.deepEqual(wanted, ['knitr']);
  assert.equal(asked.length, 1);
  assert.match(asked[0], /knitr/);
  assert.deepEqual(calls, ['knitr::opts_chunk$set(echo = TRUE)', 'knitr::opts_chunk$set(echo = TRUE)', 'B']);
  assert.equal(bench.ide.cells[0].output, 'fatto');
  assert.equal(runner.notebookRunning, false);
});

test('a refused or failed package download leaves the R error in the cell and stops the run', async () => {
  const calls = [];
  let answer = false;
  let installs = 0;
  const { bench, doubles, runner, $ } = await harness({
    execute: async (code, { onResult }) => {
      calls.push(code);
      onResult("Errore: non c'è alcun pacchetto chiamato 'sf'", false);
    },
  });
  globalThis.confirm = () => answer;
  doubles.install = async () => {
    installs++;
    throw Error('Non installati o non disponibili per WebR: sf');
  };
  bench.ide = cleanIde({
    cells: [
      { type: 'r', source: 'library(sf)' },
      { type: 'r', source: 'B' },
    ],
  });
  await runner.runNotebook();
  assert.equal(installs, 0);
  assert.deepEqual(calls, ['library(sf)']);
  assert.match(bench.ide.cells[0].output, /sf/);
  answer = true;
  assert.equal(await runner.runCell(0), false);
  // One offer per run: the chunk is not executed again when the package is still missing.
  assert.equal(installs, 1);
  assert.deepEqual(calls, ['library(sf)', 'library(sf)']);
  assert.match($('console-output').textContent, /Non installati o non disponibili/);
  assert.equal(missingPackage('there is no package called "a;b"'), '');
  assert.equal(missingPackage('object not found'), '');
});

test('a chunk that ran without printing is told apart from one never run', async () => {
  const { bench, runner, $ } = await harness({ execute: async (code, { onResult }) => onResult('', true) });
  bench.ide = cleanIde({
    cells: [
      { type: 'r', source: 'x <- 1' },
      { type: 'r', source: 'y <- 2' },
    ],
  });
  await runner.runCell(0);
  assert.equal(bench.ide.cells[0].ran, true);
  assert.equal('ran' in bench.ide.cells[1], false);
  const output = cell => cell.querySelector('.cell-output').textContent;
  const [first, second] = cells($);
  assert.equal(output(first), 'Eseguita senza output testuale.');
  assert.equal(output(second), 'Non eseguita');
  assert.equal(cleanIde(JSON.parse(JSON.stringify(bench.ide))).cells[0].ran, true);
});
