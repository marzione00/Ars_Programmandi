// The copy of the work in the browser: database, emergency copy, one tab at a time.
import { it } from '../common/i18n.mjs';
import { MAX_SCRIPT } from '../common/limits.mjs';
import { scriptName } from '../common/paths.mjs';
import { boundedText } from '../common/text.mjs';
import { unsavedFiles } from './after-run.mjs';
import { checkScript, checkedState } from './checks.mjs';
import { ui } from './controls.mjs';
import { errText, log, status } from './messages.mjs';
import { cleanIde } from './record.mjs';
import { invalidateRepro } from './reproducibility.mjs';
import { saveIde } from './scripts.mjs';
import { $, bench, editor, nameField } from './state.mjs';
import { STATE_KEY, setLocal } from './storage.mjs';

let pendingSaves = 0;
export const saveFailures = new Map();
export const saveAttempts = new Map();
export let autosaveTimer;
export let saveQueue = Promise.resolve();
export function writeEmergency(snapshot) {
  if (bench.purging || bench.sessionOnly || bench.projectChanging) return;
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify({ project: bench.activeProject, state: snapshot }));
  } catch {}
}
// The script of a tab just left lives in memory until IndexedDB has written the notebook and tabs. A copy
// written at once, like the one of the active script, survives a page closed before that write ends.
export const TAB_KEY = 'lab-r-tab';
export function writeTabCopy(left) {
  if (bench.purging || bench.sessionOnly || bench.projectChanging) return;
  const tab = bench.ide.tabs.find(t => t.name === left);
  try {
    if (tab)
      localStorage.setItem(
        TAB_KEY,
        JSON.stringify({ project: bench.activeProject, name: tab.name, code: tab.code }),
      );
  } catch {}
}
export function dropTabCopy(copy) {
  try {
    if (copy !== null && localStorage.getItem(TAB_KEY) === copy) localStorage.removeItem(TAB_KEY);
  } catch {}
}
export function restoreTabCopy() {
  let copy = null;
  try {
    const text = localStorage.getItem(TAB_KEY);
    if (text && text.length < MAX_SCRIPT * 6 + 100000) copy = JSON.parse(text);
  } catch {}
  const i =
    copy && copy.project === bench.activeProject && copy.name !== bench.activeScript
      ? bench.ide.tabs.findIndex(t => t.name === copy.name)
      : -1;
  if (i < 0) return;
  try {
    const tabs = bench.ide.tabs.slice();
    tabs[i] = { name: copy.name, code: checkScript(String(copy.code)) };
    bench.ide = cleanIde({ ...bench.ide, tabs });
    saveIde();
  } catch {}
}
// Every tab of the laboratory writes to the same local copy. Only one saves: the others work without
// saving until the user moves it there, otherwise the last tab to write would erase the files of the first.
const SAVE_LOCK = 'GeoStat-Lab-R-v1';
const SAVE_REQUEST = 'lab-r-save-request';
let releaseSaving = null;
export function takeSaving() {
  if (!navigator.locks) return Promise.resolve(true);
  return new Promise(resolve => {
    // A page being reloaded can hold the lock for a moment longer.
    navigator.locks
      .request(SAVE_LOCK, { signal: AbortSignal.timeout(1500) }, () => {
        resolve(true);
        return new Promise(release => {
          releaseSaving = release;
        });
      })
      .catch(() => resolve(false));
  });
}
function suspendSaving(message) {
  bench.sessionOnly = bench.savedElsewhere = true;
  clearTimeout(autosaveTimer);
  $('session-only').checked = true;
  ui();
  updateSaveStatus();
  status(message);
}
// Another tab asks to save: write what is pending here, then leave it the lock.
async function yieldSaving() {
  if (!releaseSaving || bench.purging || bench.projectChanging) return;
  const release = releaseSaving;
  releaseSaving = null;
  if (!bench.sessionOnly) {
    persistState();
    saveIde();
    await persistFiles();
  }
  suspendSaving(it`Il salvataggio è passato a un’altra scheda. Qui le nuove modifiche non vengono salvate.`);
  release();
}
export function snapshotState() {
  return checkedState({
    name: scriptName(nameField.value),
    code: editor.value,
    packages: bench.restoredPackages,
  });
}
export function updateSaveStatus(message = it`Salvato nel browser`) {
  if (bench.purging) return;
  const labels = { state: 'script', files: 'file', ide: it`notebook e schede` };
  const failed = [...saveFailures.keys()].map(key => labels[key] ?? key).join(', ');
  $('autosave').textContent = failed
    ? it`Modifiche non salvate (` + failed + it`): esporta il progetto`
    : bench.sessionOnly
      ? it`Salvataggio sospeso`
      : pendingSaves
        ? it`Salvataggio in corso…`
        : unsavedFiles.length
          ? it`File non salvati nel browser perché troppo grandi: ` +
            boundedText(unsavedFiles.join(', '), 200)
          : message;
  $('autosave').dataset.error = String(Boolean(failed || (unsavedFiles.length && !bench.sessionOnly)));
}
export function reportSaveFailure(key, error, attempt = (saveAttempts.get(key) ?? 0) + 1) {
  if (bench.purging || attempt < (saveAttempts.get(key) ?? 0)) return;
  saveAttempts.set(key, attempt);
  saveFailures.set(key, errText(error));
  updateSaveStatus();
  log(it`Salvataggio locale non riuscito: ` + errText(error) + it`. Esporta il progetto.`, 'warning');
  status(it`Salvataggio locale non riuscito: ` + errText(error), true);
}
export function queueLocalSave(key, value) {
  const attempt = (saveAttempts.get(key) ?? 0) + 1;
  saveAttempts.set(key, attempt);
  pendingSaves++;
  updateSaveStatus();
  const operation = saveQueue
    .catch(() => {})
    .then(async () => {
      if (bench.purging || bench.sessionOnly) return false;
      await setLocal(key, value);
      if (bench.purging) return false;
      if (saveAttempts.get(key) === attempt) saveFailures.delete(key);
      return true;
    });
  // Autosave callers may intentionally not await; resolve with an explicit result
  // and retain a per-resource failure until that resource is successfully saved.
  saveQueue = operation
    .catch(error => {
      reportSaveFailure(key, error, attempt);
      return false;
    })
    .finally(() => {
      pendingSaves--;
      updateSaveStatus();
    });
  return saveQueue;
}
export function persistState() {
  clearTimeout(autosaveTimer);
  if (bench.purging || bench.sessionOnly) return Promise.resolve(false);
  let snapshot;
  try {
    snapshot = snapshotState();
  } catch (error) {
    reportSaveFailure('state', error);
    return Promise.resolve(false);
  }
  writeEmergency(snapshot);
  return queueLocalSave('state', snapshot);
}
export function scheduleSave() {
  invalidateRepro();
  clearTimeout(autosaveTimer);
  updateSaveStatus(it`Modifiche locali…`);
  if (bench.purging || bench.sessionOnly || bench.projectChanging) return;
  autosaveTimer = setTimeout(() => {
    persistState();
    saveIde();
  }, 300);
}
export function persistFiles() {
  if (bench.purging || bench.sessionOnly) return Promise.resolve(false);
  return queueLocalSave('files', [...bench.localFiles]);
}

