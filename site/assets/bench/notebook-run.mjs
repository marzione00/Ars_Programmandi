// The cells of a notebook: how they are run.
import { it } from '../common/i18n.mjs';
import { boundedText } from '../common/text.mjs';
import { missingPackage } from '../common/webr.mjs';
import { exclusive, keepFocus, notebookStructureLocked, ui } from './controls.mjs';
import { notebookActive } from './documents.mjs';
import { startR, starting } from './engine.mjs';
import { execute } from './execution.mjs';
import { MAX_CELL_IMAGES, MAX_IMAGE, MAX_NOTEBOOK_IMAGES } from './images.mjs';
import { omittedFigures } from './notebook-cell.mjs';
import { renderResults } from './notebook.mjs';
import { install } from './packages.mjs';
import { chunkInfo } from './rmd.mjs';
import { saveIde } from './scripts.mjs';
import { $, bench } from './state.mjs';

export let notebookRunning = false;
export function notebookProgress(message, error = false) {
  const line = $('notebook-progress');
  line.hidden = !message;
  line.dataset.error = String(error);
  line.textContent = message;
}
// Only an explicit execution command can start R. A rejected prompt or a
// change of document during the startup cancels the queued action.
export async function withNotebookR(action) {
  if (notebookStructureLocked()) return;
  const restore = keepFocus();
  if (!bench.ready) {
    const cells = bench.ide.cells;
    notebookProgress(it`Avvio del motore R…`);
    await startR();
    if (!bench.ready || !notebookActive || bench.ide.cells !== cells) {
      notebookProgress(bench.ready ? '' : it`Esecuzione sospesa. Per riprovare scegli Avvia R.`);
      return;
    }
    notebookProgress('');
  }
  const result = await action();
  restore();
  return result;
}
export async function runCell(i, sequence = false, retried = false) {
  if (
    !bench.ready ||
    bench.busy ||
    bench.purging ||
    starting ||
    bench.projectChanging ||
    (notebookRunning && !sequence)
  )
    return false;
  const cell = bench.ide.cells[i];
  if (!cell || cell.type !== 'r') return false;
  if (!cell.source.trim()) return true;
  let text = '';
  let ok = false;
  let figures = [];
  const code = cell.source;
  await execute(code, {
    stay: true,
    notebook: sequence,
    document: bench.ide.doc,
    onResult: (s, success, images = []) => {
      text = s;
      ok = success;
      figures = images;
    },
  });
  if (bench.purging) return false;
  // A chunk that needs a package not yet installed (often knitr in a setup chunk): offer it once, then run the chunk again.
  const needed = !ok && !retried && cell.source === code ? missingPackage(text) : '';
  if (
    needed &&
    confirm(
      it`Il chunk richiede il pacchetto ` +
        needed +
        it`, non installato. Scaricarlo ora dal repository dei pacchetti WebAssembly?`,
    )
  ) {
    await exclusive(it`Download e installazione dei pacchetti…`, () => install([needed]));
    const at = bench.ide.cells.indexOf(cell);
    if (!bench.purging && at >= 0 && bench.installed.some(p => p.name === needed))
      return runCell(at, sequence, true);
  }
  if (cell.source === code && bench.ide.cells.includes(cell)) {
    cell.output = boundedText(text, 12000);
    cell.stale = false;
    cell.ran = true;
    let used = bench.ide.cells
      .filter(c => c !== cell)
      .reduce((n, c) => n + (c.images ?? []).reduce((m, x) => m + x.length, 0), 0);
    cell.images = figures.filter((src, i) => {
      if (i >= MAX_CELL_IMAGES || src.length > MAX_IMAGE || used + src.length > MAX_NOTEBOOK_IMAGES)
        return false;
      used += src.length;
      return true;
    });
    omittedFigures.set(cell, figures.length - cell.images.length);
    for (const following of bench.ide.cells.slice(bench.ide.cells.indexOf(cell) + 1))
      if (following.type === 'r') following.stale = true;
  }
  renderResults();
  saveIde();
  if (!sequence)
    notebookProgress(
      ok
        ? it`Blocco eseguito. Il risultato è sotto il codice.`
        : it`Errore nel blocco R. Consulta il messaggio sotto il codice.`,
      !ok,
    );
  return ok;
}
export async function runNotebook(until = bench.ide.cells.length) {
  if (!bench.ready || notebookStructureLocked()) return;
  notebookRunning = true;
  ui();
  // The run owns its original sequence; structural edits stay disabled until
  // every awaited cell finishes, including the gaps between executions.
  // A sequence leaves out chunks marked eval=FALSE; `until` limits it to the cells above one chunk.
  const sequence = bench.ide.cells.slice(0, until).filter(cell => cell.type === 'r' && chunkInfo(cell).eval);
  try {
    let completed = 0;
    for (const cell of sequence) {
      const index = bench.ide.cells.indexOf(cell);
      notebookProgress(it`Esecuzione del blocco ` + (completed + 1) + it` di ` + sequence.length + '…');
      if (!(await runCell(index, true))) {
        const label = chunkInfo(cell).label || String(completed + 1);
        notebookProgress(
          it`Esecuzione interrotta al blocco ` + label + it`. Il messaggio di R è sotto il codice.`,
          true,
        );
        $('notebook-cells').children[index]?.scrollIntoView?.({ block: 'start' });
        return;
      }
      completed++;
    }
    const omitted = sequence.reduce((n, cell) => n + (omittedFigures.get(cell) ?? 0), 0);
    notebookProgress(
      completed
        ? it`Blocchi eseguiti · ` +
            completed +
            it` su ` +
            sequence.length +
            it`. Risultati sotto ciascun blocco.` +
            (omitted ? it` Figure non conservate nel documento: ${omitted}.` : '')
        : it`Nessun blocco R da eseguire.`,
      omitted > 0,
    );
  } finally {
    notebookRunning = false;
    ui();
  }
}

export function connect() {
  $('run-notebook').onclick = () => runNotebook();
}
