// Work without saving, and removal of everything this browser keeps.
import { it } from '../common/i18n.mjs';
import { ui } from './controls.mjs';
import { renderEditor } from './editor.mjs';
import { dismissDownload } from './elements.mjs';
import { closeRuntime } from './engine.mjs';
import { closeFilePreview } from './files.mjs';
import { deleteLibraryCacheDB } from './library-cache.mjs';
import { errText, status, stopWatch } from './messages.mjs';
import { discardPlots } from './plots.mjs';
import { cleanIde, cleanRegistry } from './record.mjs';
import {
  TAB_KEY,
  autosaveTimer,
  persistFiles,
  persistState,
  saveAttempts,
  saveFailures,
  updateSaveStatus,
} from './saving.mjs';
import { saveIde } from './scripts.mjs';
import { replay } from './slow-motion.mjs';
import { $, bench, consoleInput, editor, nameField } from './state.mjs';
import { PURGE_KEY, STATE_KEY, purgeStorage, stopStorage } from './storage.mjs';

export function freezeLocalSession() {
  bench.purging = true;
  replay?.clear();
  saveFailures.clear();
  saveAttempts.clear();
  bench.ide = cleanIde();
  bench.registry = cleanRegistry();
  for (const id of [
    'notebook-tabs',
    'notebook-progress',
    'notebook-missing',
    'rmd-title',
    'rmd-files',
    'notebook-doc',
    'script-tabs',
    'project-select',
    'notebook-cells',
    'explorer-files',
    'catalog-list',
    'repro-output',
    'checkpoints',
    'completion-list',
  ])
    $(id).replaceChildren();
  for (const id of ['exercise-text', 'exercise-code', 'exercise-test', 'find-text', 'replace-text'])
    $(id).value = '';
  bench.catalog = [];
  bench.viewerRows = [];
  bench.viewerHead = [];
  closeRuntime();
  bench.ready = false;
  bench.filesReady = false;
  clearTimeout(autosaveTimer);
  stopWatch();
  stopStorage();
  try {
    localStorage.removeItem(STATE_KEY);
    localStorage.removeItem(TAB_KEY);
  } catch {}
  bench.localFiles.clear();
  bench.restoredPackages = [];
  bench.installed = [];
  bench.history = [];
  discardPlots();
  editor.value = '';
  nameField.value = it`analisi.R`;
  consoleInput.value = '';
  for (const id of [
    'console-output',
    'file-list',
    'env-list',
    'viewer-content',
    'package-list',
    'help-output',
    'plot-container',
    'file-preview-body',
  ])
    $(id).replaceChildren();
  closeFilePreview();
  dismissDownload();
  renderEditor();
  document.querySelectorAll('button,input,textarea').forEach(e => (e.disabled = true));
  ui();
}

export function connect() {
  try {
    bench.sessionOnly = sessionStorage.getItem('lab-r-session-only') === '1';
  } catch {}
  $('session-only').checked = bench.sessionOnly;
  $('session-only').onchange = () => {
    bench.sessionOnly = $('session-only').checked;
    try {
      sessionStorage.setItem('lab-r-session-only', bench.sessionOnly ? '1' : '0');
    } catch {}
    clearTimeout(autosaveTimer);
    if (bench.sessionOnly) {
      updateSaveStatus();
      status(
        it`Nuovi salvataggi sospesi. Le copie già memorizzate restano finché non scegli Cancella dati locali.`,
      );
    } else {
      persistState();
      persistFiles();
      saveIde();
      status(it`Salvataggio locale riattivato.`);
    }
  };
  window.addEventListener('storage', e => {
    if (e.key === PURGE_KEY && e.newValue && !bench.purging) {
      freezeLocalSession();
      status(
        it`Cancellazione richiesta da un’altra scheda. Chiudi questa scheda; non riaprirla prima della conferma.`,
      );
      closeRuntime();
    }
  });
  $('purge-data').onclick = async () => {
    if (
      bench.purging ||
      !confirm(
        it`Cancellare script, file e dati locali del laboratorio di R e chiudere la sessione? Scarica prima il lavoro. I file già scaricati non verranno cancellati.`,
      )
    )
      return;
    freezeLocalSession();
    let storageOK = true;
    try {
      localStorage.setItem(PURGE_KEY, `${Date.now()}-${Math.random()}`);
      localStorage.removeItem(STATE_KEY);
      localStorage.removeItem(TAB_KEY);
      localStorage.removeItem(PURGE_KEY);
      sessionStorage.setItem('lab-r-session-only', '1');
    } catch {
      storageOK = false;
    }
    status(it`Cancellazione dei dati locali…`);
    try {
      await purgeStorage();
      await deleteLibraryCacheDB();
      if ('caches' in window) {
        const prefix = 'lab-r-shell-' + new URL('./', location.href).pathname + ':';
        for (const k of await caches.keys()) if (k.startsWith(prefix)) await caches.delete(k);
      }
      if (!storageOK)
        throw new Error(
          it`Non è stato possibile verificare la cancellazione di localStorage. Usa le impostazioni del browser.`,
        );
      closeRuntime();
      status(
        it`Dati locali del laboratorio di R cancellati. Chiudi questa scheda o ricarica per una nuova sessione senza salvataggio.`,
      );
    } catch (e) {
      status(
        it`Cancellazione non confermata: ` +
          errText(e) +
          it` Cancella i dati del sito dal browser se necessario.`,
        true,
      );
      closeRuntime();
    }
  };
}
