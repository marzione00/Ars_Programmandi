// The tables that a notebook reads: which ones are missing, and how to provide them.
import { it } from '../common/i18n.mjs';
import { userPath } from '../common/paths.mjs';
import { fileOperation } from './controls.mjs';
import { csvReferences } from './csv-references.mjs';
import { notebookActive, projectPaths } from './documents.mjs';
import { fileButton, fileBytes, fileEntries, putLocalFile, refreshFiles } from './files.mjs';
import { importFiles } from './importing.mjs';
import { notebookProgress, runCell, withNotebookR } from './notebook-run.mjs';
import { persistFiles } from './saving.mjs';
import { $, bench } from './state.mjs';

// CSV paths in R Markdown are relative to the document, not the top of
// the webR project. Reading a notebook must never execute R or move files.
export const isCsv = name => /\.csv$/i.test(name);
const leafName = path => path.split('/').at(-1);
function notebookFolder() {
  const path = bench.ide.doc?.name ?? '';
  return path.slice(0, path.lastIndexOf('/') + 1);
}
function missingCsvError(cell) {
  if (cell.type !== 'r' || !cell.output) return;
  const path = cell.output
    .match(/cannot open file ['‘"]([^'’"\r\n]+\.csv)['’"]:\s*No such file or directory/i)?.[1]
    ?.replace(/^(?:\.\/)+/, '')
    .normalize('NFC');
  if (path && userPath(path) && !path.startsWith('~')) return path;
}
export function csvPlan() {
  const folder = notebookFolder();
  const refs = new Set(csvReferences(bench.ide.cells));
  for (const cell of bench.ide.cells) {
    const path = missingCsvError(cell);
    if (path) refs.add(path);
  }
  const paths = [...refs].filter(p => userPath(folder + p));
  return { folder, paths, missing: paths.filter(path => !projectPaths.includes(folder + path)) };
}
export function csvDestination(name, plan, target) {
  const { folder, paths } = plan;
  if (target && paths.includes(target)) {
    if (
      leafName(target) !== name &&
      !confirm(it`Usare ` + name + it` come ` + target + it` per questa lezione?`)
    )
      return null;
    return folder + target;
  }
  const matches = paths.filter(path => leafName(path).toLowerCase() === name.toLowerCase());
  if (matches.length === 1) return folder + matches[0];
  if (matches.length > 1) {
    const list = matches.map((path, i) => i + 1 + '. ' + path).join('\n');
    const choice = prompt(
      it`Il notebook usa più file con questo nome. Seleziona il numero del percorso per ` +
        name +
        '.\n' +
        list,
    );
    if (choice === null) return null;
    const index = Number(choice) - 1;
    if (!Number.isInteger(index) || !matches[index]) throw Error(it`Percorso non valido per ` + name + '.');
    return folder + matches[index];
  }
  // Browsers often append " (1)" to the filename of a second download.
  const original = name.replace(/ \(\d+\)(?=\.csv$)/i, '');
  const alternatives = plan.missing.filter(path => leafName(path).toLowerCase() === original.toLowerCase());
  if (alternatives.length === 1 && confirm(it`Caricare ` + name + it` come ` + alternatives[0] + '?'))
    return folder + alternatives[0];
  return folder + name;
}
function reusableCsv(plan, path) {
  const file = leafName(path);
  return [plan.folder + file, file].find(p => p !== plan.folder + path && projectPaths.includes(p));
}
export function reportCsv(paths) {
  if (!notebookActive || !paths.length) return;
  const message =
    paths.length === 1 ? it`CSV disponibile in ` + paths[0] + '.' : paths.length + it` file CSV caricati.`;
  notebookProgress(message + it` Esegui il blocco per aggiornare i risultati.`);
}
function useExistingCsv(from, to) {
  return fileOperation(it`Preparazione del CSV…`, async () => {
    if ((await fileEntries()).some(([path]) => path === to)) return;
    await putLocalFile(to, await fileBytes(from));
    await persistFiles();
    await refreshFiles();
    reportCsv([to]);
  });
}
let csvTarget = '';
function chooseCsv(target = '') {
  csvTarget = target;
  $('csv-picker').click();
}

