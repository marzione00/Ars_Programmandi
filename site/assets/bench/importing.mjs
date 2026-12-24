// Files that arrive from the device: choice, folders, drag and drop, wizard for the tables.
import { it } from '../common/i18n.mjs';
import { MAX_ENTRIES } from '../common/limits.mjs';
import { safeFilename, userPath } from '../common/paths.mjs';
import { fileOperation } from './controls.mjs';
import { importExpression } from './data-pages.mjs';
import { hasNotebook, notebookActive, openProjectDocument } from './documents.mjs';
import { insert } from './editor.mjs';
import { execute } from './execution.mjs';
import { absPath, fileBytes, fileEntries, putLocalFile, refreshFiles } from './files.mjs';
import { showTab } from './layout.mjs';
import { errText, log, status } from './messages.mjs';
import { csvDestination, csvPlan, isCsv, reportCsv } from './notebook-data.mjs';
import { notebookProgress } from './notebook-run.mjs';
import { RMD_EXT } from './rmd.mjs';
import { persistFiles } from './saving.mjs';
import { $, bench, dec, profile } from './state.mjs';

export function importFiles(files, folder = false, csvTargetPath = '') {
  const destination = folder ? bench.pendingFolder : '';
  bench.pendingFolder = '';
  if (!files.length) return;
  if (files.length > MAX_ENTRIES) {
    status(it`Troppi file selezionati.`, true);
    return;
  }
  return fileOperation(it`Caricamento file sul dispositivo…`, async () => {
    const existing = new Set((await fileEntries()).map(([f]) => f));
    const documents = [];
    const replaced = new Set();
    const errors = [];
    const uploaded = [];
    const csvFiles = [];
    const report = msg => {
      log(msg, 'warning');
      errors.push(msg);
    };
    async function storeFile(f, path) {
      if (!userPath(path) || (!folder && !safeFilename(f.name.normalize('NFC'))) || f.size > profile().file) {
        report(it`File saltato (nome non valido o oltre il limite del profilo) · ` + path);
        return;
      }
      if (existing.has(path) && !confirm(it`Sovrascrivere ` + path + '?')) {
        if (RMD_EXT.test(path)) documents.push(path);
        return;
      }
      try {
        await putLocalFile(path, new Uint8Array(await f.arrayBuffer()));
        existing.add(path);
        if (RMD_EXT.test(path)) {
          documents.push(path);
          replaced.add(path);
        }
        if (isCsv(path)) uploaded.push(path);
        log(it`Caricato: ` + absPath(path), 'info');
      } catch (e) {
        report(path + ' · ' + errText(e));
      }
    }
    // Preserve directory uploads verbatim. For a mixed selection, resolve
    // individual CSVs against the newly opened notebook in either file order.
    for (const f of files) {
      if (!folder && isCsv(f.name)) {
        csvFiles.push(f);
        continue;
      }
      const relative = ((folder && f.webkitRelativePath) || f.name).normalize('NFC');
      const path = destination ? destination + relative.split('/').slice(1).join('/') : relative;
      await storeFile(f, path);
    }
    if (documents.length) {
      if (folder) documents.sort((a, b) => a.localeCompare(b));
      await persistFiles();
      await refreshFiles();
      // A replaced document that is open in another tab is read again too: saved later, its old text
      // would overwrite the new one.
      for (const path of documents.slice(1)) {
        if (!replaced.has(path) || !hasNotebook(path)) continue;
        try {
          await openProjectDocument(path, true);
        } catch (e) {
          report(path + ' · ' + errText(e));
        }
      }
      await openProjectDocument(documents[0], replaced.has(documents[0]));
    }
    if (csvFiles.length) {
      const plan = notebookActive ? csvPlan() : null;
      for (const f of csvFiles) {
        const name = f.name.normalize('NFC');
        try {
          const path = plan ? csvDestination(name, plan, csvTargetPath) : name;
          if (path) await storeFile(f, path);
        } catch (e) {
          report(name + ' · ' + errText(e));
        }
      }
    }
    if (!documents.length || csvFiles.length) {
      await persistFiles();
      await refreshFiles();
    }
    if (!documents.length && !notebookActive) showTab('files');
    if (!folder) reportCsv(uploaded);
    if (errors.length) {
      if (notebookActive) notebookProgress(errors[0], true);
      throw Error(errors.length + it` file non caricati. ` + errors[0]);
    }
  });
}
function wizardCode() {
  const sep = $('import-sep').value;
  return importExpression(
    $('import-source').value,
    sep === 'tab' ? '\t' : sep,
    $('import-dec').value,
    $('import-header').checked,
    $('import-encoding').value,
    $('import-na').value,
  );
}

export function connect() {
  for (const id of ['import-files', 'import-files-2']) $(id).onclick = () => $('file-picker').click();
  for (const id of ['import-folder', 'notebook-folder'])
    $(id).onclick = () => {
      bench.pendingFolder = '';
      $('folder-picker').click();
    };
  for (const id of ['file-picker', 'rmd-picker', 'folder-picker']) {
    $(id).onchange = e => {
      const files = [...e.target.files];
      e.target.value = '';
      if (id === 'rmd-picker' && files.some(f => !RMD_EXT.test(f.name))) {
        status(it`Seleziona un documento .Rmd o .qmd.`, true);
        return;
      }
      importFiles(files, id === 'folder-picker');
    };
  }
  for (const drop of [$('file-drop'), document.querySelector('.source-panel')]) {
    for (const event of ['dragenter', 'dragover']) {
      drop.addEventListener(event, e => {
        if (!e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();
        drop.dataset.drag = 'true';
      });
    }
    drop.addEventListener('dragleave', e => {
      if (!drop.contains(e.relatedTarget)) drop.dataset.drag = 'false';
    });
    drop.addEventListener('drop', e => {
      if (!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault();
      drop.dataset.drag = 'false';
      importFiles([...e.dataTransfer.files]);
    });
  }
  $('import-code').onclick = () => {
    try {
      insert(wizardCode());
    } catch (e) {
      status(errText(e), true);
    }
  };
  $('import-wizard').onclick = () => {
    try {
      execute(wizardCode());
    } catch (e) {
      status(errText(e), true);
    }
  };
  $('import-detect').onclick = () =>
    fileOperation(it`Analisi intestazione…`, async () => {
      const f = $('import-source').value;
      if (!f) throw Error(it`Carica un CSV o TXT.`);
      const line = dec.decode((await fileBytes(f)).subarray(0, 8192)).split(/\r?\n/)[0];
      const choices = [',', ';', '\t'];
      const score = s => line.split(s).length - 1;
      const sep = choices.sort((a, b) => score(b) - score(a))[0];
      if (score(sep) > 0) {
        $('import-sep').value = sep === '\t' ? 'tab' : sep;
        if (sep === ';') $('import-dec').value = ',';
      }
      status(it`Suggerimento basato sulla prima riga; controlla i parametri.`);
    });
}