export function connect() {
  window.addEventListener('storage', e => {
    if (e.key === SAVE_REQUEST && e.newValue) yieldSaving();
  });
  $('save-here').onclick = async () => {
    if (
      bench.purging ||
      bench.projectChanging ||
      bench.busy ||
      !confirm(
        it`Salvare da questa scheda? La pagina si ricarica con l’ultima copia salvata: le modifiche fatte qui, gli oggetti R e i grafici andranno persi. Scarica prima ciò che vuoi conservare.`,
      )
    )
      return;
    $('save-here').disabled = true;
    try {
      localStorage.setItem(SAVE_REQUEST, Date.now() + '-' + Math.random());
      localStorage.removeItem(SAVE_REQUEST);
    } catch {}
    for (let attempt = 0; attempt < 4; attempt++) {
      if (await takeSaving()) {
        try {
          sessionStorage.removeItem('lab-r-session-only');
        } catch {}
        bench.purging = true;
        location.reload();
        return;
      }
    }
    $('save-here').disabled = false;
    status(
      it`L’altra scheda sta ancora lavorando. Attendi la fine del calcolo o chiudila, poi riprova.`,
      true,
    );
  };
  window.addEventListener('pagehide', () => {
    try {
      writeEmergency(snapshotState());
    } catch {}
  });
}