// An old webR error remains as output until the student explicitly retries
// the chunk. Offer the correction in place, including after a page reload.
function showCsvRecovery(plan) {
  const host = $('notebook-cells');
  for (const row of host.querySelectorAll('.csv-recovery')) row.remove();
  for (const [index, cell] of bench.ide.cells.entries()) {
    const path = missingCsvError(cell);
    if (!path || !plan.paths.includes(path)) continue;
    const article = host.children[index];
    if (!article) continue;
    const box = document.createElement('div');
    const info = document.createElement('span');
    box.className = 'csv-recovery';
    box.append(info);
    if (plan.missing.includes(path)) {
      const from = reusableCsv(plan, path);
      info.textContent = it`File mancante · ` + path;
      if (from)
        box.append(fileButton(it`Usa CSV già caricato`, () => useExistingCsv(from, plan.folder + path)));
      box.append(fileButton(it`Carica CSV per questo blocco`, () => chooseCsv(path)));
    } else {
      info.textContent = it`File disponibile · ` + path;
      box.append(fileButton(it`▶ Riesegui blocco`, () => withNotebookR(() => runCell(index))));
    }
    article.querySelector('.cell-output')?.after(box);
  }
}
export function checkNotebookData() {
  const plan = csvPlan();
  const { folder, missing } = plan;
  const code = bench.ide.cells
    .filter(c => c.type === 'r')
    .map(c => c.source)
    .join('\n');
  const dirMissing = dir => !projectPaths.some(path => path.startsWith(folder + dir + '/'));
  const needDati =
    missing.some(path => path.startsWith('dati/')) ||
    (/["'](?:\.\/)?dati(?:\/|["'])/.test(code) && dirMissing('dati'));
  const needR = /["'](?:\.\/)?R\//.test(code) && dirMissing('R');
  const dir = needDati ? 'dati' : needR ? 'R' : '';
  const notice = $('notebook-data');
  const copy = $('notebook-use-csv');
  const load = $('notebook-load-data');
  notice.hidden = !missing.length && !dir;
  const message = missing.length
    ? (missing.length === 1 ? it`Manca il file ` : it`Mancano i file `) +
      missing.slice(0, 4).join(', ') +
      (missing.length > 4 ? it` e altri ` + (missing.length - 4) : '') +
      '.'
    : dir
      ? it`Il codice richiede la cartella ` + dir + '/.'
      : '';
  $('notebook-missing').textContent = message;
  const source = missing.find(path => reusableCsv(plan, path));
  copy.hidden = !source;
  copy.onclick = null;
  if (source) {
    const from = reusableCsv(plan, source);
    copy.textContent = it`Usa CSV già caricato`;
    copy.title = it`Copia ` + from + it` in ` + folder + source;
    copy.onclick = () => useExistingCsv(from, folder + source);
  }
  load.hidden = !dir;
  if (dir) {
    load.textContent = it`Carica ` + dir + '/';
    load.onclick = () => {
      bench.pendingFolder = folder + dir + '/';
      $('folder-picker').click();
    };
  }
  showCsvRecovery(plan);
}

export function connect() {
  $('notebook-csv').onclick = () => chooseCsv();
  $('notebook-cells').addEventListener('change', event => {
    if (event.target.matches('[data-type=r] textarea')) checkNotebookData();
  });
  $('csv-picker').onchange = e => {
    const files = [...e.target.files];
    const target = csvTarget;
    e.target.value = '';
    csvTarget = '';
    if (files.some(f => !isCsv(f.name))) {
      notebookProgress(it`Seleziona file con estensione .csv.`, true);
      return;
    }
    importFiles(files, false, files.length === 1 ? target : '');
  };
  $('csv-picker').oncancel = () => {
    csvTarget = '';
  };
}
