import { EN, LANG, LOCALE, both, it, word } from './i18n.mjs';
import { offline } from './worker.mjs';
import { csvReferences } from './notebook-csv.mjs';
import {
  completionContext,
  completionExpression,
  completionText,
  searchScripts,
  dataPageExpression,
  parseDataPage,
  dataExportExpression,
  MAX_NOTEBOOK_IMAGES,
  MAX_CELL_IMAGES,
  MAX_IMAGE,
  missingPackage,
  siteOrigin,
} from './workspace.mjs';
import {
  ROOT,
  BASE,
  VERSION,
  MAX_FILE,
  MAX_PROJECT,
  EXAMPLES,
  rQuote,
  validPath,
  safeFilename,
  scriptName,
  packageNames,
  selectedCode,
  tokenize,
} from './core.mjs';
import { indentLines, closeBrace, statementExpression, parseStatement, inputCalls } from './editing.mjs';
import { makeZip, readZip } from './zip.mjs';
import {
  yamlTitle,
  RMD_EXT,
  MAX_RMD_CELL,
  cellsFromRmd,
  rmdFromCells,
  chunkInfo,
  cellHead,
  headInner,
  chunkHead,
  rmdName,
  defaultYaml,
} from './rmd.mjs';
import { getLocal, setLocal, setBatch, stopStorage, purgeStorage, STATE_KEY, PURGE_KEY } from './storage.mjs';
import {
  MAX_SCRIPT,
  MAX_ENTRIES,
  MAX_PACKAGES,
  MAX_OUTPUT,
  MAX_LOG_ROWS,
  MAX_PLOT_PIXELS,
  MAX_PLOTS,
  WARN_MS,
  MANIFEST,
  WORKSPACE,
  checkScript,
  decodeScript,
  validPackage,
  checkedPackages,
  reservedPath,
  userPath,
  checkedSize,
  checkedTree,
  checkLocalFiles,
  checkedState,
  checkProject,
  textPreview,
  boundedText,
  plotAllowed,
  bidiControls,
} from './security.mjs';
import {
  availableArchiveName,
  draftArchive,
  IDE_FILE,
  PROFILES,
  PACKAGE_PROFILES,
  COMPLETIONS,
  validTitle,
  cleanIde,
  switchNotebook,
  cleanRegistry,
  cleanArchive,
  catalogRows,
  csvExport,
  importExpression,
  notebookHTML,
  hashBytes,
  cleanVersions,
  markdownMarkup,
} from './advanced.mjs';
const $ = id => document.getElementById(id);
const editor = $('editor');
const name = $('script-name');
const consoleInput = $('console-input');
const enc = new TextEncoder();
const dec = new TextDecoder();
const manifestPath = MANIFEST;
const workspacePath = WORKSPACE;
let purging = false;
let initialized = false;
let sessionOnly = false;
let watchTimer = null;
let logChars = 0;
let plotPixels = 0;
let notebookRunning = false;
let pendingSaves = 0;
const saveFailures = new Map();
const saveAttempts = new Map();
try {
  sessionOnly = sessionStorage.getItem('lab-r-session-only') === '1';
} catch {}
// Do not initialize a framed laboratory; HTTP frame-ancestors is still required for robust protection.
if (window.top !== window.self) {
  document.body.replaceChildren(
    document.createTextNode(it`Ars Programmandi: apri il laboratorio direttamente, non dentro un iframe.`),
  );
  throw new Error(it`Ars Programmandi non consente l’esecuzione in iframe.`);
}
// The R engine starts only through the laboratory's own worker script, which confines it before webR
// runs (assets/r-worker.js). Any other worker, including one requested by the engine, is refused.
// The engine reports the sites it refused; the report is read here and never reaches webR.
let engineWorker = null;
const declinedSites = new Set();
const refusedSites = new Set();
{
  const NativeWorker = globalThis.Worker;
  const engine = new URL('webr-worker.js', BASE).href;
  const confined = new URL('r-worker.js', import.meta.url).href;
  if (typeof NativeWorker === 'function') {
    globalThis.Worker = class extends NativeWorker {
      constructor(url, options) {
        if (String(url) !== engine)
          throw new DOMException(
            it`Ars Programmandi avvia soltanto il worker del motore R.`,
            'SecurityError',
          );
        super(confined, { ...options, name: LANG });
        engineWorker = this;
        declinedSites.clear();
        refusedSites.clear();
        this.addEventListener('message', event => {
          if (event.data?.type !== 'lab-r-refused') return;
          event.stopImmediatePropagation();
          if (refusedSites.size < 4)
            refusedSites.add(typeof event.data.site === 'string' ? event.data.site : '');
        });
      }
    };
  }
}
// R contacts a site outside the default list only after the user agrees, one site at a time and until
// the engine restarts. The engine keeps the list; the page explains the refusal and forwards the decision.
function offerSites() {
  const sites = [...refusedSites];
  refusedSites.clear();
  if (!engineWorker || purging) return;
  for (const reported of sites) {
    const site = siteOrigin(reported, location.protocol === 'http:');
    if (!site) {
      log(it`Il motore R ha chiesto un indirizzo che il laboratorio non consente.`, 'info');
      continue;
    }
    if (declinedSites.has(site)) {
      log(it`Sito non autorizzato in questa sessione di R: ${site}.`, 'info');
      continue;
    }
    if (
      !confirm(
        it`Il codice R chiede di contattare ${site}.\n\nChi gestisce quel sito può ricevere ciò che il codice decide di inviare, compresi i file e gli oggetti del progetto aperto. Autorizzare questo sito fino al prossimo riavvio di R?`,
      )
    ) {
      declinedSites.add(site);
      log(it`Sito non autorizzato: ${site}. La scelta vale fino al prossimo riavvio di R.`, 'info');
      continue;
    }
    engineWorker.postMessage({ type: 'lab-r-network', origin: site });
    log(it`Sito autorizzato fino al prossimo riavvio di R: ${site}. Esegui di nuovo il codice.`, 'info');
  }
}
let r = null;
let ready = false;
let busy = false;
let starting = false;
let filesReady = false;
let previewUrl = null;
let downloadUrl = null;
let localFiles = new Map();
let restoredPackages = [];
let installed = [];
let basePackages = new Set();
let plots = [];
let plotIndex = -1;
let history = [];
let historyIndex = 0;
let autosaveTimer;
let saveQueue = Promise.resolve();
let activeTab = 'console';
const errText = e => (e instanceof Error ? e.message : String(e));
function status(s, error = false) {
  if (!error && !purging && saveFailures.size) {
    s = it`Modifiche non salvate nel browser: esporta il progetto. ` + s;
    error = true;
  }
  $('status').textContent = boundedText(s, 4000);
  $('status').dataset.error = String(error);
}
// The kind of message is written, not only coloured.
const LOG_MARK = { error: it`Errore: `, warning: it`Avviso: ` };
function log(text, type = 'stdout') {
  if (purging) return;
  const out = $('console-output');
  const p = document.createElement('div');
  const kind = ['stdout', 'stderr', 'error', 'warning', 'message', 'info', 'command'].includes(type)
    ? type
    : 'stdout';
  p.className = 'log-line log-' + kind;
  p.textContent = (LOG_MARK[kind] ?? '') + boundedText(text);
  out.append(p);
  logChars += p.textContent.length;
  while (out.children.length > MAX_LOG_ROWS || logChars > MAX_OUTPUT) {
    logChars -= out.firstChild.textContent.length;
    out.firstChild.remove();
  }
  out.scrollTop = out.scrollHeight;
}
function startWatch(label) {
  clearTimeout(watchTimer);
  $('watchdog').hidden = true;
  watchTimer = setTimeout(() => {
    if (!purging && (busy || starting)) {
      $('watchdog').textContent =
        label +
        it` dura da oltre 60 secondi. Attendi oppure usa Reset sessione per terminare il runtime ricaricando la pagina. Gli oggetti non esportati andranno persi.`;
      $('watchdog').hidden = false;
    }
  }, WARN_MS);
}
function stopWatch() {
  clearTimeout(watchTimer);
  $('watchdog').hidden = true;
}
function notebookStructureLocked() {
  return purging || busy || starting || projectChanging || notebookRunning;
}
// On an origin shared with other sites R starts only when the user asks: any command that runs code does it.
const canStart = () => !ready && !starting && !purging && initialized && !$('origin-warning').hidden;
async function readyToRun() {
  if (canStart()) await startR();
  return ready;
}
function ui() {
  const locked = notebookStructureLocked();
  document
    .querySelectorAll('[data-ready]')
    .forEach(x => (x.disabled = locked || !ready || x.dataset.unavailable === 'true'));
  if (canStart()) {
    $('run-all').disabled =
      $('run-selection').disabled =
      $('run-slow').disabled =
      $('quick-slow').disabled =
        locked;
  }
  $('run-all').textContent = starting
    ? it`Avvio di R…`
    : canStart()
      ? it`▶ Avvia R ed esegui`
      : it`▶ Esegui tutto`;
  document.querySelectorAll('[data-file]').forEach(x => (x.disabled = locked || !filesReady));
  document.querySelectorAll('[data-notebook-edit]').forEach(x => (x.disabled = locked));
  for (const id of [
    'add-text-cell',
    'add-r-cell',
    'project-select',
    'project-new',
    'project-duplicate',
    'project-rename',
    'project-delete',
  ])
    $(id).disabled = locked;
  $('engine').textContent = purging
    ? it`SESSIONE CHIUSA`
    : starting
      ? it`AVVIO WEBR`
      : busy || notebookRunning
        ? it`R / IN ESECUZIONE`
        : ready
          ? it`● R / ATTIVO`
          : it`R / NON ATTIVO`;
  $('retry').hidden = purging || ready || starting;
  $('notebook-start').hidden = purging || ready;
  $('notebook-start').disabled = locked || !initialized;
  $('notebook-start').textContent = starting ? it`Avvio R…` : it`Avvia R`;
  $('notebook-close').disabled = locked;
  if ($('panel-notebook').hidden === false) {
    $('quick-run').textContent = starting
      ? it`Avvio di R…`
      : canStart()
        ? it`▶ Avvia R ed esegui`
        : it`▶ Esegui notebook`;
    $('quick-run').disabled = locked || (!ready && !canStart());
    if (canStart())
      for (const control of document.querySelectorAll('[data-run-cell]')) control.disabled = locked;
  } else {
    $('quick-run').textContent = starting
      ? it`Avvio di R…`
      : canStart()
        ? it`▶ Avvia R ed esegui`
        : it`▶ Esegui`;
    $('quick-run').disabled = locked || (!ready && !canStart());
  }

  $('reinstall-packages').disabled = locked || !ready || !restoredPackages.length;
  $('purge-data').disabled = !initialized || purging;
  $('session-only').disabled = !initialized || purging || projectChanging || savedElsewhere;
  $('save-elsewhere').hidden = !savedElsewhere || purging;
  $('reset').disabled = purging;
}
// The script told one step at a time, and the line of the editor that it has reached.
let replay = null;
let stepLine = 0;
let stepText = '';
function showTab(tab) {
  activeTab = tab;
  document.body.dataset.tab = tab;
  for (const t of $('tabs').querySelectorAll('[role=tab]')) {
    const active = t.id === 'tab-' + tab;
    t.setAttribute('aria-selected', String(active));
    t.tabIndex = active ? 0 : -1;
    const panel = $(t.getAttribute('aria-controls'));
    panel.hidden = !active && !panel.classList.contains('desktop-console');
  }
}
// Lessons and examples are read when someone looks for them.
$('tabs').addEventListener('click', e => {
  const t = e.target.closest('[role=tab]');
  if (t) showTab(t.id.slice(4));
});
$('tabs').addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  e.preventDefault();
  const tabs = [...$('tabs').querySelectorAll('[role=tab]')];
  const i = tabs.findIndex(t => t.id === 'tab-' + activeTab);
  const n =
    e.key === 'Home'
      ? 0
      : e.key === 'End'
        ? tabs.length - 1
        : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
  showTab(tabs[n].id.slice(4));
  tabs[n].focus();
});
function button(label, fn, requiresR = true) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  if (requiresR) {
    b.dataset.ready = '';
    b.disabled = !ready || busy;
  }
  b.addEventListener('click', fn);
  return b;
}
function empty(parent, message) {
  const p = document.createElement('p');
  p.className = 'empty';
  p.textContent = message;
  parent.replaceChildren(p);
}
function resource(parent, title, detail, actions = []) {
  if (purging) return;
  const row = document.createElement('div');
  const text = document.createElement('div');
  const strong = document.createElement('strong');
  const small = document.createElement('small');
  const tools = document.createElement('div');
  row.className = 'resource-item';
  text.className = 'resource-text';
  tools.className = 'resource-actions';
  strong.textContent = boundedText(title, 1000);
  small.textContent = boundedText(detail, 2000);
  text.append(strong, small);
  tools.append(...actions);
  row.append(text, tools);
  parent.append(row);
}
function dismissDownload() {
  if (downloadUrl) {
    URL.revokeObjectURL(downloadUrl);
    downloadUrl = null;
  }
  $('download-tray').hidden = true;
  $('download-link').removeAttribute('href');
}
$('dismiss-download').onclick = dismissDownload;
function download(data, filename, type = 'application/octet-stream') {
  if (purging) return;
  dismissDownload();
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  downloadUrl = URL.createObjectURL(blob);
  const a = $('download-link');
  a.href = downloadUrl;
  a.download = filename;
  $('download-name').textContent = filename;
  $('download-tray').hidden = false;
  a.click();
}
function syncScroll() {
  placeStepLine();
  $('highlight').scrollTop = editor.scrollTop;
  $('highlight').scrollLeft = editor.scrollLeft;
  $('line-numbers').scrollTop = editor.scrollTop;
}
function cursor() {
  const s = editor.value.slice(0, editor.selectionStart);
  const lines = s.split('\n');
  $('cursor').textContent = it`Riga ${lines.length}, colonna ${lines.at(-1).length + 1}`;
}
function renderEditor() {
  placeStepLine();
  const pre = $('highlight');
  const parts = document.createDocumentFragment();
  const code = editor.value;
  for (const [cls, t] of code.length > 50000 ? [['', code]] : tokenize(code)) {
    if (cls) {
      const span = document.createElement('span');
      span.className = 'r-' + cls;
      span.textContent = t;
      parts.append(span);
    } else {
      parts.append(document.createTextNode(t));
    }
  }
  parts.append(document.createTextNode('\n'));
  pre.replaceChildren(parts);
  $('line-numbers').textContent =
    editor.value
      .split('\n')
      .map((_, i) => String(i + 1).padStart(2, '0'))
      .join('\n') + '\n';
  syncScroll();
  cursor();
}
function writeEmergency(snapshot) {
  if (purging || sessionOnly || projectChanging) return;
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify({ project: activeProject, state: snapshot }));
  } catch {}
}
// The script of a tab just left lives in memory until IndexedDB has written the notebook and tabs. A copy
// written at once, like the one of the active script, survives a page closed before that write ends.
const TAB_KEY = 'lab-r-tab';
function writeTabCopy(left) {
  if (purging || sessionOnly || projectChanging) return;
  const tab = ide.tabs.find(t => t.name === left);
  try {
    if (tab)
      localStorage.setItem(
        TAB_KEY,
        JSON.stringify({ project: activeProject, name: tab.name, code: tab.code }),
      );
  } catch {}
}
function dropTabCopy(copy) {
  try {
    if (copy !== null && localStorage.getItem(TAB_KEY) === copy) localStorage.removeItem(TAB_KEY);
  } catch {}
}
function restoreTabCopy() {
  let copy = null;
  try {
    const text = localStorage.getItem(TAB_KEY);
    if (text && text.length < MAX_SCRIPT * 6 + 100000) copy = JSON.parse(text);
  } catch {}
  const i =
    copy && copy.project === activeProject && copy.name !== activeScript
      ? ide.tabs.findIndex(t => t.name === copy.name)
      : -1;
  if (i < 0) return;
  try {
    const tabs = ide.tabs.slice();
    tabs[i] = { name: copy.name, code: checkScript(String(copy.code)) };
    ide = cleanIde({ ...ide, tabs });
    saveIde();
  } catch {}
}
// Every tab of the laboratory writes to the same local copy. Only one saves: the others work without
// saving until the user moves it there, otherwise the last tab to write would erase the files of the first.
const SAVE_LOCK = 'GeoStat-Lab-R-v1';
const SAVE_REQUEST = 'lab-r-save-request';
let releaseSaving = null;
let savedElsewhere = false;
function takeSaving() {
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
  sessionOnly = savedElsewhere = true;
  clearTimeout(autosaveTimer);
  $('session-only').checked = true;
  ui();
  updateSaveStatus();
  status(message);
}
// Another tab asks to save: write what is pending here, then leave it the lock.
async function yieldSaving() {
  if (!releaseSaving || purging || projectChanging) return;
  const release = releaseSaving;
  releaseSaving = null;
  if (!sessionOnly) {
    persistState();
    saveIde();
    await persistFiles();
  }
  suspendSaving(it`Il salvataggio è passato a un’altra scheda. Qui le nuove modifiche non vengono salvate.`);
  release();
}
window.addEventListener('storage', e => {
  if (e.key === SAVE_REQUEST && e.newValue) yieldSaving();
});
$('save-here').onclick = async () => {
  if (
    purging ||
    projectChanging ||
    busy ||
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
      purging = true;
      location.reload();
      return;
    }
  }
  $('save-here').disabled = false;
  status(it`L’altra scheda sta ancora lavorando. Attendi la fine del calcolo o chiudila, poi riprova.`, true);
};
function snapshotState() {
  return checkedState({ name: scriptName(name.value), code: editor.value, packages: restoredPackages });
}
function updateSaveStatus(message = it`Salvato nel browser`) {
  if (purging) return;
  const labels = { state: 'script', files: 'file', ide: it`notebook e schede` };
  const failed = [...saveFailures.keys()].map(key => labels[key] ?? key).join(', ');
  $('autosave').textContent = failed
    ? it`Modifiche non salvate (` + failed + it`): esporta il progetto`
    : sessionOnly
      ? it`Salvataggio sospeso`
      : pendingSaves
        ? it`Salvataggio in corso…`
        : unsavedFiles.length
          ? it`File non salvati nel browser perché troppo grandi: ` +
            boundedText(unsavedFiles.join(', '), 200)
          : message;
  $('autosave').dataset.error = String(Boolean(failed || (unsavedFiles.length && !sessionOnly)));
}
function reportSaveFailure(key, error, attempt = (saveAttempts.get(key) ?? 0) + 1) {
  if (purging || attempt < (saveAttempts.get(key) ?? 0)) return;
  saveAttempts.set(key, attempt);
  saveFailures.set(key, errText(error));
  updateSaveStatus();
  log(it`Salvataggio locale non riuscito: ` + errText(error) + it`. Esporta il progetto.`, 'warning');
  status(it`Salvataggio locale non riuscito: ` + errText(error), true);
}
function queueLocalSave(key, value) {
  const attempt = (saveAttempts.get(key) ?? 0) + 1;
  saveAttempts.set(key, attempt);
  pendingSaves++;
  updateSaveStatus();
  const operation = saveQueue
    .catch(() => {})
    .then(async () => {
      if (purging || sessionOnly) return false;
      await setLocal(key, value);
      if (purging) return false;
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
function persistState() {
  clearTimeout(autosaveTimer);
  if (purging || sessionOnly) return Promise.resolve(false);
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
function scheduleSave() {
  invalidateRepro();
  clearTimeout(autosaveTimer);
  updateSaveStatus(it`Modifiche locali…`);
  if (purging || sessionOnly || projectChanging) return;
  autosaveTimer = setTimeout(() => {
    persistState();
    saveIde();
  }, 300);
}
function persistFiles() {
  if (purging || sessionOnly) return Promise.resolve(false);
  return queueLocalSave('files', [...localFiles]);
}
function setEditor(code, filename) {
  if (purging) return;
  if (notebookActive) selectSource(false);
  editor.value = checkScript(code);
  name.value = scriptName(filename);
  editor.setSelectionRange(0, 0);
  renderEditor();
  scheduleSave();
}
function replaceEditor(code, filename) {
  openTab(code, filename);
}
editor.addEventListener('input', () => {
  if (editor.value.length > MAX_SCRIPT) editor.value = editor.value.slice(0, MAX_SCRIPT);
  renderEditor();
  scheduleSave();
  try {
    writeEmergency(snapshotState());
  } catch {}
});
editor.addEventListener('scroll', syncScroll);
for (const ev of ['click', 'keyup', 'select', 'focus']) editor.addEventListener(ev, cursor);
name.addEventListener('input', scheduleSave);
window.addEventListener('pagehide', () => {
  try {
    writeEmergency(snapshotState());
  } catch {}
});
function insert(s) {
  if (purging) return;
  if (notebookActive) selectSource(false);
  const a = editor.selectionStart;
  const b = editor.selectionEnd;
  if (editor.value.length - (b - a) + s.length > MAX_SCRIPT) {
    status(it`Limite dello script: 200.000 caratteri.`, true);
    return;
  }
  typeText(s);
}
// Text typed through the browser stays in its undo history; setRangeText() would clear it.
function typeText(s) {
  editor.focus();
  if (document.execCommand(s ? 'insertText' : 'delete', false, s)) return;
  editor.setRangeText(s, editor.selectionStart, editor.selectionEnd, 'end');
  renderEditor();
  scheduleSave();
}
function shiftLines(outdent) {
  if (purging) return;
  const change = indentLines(editor.value, editor.selectionStart, editor.selectionEnd, outdent);
  if (!change) return;
  if (editor.value.length - (change.to - change.from) + change.text.length > MAX_SCRIPT) {
    status(it`Limite dello script: 200.000 caratteri.`, true);
    return;
  }
  editor.setSelectionRange(change.from, change.to);
  typeText(change.text);
  editor.setSelectionRange(change.start, change.end);
  cursor();
}
for (const s of [
  '<-',
  '|>',
  '%>%',
  '$',
  '~',
  '#',
  '(',
  ')',
  '[',
  ']',
  '{',
  '}',
  '==',
  '!=',
  '&',
  '|',
  '^',
  '_',
  '"',
  "'",
  '\\',
  ',',
  ';',
  '  ',
]) {
  const b = button(s === '  ' ? 'Tab' : s, () => insert(s), false);
  b.setAttribute('aria-label', s === '  ' ? it`Tab: inserisci due spazi` : it`Inserisci ` + s);
  b.addEventListener('pointerdown', e => e.preventDefault());
  $('symbols').append(b);
}
for (const [title, code] of Object.entries(EXAMPLES))
  $('examples').append(button(title, () => replaceEditor(code, both('esempio.R', 'example.R')), false));
// Tab indents; after Esc, the next Tab or Shift+Tab moves to another control as everywhere else.
let leaveEditor = false;
editor.addEventListener('keydown', e => {
  if (e.key === 'Shift') return;
  const leaving = leaveEditor;
  leaveEditor = e.key === 'Escape';
  if (e.key === 'Tab' && !leaving && !e.ctrlKey && !e.altKey && !e.metaKey) {
    e.preventDefault();
    if (e.shiftKey) shiftLines(true);
    else if (editor.value.slice(editor.selectionStart, editor.selectionEnd).includes('\n')) shiftLines(false);
    else insert('  ');
  }
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    if (!e.repeat) runSelected();
  }
});
editor.addEventListener('blur', () => {
  leaveEditor = false;
});
$('new-script').onclick = () => replaceEditor(it`# Nuovo script R\n`, it`analisi.R`);
$('save-script').onclick = () => {
  try {
    download(editor.value, scriptName(name.value).split('/').at(-1), 'text/plain;charset=utf-8');
    persistState();
    saveIde();
  } catch (e) {
    status(errText(e), true);
  }
}; // Names of files chosen on the device, in composed form (NFC): macOS can give accented letters as a
// letter followed by a combining mark, which the laboratory would refuse as a different name.
const deviceName = file => String(file.name).normalize('NFC');
$('open-script').onclick = () => $('script-picker').click();
$('script-picker').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  if (RMD_EXT.test(f.name)) {
    importFiles([f]);
    return;
  }
  if (f.size > MAX_SCRIPT * 4) {
    status(it`Script troppo grande.`, true);
    return;
  }
  try {
    replaceEditor(decodeScript(new Uint8Array(await f.arrayBuffer())), scriptName(deviceName(f)));
  } catch (e) {
    status(errText(e), true);
  }
};
// A disabled button loses the focus. Give it back, or to the control that replaced it.
function keepFocus() {
  const from = document.activeElement;
  const key = from?.dataset?.focusKey;
  return () => {
    if (purging || (document.activeElement !== document.body && document.activeElement !== from)) return;
    const target = from?.isConnected
      ? from
      : key && document.querySelector('[data-focus-key="' + CSS.escape(key) + '"]');
    if (target && target !== document.body && !target.disabled) target.focus({ preventScroll: true });
  };
}
async function exclusive(label, fn) {
  const restore = keepFocus();
  if (purging || !ready || busy || starting || projectChanging) {
    status(
      ready ? it`Attendi la conclusione del calcolo o usa Reset sessione.` : it`Il motore R non è pronto.`,
      true,
    );
    return;
  }
  busy = true;
  status(label);
  ui();
  startWatch(label);
  try {
    const result = await fn();
    if (!purging && result !== false) status(it`Sessione R pronta.`);
    return result;
  } catch (e) {
    log(errText(e), 'error');
    if (!purging) status(boundedText(errText(e)), true);
    return false;
  } finally {
    stopWatch();
    busy = false;
    ui();
    restore();
  }
}
// Code of the laboratory finds the functions of R even when the user has defined others with the same
// names, such as paste <- function(...): the enclosure of baseenv() is the empty environment.
const inner = code => `base::local({${code}\n},envir=base::new.env(parent=base::baseenv()))`;
const raw = code => r.evalRRaw(inner(code), 'string[]');
function absPath(path) {
  if (!validPath(path)) throw new Error(it`Percorso di progetto non valido.`);
  return ROOT + '/' + path;
}
async function assertNoLinks(path) {
  const absolute = absPath(path);
  const parts = absolute.split('/').filter(Boolean);
  const ancestors = parts.map((_, i) => '/' + parts.slice(0, i + 1).join('/'));
  const code = `base::local({p<-base::c(${ancestors.map(rQuote).join(',')}); z<-base::Sys.readlink(p); if(base::any(!base::is.na(z)&base::nzchar(z))) base::stop('${it`Collegamenti simbolici non consentiti nei file del progetto`}')})`;
  await r.evalRVoid(code);
}
async function mkdirParent(path) {
  await assertNoLinks(path);
  const dir = absPath(path).split('/').slice(0, -1).join('/');
  await r.evalRVoid(`base::dir.create(${rQuote(dir)}, recursive=TRUE, showWarnings=FALSE)`);
  await assertNoLinks(path);
}
async function writeFile(path, data) {
  checkedSize(data.byteLength);
  await mkdirParent(path);
  await r.FS.writeFile(absPath(path), new Uint8Array(data));
}
async function readFile(path) {
  await assertNoLinks(path);
  const size = await r.evalRNumber(`base::as.numeric(base::file.info(${rQuote(absPath(path))})$size)`);
  checkedSize(size);
  const data = new Uint8Array(await r.FS.readFile(absPath(path)));
  checkedSize(data.length);
  return data;
}
async function listFiles() {
  const list = await raw(
    `base::local({p<-base::list.files(${rQuote(ROOT)},recursive=TRUE,all.files=TRUE,include.dirs=FALSE,no..=TRUE); if(base::length(p)>${MAX_ENTRIES}) base::stop('${it`Troppi file nella cartella di progetto`}'); p})`,
  );
  if (!Array.isArray(list) || list.length > MAX_ENTRIES)
    throw new Error(it`Troppi file nella cartella di progetto.`);
  return list.filter(userPath);
}
function formatSize(bytes) {
  return bytes < 1024
    ? `${bytes} B`
    : bytes < 1048576
      ? `${(bytes / 1024).toFixed(1)} KiB`
      : `${(bytes / 1048576).toFixed(1)} MiB`;
}
async function fileEntries() {
  if (!ready) return [...localFiles].map(([f, d]) => [f, d.length]);
  const names = await listFiles();
  if (!names.length) return [];
  const sizes = await raw(
    `base::local({p<-base::c(${names.map(rQuote).join(',')}); z<-base::file.info(base::file.path(${rQuote(ROOT)},p))$size; base::ifelse(base::is.na(z),'?',base::as.character(z))})`,
  );
  if (!Array.isArray(sizes) || sizes.length !== names.length) throw new Error(it`Elenco file incoerente.`);
  return names.map((f, i) => [f, Number(sizes[i])]);
}
async function fileBytes(f) {
  if (!userPath(f)) throw new Error(it`Percorso riservato o non valido.`);
  if (ready) return await readFile(f);
  const data = localFiles.get(f);
  if (!data) throw new Error(it`File non disponibile.`);
  checkedSize(data.length);
  return new Uint8Array(data);
}
async function fileOperation(label, fn) {
  if (purging || !filesReady || busy || starting || projectChanging || notebookRunning) return;
  const restore = keepFocus();
  busy = true;
  status(label);
  ui();
  startWatch(label);
  try {
    await fn();
    if (!purging)
      status(ready ? it`Sessione R pronta.` : it`File locali disponibili. R non è ancora attivo.`);
  } catch (e) {
    log(errText(e), 'error');
    if (!purging) status(boundedText(errText(e)), true);
  } finally {
    stopWatch();
    busy = false;
    ui();
    restore();
  }
}
function fileButton(label, fn) {
  const b = button(label, fn, false);
  b.dataset.file = '';
  b.disabled = !filesReady || busy || starting;
  return b;
}
function closeFilePreview() {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }
  $('file-preview').hidden = true;
  $('file-preview-body').replaceChildren();
}
$('close-file-preview').onclick = closeFilePreview;
function showRmdSource(host, bytes) {
  // If a valid text file exceeds the notebook limits it remains readable in pages.
  let source;
  try {
    source = notebookText(bytes);
  } catch {
    host.textContent = it`Codifica non riconosciuta. Esporta il documento in UTF-8 e ricaricalo.`;
    return;
  }
  const pageSize = 100000;
  const pre = document.createElement('pre');
  if (source.length <= pageSize) {
    pre.textContent = source;
    host.append(pre);
    return;
  }
  let offset = 0;
  const count = document.createElement('span');
  const pages = Math.ceil(source.length / pageSize);
  const prev = button(it`← Precedente`, () => draw(offset - 1), false);
  const next = button(it`Successiva →`, () => draw(offset + 1), false);
  function boundary(i) {
    const index = Math.min(i * pageSize, source.length);
    return index > 0 && /[\udc00-\udfff]/.test(source.charAt(index)) ? index - 1 : index;
  }
  function draw(i) {
    offset = Math.min(pages - 1, Math.max(0, i));
    prev.disabled = !offset;
    next.disabled = offset === pages - 1;
    count.textContent = ' ' + (offset + 1) + ' / ' + pages + ' ';
    pre.textContent = source.slice(boundary(offset), boundary(offset + 1));
    pre.scrollTop = 0;
    host.scrollTop = 0;
  }
  host.append(prev, count, next, pre);
  draw(0);
}
async function viewFile(f, size) {
  closeFilePreview();
  const body = $('file-preview-body');
  $('file-preview-title').textContent = f;
  checkedSize(size);
  const ext = f.split('.').at(-1).toLowerCase();
  if (RMD_EXT.test(f)) {
    body.append(
      fileButton(it`Apri nel Notebook`, () =>
        fileOperation(it`Apertura notebook…`, () => openProjectDocument(f)),
      ),
    );
    showRmdSource(body, await fileBytes(f));
  } else if (
    [
      'csv',
      'tsv',
      'txt',
      'r',
      'json',
      'md',
      'log',
      'xml',
      'yaml',
      'yml',
      'html',
      'htm',
      'svg',
      'tex',
      'sql',
      'js',
      'css',
      'ini',
    ].includes(ext)
  ) {
    const pre = document.createElement('pre');
    pre.textContent = textPreview(f, await fileBytes(f));
    body.append(pre);
  } else {
    const p = document.createElement('p');
    p.textContent = it`Anteprima binaria disattivata per sicurezza. Scarica il file e aprilo con un’applicazione fidata, oppure leggilo in R.`;
    body.append(p);
  }
  $('file-preview').hidden = false;
}
async function refreshFiles() {
  invalidateRepro();
  const list = $('file-list');
  const entries = await fileEntries();
  refreshExplorer(entries);
  refreshDocumentChoices(entries);
  list.replaceChildren();
  $('file-summary').textContent =
    `${entries.length} file · ${formatSize(entries.reduce((n, [, size]) => n + (Number.isFinite(size) ? size : 0), 0))} · ${ready ? it`cartella R /lab-r` : it`archivio locale in attesa di R`}`;
  if (!entries.length) {
    empty(list, it`Nessun file. Carica un dataset o salva lo script.`);
    return;
  }
  for (const [f, size] of entries) {
    const actions = [
      fileButton(it`Anteprima`, () => fileOperation(it`Lettura anteprima…`, () => viewFile(f, size))),
      fileButton(it`↓ Scarica`, () =>
        fileOperation(it`Download file…`, async () => {
          checkedSize(size);
          download(await fileBytes(f), f.split('/').at(-1));
        }),
      ),
    ];
    if (/\.r$/i.test(f))
      actions.unshift(
        fileButton(it`Apri .R`, () =>
          fileOperation(it`Apertura script…`, async () => {
            checkedSize(size, MAX_SCRIPT * 4);
            replaceEditor(decodeScript(await fileBytes(f)), f);
          }),
        ),
      );
    if (RMD_EXT.test(f))
      actions.unshift(
        fileButton(it`Apri notebook`, () =>
          fileOperation(it`Apertura notebook…`, () => openProjectDocument(f, true)),
        ),
      );
    actions.push(
      fileButton(it`Percorso R`, () => insert(rQuote(absPath(f)))),
      fileButton(it`Elimina`, () => {
        if (confirm(it`Eliminare ` + f + it` dal progetto?`))
          fileOperation(it`Eliminazione file…`, async () => {
            if (ready) {
              await assertNoLinks(f);
              await r.evalRVoid(`base::unlink(${rQuote(absPath(f))})`);
            }
            localFiles.delete(f);
            closeFilePreview();
            await persistFiles();
            await refreshFiles();
          });
      }),
    );
    resource(list, f, Number.isFinite(size) ? formatSize(size) : 'File', actions);
    if (RMD_EXT.test(f) && !purging) {
      const label = list.lastElementChild.querySelector('strong');
      const open = fileButton(f, () => selectNotebook(f));
      open.className = 'open-file-name';
      label.replaceChildren(open);
    }
  }
  applyFileFilter();
}
async function putLocalFile(n, data) {
  if (purging || !userPath(n)) throw new Error(it`Percorso non consentito.`);
  checkedSize(data.byteLength);
  const existing = await fileEntries();
  checkedTree([...new Set([...existing.map(([p]) => p), ...localFiles.keys(), n])]);
  const total = [...localFiles].reduce((s, [f, d]) => s + (f === n ? 0 : d.length), data.length);
  const runtimeTotal = existing.reduce(
    (s, [f, d]) => s + (f === n ? 0 : checkedSize(d, MAX_PROJECT)),
    data.length,
  );
  if (total > MAX_PROJECT || runtimeTotal > MAX_PROJECT)
    throw new Error(it`Limite archivio locale (96 MiB) raggiunto.`);
  if (ready) await writeFile(n, data);
  if (purging) throw new Error(it`Sessione chiusa.`);
  localFiles.set(n, data);
}
async function saveActiveToProject() {
  const n = scriptName(name.value);
  const data = enc.encode(checkScript(editor.value));
  if (data.length > MAX_FILE) throw new Error(it`Script troppo grande.`);
  await putLocalFile(n, data);
  await persistFiles();
  return n;
}
$('save-to-project').onclick = () =>
  fileOperation(it`Salvataggio dello script…`, async () => {
    const n = scriptName(name.value);
    if ((await fileEntries()).some(([f]) => f === n) && !confirm(it`Sovrascrivere ` + n + '?')) return;
    await saveActiveToProject();
    await refreshFiles();
  });
$('refresh-files').onclick = () => fileOperation(it`Aggiornamento file…`, refreshFiles);
for (const id of ['import-files', 'import-files-2']) $(id).onclick = () => $('file-picker').click();
// R Markdown is a source document. The inspector (files, plots, console)
// can change independently and must never hide or replace the active lesson.
let notebookActive = false;
let projectPaths = [];
let documentPaths = [];
let pendingFolder = '';
function hasNotebook(path) {
  return ide.doc?.name === path || (ide.drafts ?? []).some(d => d.doc?.name === path);
}
function showDocument() {
  if (document.body.dataset.focus === 'results') toggleFocus('results');
  selectSource(true);
  document.querySelector('.source-panel').scrollIntoView({ block: 'start' });
  if (ide.doc) $('rmd-title').focus({ preventScroll: true });
  else $('open-rmd').focus({ preventScroll: true });
}
function selectSource(notebook) {
  notebookActive = notebook;
  syncDocumentView();
  updateWorkbenchLayout();
  ui();
  const current = $('document-tabs').querySelector('[aria-current=true]');
  if (current) {
    const row = $('document-tabs');
    row.scrollLeft += current.getBoundingClientRect().left - row.getBoundingClientRect().left - 10;
  }
}
function syncDocumentView() {
  document.body.dataset.rmd = String(notebookActive);
  $('source-title').textContent = notebookActive ? '01 / Notebook' : it`01 / Editor R`;
  $('script-view').hidden = notebookActive;
  document.querySelector('.filename-label').hidden = notebookActive;
  $('panel-notebook').hidden = !notebookActive;
  $('notebook-close').hidden = !notebookActive || !ide.doc;
  $('notebook-width').hidden = !notebookActive;
  $('notebook-width').textContent =
    document.body.dataset.focus === 'editor' ? it`Mostra pannelli` : it`Allarga`;
  $('quick-notebook').setAttribute('aria-pressed', String(notebookActive));
  $('quick-editor').setAttribute('aria-pressed', String(!notebookActive));
  $('tab-notebook').setAttribute('aria-pressed', String(notebookActive));
  if (!notebookActive) $('quick-run').textContent = it`▶ Esegui`;
  $('run-all').textContent = notebookActive ? it`▶ Esegui notebook` : it`▶ Esegui tutto`;
  $('quick-line').hidden =
    $('run-selection').hidden =
    $('quick-slow').hidden =
    $('run-slow').hidden =
      notebookActive;
  for (const b of $('script-tabs').children)
    b.setAttribute('aria-current', String(!notebookActive && b.textContent === activeScript));
  for (const b of $('notebook-tabs').children)
    b.setAttribute('aria-current', String(notebookActive && b.dataset.path === (ide.doc?.name ?? '')));
  for (const b of $('explorer-files').querySelectorAll('[data-path]'))
    b.setAttribute('aria-current', String(notebookActive && b.dataset.path === ide.doc?.name));
}
function selectNotebook(path) {
  if (path === ide.doc?.name) {
    showDocument();
    return;
  }
  return fileOperation(it`Apertura notebook…`, () => openProjectDocument(path));
}
function goNotebook() {
  if (ide.doc || ide.cells.length || !documentPaths.length) return showDocument();
  return selectNotebook(documentPaths[0]);
}
async function resumeNotebook() {
  const requested = new URLSearchParams(location.search).get('notebook') === '1';
  if (ide.doc) {
    editProse(false);
    extraTools(false);
    showDocument();
    return;
  }
  if (documentPaths.length && (!ide.cells.length || requested)) {
    try {
      await openProjectDocument(documentPaths[0]);
    } catch (e) {
      log(errText(e), 'warning');
      status(errText(e), true);
    }
  } else if (requested || ide.cells.length) {
    showDocument();
  }
}
function refreshDocumentChoices(entries) {
  projectPaths = entries.map(([path]) => path);
  renderDocumentChoices();
}
function renderDocumentChoices() {
  const paths = new Set(projectPaths.filter(path => RMD_EXT.test(path)));
  for (const draft of [...(ide.drafts ?? []), ide]) if (draft.doc) paths.add(draft.doc.name);
  documentPaths = [...paths].sort((a, b) => a.localeCompare(b, 'it', { numeric: true }));
  const select = $('rmd-files');
  const tabs = $('notebook-tabs');
  tabs.replaceChildren();
  select.replaceChildren(new Option(it`Scegli un notebook`, ''));
  // Keep the entire project available in the picker. Limit the width and
  // number of shortcuts in the source strip for very large projects.
  const shortcuts = new Set(documentPaths.slice(0, 24));
  if (ide.doc) shortcuts.add(ide.doc.name);
  for (const path of documentPaths) {
    select.append(new Option(path, path));
    if (!shortcuts.has(path)) continue;
    const b = fileButton(path.split('/').at(-1), () => selectNotebook(path));
    b.title = path;
    b.dataset.path = path;
    tabs.append(b);
  }
  if ((!ide.doc && ide.cells.length) || (ide.drafts ?? []).some(d => !d.doc)) {
    const classic = fileButton(it`Notebook senza titolo`, () =>
      fileOperation(it`Apertura notebook…`, () => {
        ide = switchNotebook(ide, null);
        displayNotebook();
      }),
    );
    classic.dataset.path = '';
    tabs.append(classic);
  }
  select.value = ide.doc?.name ?? '';
  $('rmd-choice').hidden = !documentPaths.length;
  syncDocumentView();
  checkNotebookData();
}
// CSV paths in R Markdown are relative to the document, not the top of
// the webR project. Reading a notebook must never execute R or move files.
const isCsv = name => /\.csv$/i.test(name);
const leafName = path => path.split('/').at(-1);
function notebookFolder() {
  const path = ide.doc?.name ?? '';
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
function csvPlan() {
  const folder = notebookFolder();
  const refs = new Set(csvReferences(ide.cells));
  for (const cell of ide.cells) {
    const path = missingCsvError(cell);
    if (path) refs.add(path);
  }
  const paths = [...refs].filter(p => userPath(folder + p));
  return { folder, paths, missing: paths.filter(path => !projectPaths.includes(folder + path)) };
}
function csvDestination(name, plan, target) {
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
function reportCsv(paths) {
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

// An old webR error remains as output until the student explicitly retries
// the chunk. Offer the correction in place, including after a page reload.
function showCsvRecovery(plan) {
  const host = $('notebook-cells');
  for (const row of host.querySelectorAll('.csv-recovery')) row.remove();
  for (const [index, cell] of ide.cells.entries()) {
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
function checkNotebookData() {
  const plan = csvPlan();
  const { folder, missing } = plan;
  const code = ide.cells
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
      pendingFolder = folder + dir + '/';
      $('folder-picker').click();
    };
  }
  showCsvRecovery(plan);
}
function editProse(edit) {
  $('panel-notebook').dataset.edit = String(edit);
  $('notebook-edit').textContent = edit ? it`Lettura` : it`Modifica testo`;
  $('notebook-edit').setAttribute('aria-pressed', String(edit));
  if (!edit && ide.doc)
    for (const ta of $('notebook-cells').querySelectorAll('[data-type=text] textarea')) ta.hidden = true;
}
function extraTools(show) {
  $('extra-tools').hidden = !show;
  $('notebook-more').setAttribute('aria-expanded', String(show));
  $('panel-notebook').dataset.more = String(show);
}
function displayNotebook() {
  $('notebook-progress').hidden = true;
  editProse(false);
  extraTools(!ide.doc);
  renderNotebook();
  renderDocumentChoices();
  showDocument();
  saveIde();
}
$('notebook-more').onclick = () => extraTools($('extra-tools').hidden);
$('notebook-edit').onclick = () => {
  const edit = $('panel-notebook').dataset.edit !== 'true';
  editProse(edit);
  if (!edit) renderNotebook();
};
$('notebook-width').onclick = () => {
  toggleFocus('editor');
  showDocument();
};
$('notebook-close').onclick = () => {
  if (notebookStructureLocked() || !ide.doc) return;
  if (
    !confirm(
      it`Chiudere ` +
        ide.doc.name +
        it`? Le modifiche non salvate nel file e i risultati della scheda andranno persi.`,
    )
  )
    return;
  const drafts = [...(ide.drafts ?? [])];
  const last = drafts.pop();
  ide = cleanIde({ ...ide, doc: last?.doc, cells: last?.cells ?? [], drafts });
  if (last) {
    displayNotebook();
  } else {
    renderNotebook();
    renderDocumentChoices();
    selectSource(false);
    saveIde();
  }
};
$('quick-open-rmd').onclick = () => $('rmd-picker').click();
$('tab-notebook').onclick = goNotebook;

// Keep text distinct from R scripts: the document limit and the encodings differ.
function notebookText(bytes) {
  const encoding =
    bytes[0] === 255 && bytes[1] === 254
      ? 'utf-16le'
      : bytes[0] === 254 && bytes[1] === 255
        ? 'utf-16be'
        : 'utf-8';
  let text;
  try {
    text = new TextDecoder(encoding, { fatal: true }).decode(bytes);
  } catch {
    if (encoding !== 'utf-8' || (bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191))
      throw Error(it`Codifica non valida. Esporta il documento in UTF-8.`);
    text = new TextDecoder('windows-1252').decode(bytes);
  }
  if (text.includes('\0')) throw Error(it`Il documento deve contenere testo.`);
  return text;
}
async function openProjectDocument(path, reload = false) {
  if (!reload && hasNotebook(path)) {
    if (ide.doc?.name === path) return showDocument();
    ide = switchNotebook(ide, path);
    displayNotebook();
    return;
  }
  if (!userPath(path) || !RMD_EXT.test(path)) throw Error(it`Scegli un file .Rmd o .qmd.`);
  const bytes = await fileBytes(path);
  if (purging) return;
  try {
    openNotebook(notebookText(bytes), path);
  } catch (error) {
    $('quick-files').click();
    closeFilePreview();
    $('file-preview-title').textContent = path;
    const message = document.createElement('p');
    message.textContent = it`Documento conservato nei file del progetto. ` + errText(error);
    $('file-preview-body').append(message);
    showRmdSource($('file-preview-body'), bytes);
    $('file-preview').hidden = false;
    $('file-preview').scrollIntoView({ block: 'center' });
    throw error;
  } finally {
    $('rmd-files').value = ide.doc?.name || '';
  }
}
$('rmd-files').onchange = e => {
  const path = e.target.value;
  if (path) selectNotebook(path);
  else $('rmd-files').value = ide.doc?.name ?? '';
};
$('open-notebook-file').onclick = () => $('rmd-picker').click();
for (const id of ['import-folder', 'notebook-folder'])
  $(id).onclick = () => {
    pendingFolder = '';
    $('folder-picker').click();
  };
$('notebook-start').onclick = () => $('retry').click();
function importFiles(files, folder = false, csvTargetPath = '') {
  const destination = folder ? pendingFolder : '';
  pendingFolder = '';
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
$('download-files').onclick = () =>
  fileOperation(it`Preparazione archivio file…`, async () => {
    let total = 0;
    const items = [];
    for (const [f, size] of await fileEntries()) {
      checkedSize(size);
      if (total + size > MAX_PROJECT)
        throw new Error(it`Archivio troppo grande: scarica i file singolarmente.`);
      const d = await fileBytes(f);
      total += d.length;
      if (d.length > MAX_FILE || total > MAX_PROJECT) throw new Error(it`Archivio troppo grande.`);
      items.push([f, d]);
    }
    if (!items.length) throw new Error(it`Nessun file da scaricare.`);
    download(makeZip(items), 'ars-programmandi-r-file.zip');
  });
async function refreshEnv() {
  const el = $('env-list');
  el.replaceChildren();
  const rows = await raw(
    `local({n<-utils::head(base::ls(envir=.GlobalEnv,all.names=FALSE),500L); if(!length(n)) character() else unlist(lapply(n,function(k){x<-get(k,envir=.GlobalEnv); c(k,paste(class(x),collapse='/'),if(is.null(dim(x))) paste0('length = ',length(x)) else paste(dim(x),collapse=' × '), if(is.data.frame(x)||is.matrix(x)||is.atomic(x)) 'TRUE' else 'FALSE')}),use.names=FALSE)})`,
  );
  if (!Array.isArray(rows) || rows.length > 2000 || rows.length % 4)
    throw new Error(it`Elenco oggetti non valido.`);
  if (!rows.length) {
    empty(el, it`Nessun oggetto in .GlobalEnv. Esegui uno script.`);
    return;
  }
  for (let i = 0; i < rows.length; i += 4) {
    const n = rows[i];
    const actions =
      rows[i + 3] === 'TRUE'
        ? [
            button(it`Visualizza`, () =>
              exclusive(it`Anteprima oggetto…`, async () => {
                await viewObject(n);
              }),
            ),
          ]
        : [];
    resource(el, n, rows[i + 1] + ' · ' + rows[i + 2], actions);
  }
}

async function viewObject(n) {
  const previousName = viewerName;
  const previousOptions = viewerOptions;
  viewerName = n;
  viewerOptions = { page: 0, columnPage: 0, sort: 0, ascending: true, query: '' };
  try {
    await loadDataPage();
  } catch (e) {
    viewerName = previousName;
    viewerOptions = previousOptions;
    throw e;
  }
  $('viewer-filter').value = '';
  $('data-viewer').hidden = false;
  showTab('env');
}
async function loadDataPage() {
  const page = parseDataPage(await raw(dataPageExpression(viewerName, viewerOptions)));
  viewerData = page;
  viewerOptions.page = page.page;
  viewerOptions.columnPage = page.columnPage;
  viewerRows = page.rows;
  viewerHead = page.head;
  $('viewer-title').textContent = viewerName;
  drawViewer();
}
$('close-viewer').onclick = () => ($('data-viewer').hidden = true);
$('refresh-env').onclick = () => exclusive(it`Aggiornamento oggetti…`, refreshEnv);
async function refreshPackages(force = false) {
  const a = await raw(
    `local({x<-utils::installed.packages(noCache=${force ? 'TRUE' : 'FALSE'}); x<-utils::head(x[!duplicated(x[,'Package']),,drop=FALSE],500L); as.character(t(cbind(x[,'Package'],x[,'Version'],ifelse(x[,'Package'] %in% .packages(),'caricato','installato'))))})`,
  );
  if (!Array.isArray(a) || a.length > MAX_PACKAGES * 3 || a.length % 3)
    throw new Error(it`Elenco pacchetti non valido.`);
  installed = [];
  for (let i = 0; i < a.length; i += 3) {
    if (validPackage(a[i]))
      installed.push({
        name: a[i],
        version: boundedText(a[i + 1], 100),
        state: a[i + 2] === 'caricato' ? 'caricato' : 'installato',
      });
  }
  restoredPackages = [
    ...new Set([...restoredPackages, ...installed.map(p => p.name).filter(n => !basePackages.has(n))]),
  ].slice(0, MAX_PACKAGES);
  renderPackages();
  renderCatalog();
}
function renderPackages() {
  const list = $('package-list');
  const q = $('package-filter').value.trim().toLowerCase();
  list.replaceChildren();
  const found = installed
    .filter(p => p.name.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (!found.length) {
    empty(list, it`Nessun pacchetto corrispondente.`);
    return;
  }
  for (const p of found)
    resource(
      list,
      p.name,
      `${p.version} · ${word(p.state)}`,
      p.state === 'caricato' ? [] : [button(it`Carica`, () => execute(`library(${rQuote(p.name)})`))],
    );
}
$('package-filter').oninput = renderPackages;
$('refresh-packages').onclick = () => exclusive(it`Aggiornamento pacchetti…`, () => refreshPackages(true));
async function install(names) {
  names = checkedPackages(names);
  const missing = names.filter(n => !installed.some(p => p.name === n));
  if (missing.length) {
    log(it`Installazione: ` + missing.join(', '), 'info');
    if (libraryCacheActive && !sessionOnly)
      await r.evalRVoid(
        `webr::install(base::c(${missing.map(rQuote).join(',')}),lib=${rQuote(LIBRARY_CACHE)},mount=FALSE)`,
      );
    else await r.installPackages(missing);
    await refreshPackages();
    const absent = missing.filter(n => !installed.some(p => p.name === n));
    if (absent.length) throw new Error(it`Non installati o non disponibili per WebR: ` + absent.join(', '));
  } else {
    log(it`Pacchetti già installati.`, 'info');
  }
  await persistState();
}
$('package-form').onsubmit = e => {
  e.preventDefault();
  try {
    const names = packageNames($('package-name').value);
    exclusive(it`Download e installazione dei pacchetti…`, () => install(names));
  } catch (e) {
    status(errText(e), true);
  }
};
$('reinstall-packages').onclick = () =>
  exclusive(it`Ripristino pacchetti compatibili…`, () => install(restoredPackages));
$('help-form').onsubmit = e => {
  e.preventDefault();
  const topic = $('help-topic').value.trim().slice(0, 200);
  exclusive(it`Ricerca documentazione R…`, async () => {
    $('help-output').textContent = boundedText(
      await r.evalRString(
        inner(
          `h<-utils::help((${rQuote(topic)}),try.all.packages=TRUE); if(!length(h)) '${it`Argomento non trovato nei pacchetti installati.`}' else paste(utils::capture.output(tools::Rd2txt(utils:::.getHelpFile(h[1]),options=list(underline_titles=FALSE))),collapse='\\n')`,
        ),
      ),
      100000,
    );
  });
};
function renderPlot() {
  const el = $('plot-container');
  if (plotIndex < 0 || !plots.length) {
    empty(el, it`Nessun grafico. Prova hist(rnorm(100)).`);
  } else {
    el.replaceChildren(plots[plotIndex]);
  }
  $('plot-count').textContent = `${plotIndex + 1} / ${plots.length}`;
  $('prev-plot').disabled = plotIndex <= 0;
  $('next-plot').disabled = plotIndex >= plots.length - 1;
  $('save-plot').disabled = plotIndex < 0;
  $('expand-plot').disabled = plotIndex < 0;
}
// The plot that the next statement of the console can go on drawing: a canvas of the gallery.
let openPlot = null;
// After «Svuota» the next statement starts from an empty page.
function plotsCleared() {
  if (ready && !busy) r.evalRVoid('base::getOption("lab.grafici")$dimentica()').catch(() => {});
}
const parses = async code =>
  (
    await raw(`as.character(!inherits(tryCatch(parse(text=${rQuote(code)}),error=function(e) e),'error'))`)
  )[0] === 'TRUE';
function drawn(img) {
  const c = document.createElement('canvas');
  const scale = Math.min(1, profile().width / Math.max(img.width, img.height));
  c.width = Math.max(1, Math.round(img.width * scale));
  c.height = Math.max(1, Math.round(img.height * scale));
  c.setAttribute('aria-label', it`Grafico prodotto da R`);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}
// The first image is the last plot drawn again, with what the statement added: it takes its place.
function continuePlot([first, ...others]) {
  if (!openPlot || !plotAllowed(first.width, first.height)) {
    first.close?.();
    return others;
  }
  const next = drawn(first);
  const pixels = canvas =>
    new Uint32Array(canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.buffer);
  first.close?.();
  const a = pixels(next);
  const b = next.width === openPlot.width && next.height === openPlot.height ? pixels(openPlot) : null;
  if (b && a.every((value, i) => value === b[i])) return others;
  const at = plots.indexOf(openPlot);
  plotPixels += next.width * next.height - openPlot.width * openPlot.height;
  openPlot.width = openPlot.height = 0;
  plots[at] = openPlot = next;
  plotIndex = at;
  renderPlot();
  log(it`Grafico aggiornato: si trova nella scheda Grafici.`, 'info');
  return others;
}
// A figure of a notebook is stored with the document: a smaller copy, enough for the width of the page.
function figureData(c) {
  const small = document.createElement('canvas');
  const scale = Math.min(1, 760 / c.width);
  small.width = Math.round(c.width * scale);
  small.height = Math.round(c.height * scale);
  const pen = small.getContext('2d');
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(c, 0, 0, small.width, small.height);
  return small.toDataURL('image/png');
}
function addPlots(images, keepFigures = false) {
  const figures = [];
  if (purging) {
    for (const img of images ?? []) img.close?.();
    return;
  }
  let count = 0;
  for (const img of images ?? []) {
    try {
      if (count >= MAX_PLOTS || !plotAllowed(img.width, img.height)) continue;
      const c = drawn(img);
      if (keepFigures) figures.push(figureData(c));
      plots.push(c);
      plotPixels += c.width * c.height;
      count++;
      while (plots.length > profile().plots || plotPixels > profile().pixels) {
        const old = plots.shift();
        plotPixels -= old.width * old.height;
        old.width = old.height = 0;
      }
    } finally {
      img.close?.();
    }
  }
  if (count) {
    plotIndex = plots.length - 1;
    renderPlot();
    const kept = Math.min(count, plots.length);
    log(
      count === 1
        ? it`Un grafico: si trova nella scheda Grafici.`
        : kept === count
          ? it`${count} grafici: si trovano nella scheda Grafici.`
          : it`${count} grafici: la scheda Grafici conserva gli ultimi ${kept}. Il profilo Avanzato, nelle preferenze, ne conserva di più.`,
      'info',
    );
  }
  if ((images?.length ?? 0) > count) log(it`Alcuni grafici superano i limiti di visualizzazione.`, 'warning');
  return figures;
}
$('prev-plot').onclick = () => {
  plotIndex = Math.max(0, plotIndex - 1);
  renderPlot();
};
$('next-plot').onclick = () => {
  plotIndex = Math.min(plots.length - 1, plotIndex + 1);
  renderPlot();
};
$('clear-plots').onclick = () => {
  for (const c of plots) c.width = c.height = 0;
  plots = [];
  plotPixels = 0;
  plotIndex = -1;
  openPlot = null;
  plotsCleared();
  renderPlot();
};
$('save-plot').onclick = () =>
  plots[plotIndex]?.toBlob(blob => {
    if (blob) download(blob, `${both('grafico', 'plot')}-${plotIndex + 1}.png`);
  }, 'image/png');
$('clear-console').onclick = () => {
  $('console-output').replaceChildren();
  logChars = 0;
};
async function conditionMessage(data) {
  if (typeof data === 'string') return data;
  try {
    const m = await data.get('message');
    const js = await m.toJs();
    return (js.values ?? []).join(' ');
  } catch {
    return String(data);
  }
}
// ?mean and help(mean) open the documentation panel: R would send the page to a pager it does not have here.
const HELP_CALL = /^\s*(?:\?\s*|help\(\s*)["'`]?([A-Za-z.][\w.]*)["'`]?\s*\)?\s*$/;
// Text of a cell after a run: the output first and the error last, as in the console; the error is never cut.
function resultText(captured, error, limit = 12000) {
  // Beyond the limit the middle is left out: the end holds the results.
  const cut = (text, max) => {
    const end = Math.min(3000, max >> 1);
    const mark = '\n[…]\n';
    return text.length <= max
      ? text
      : text.slice(0, Math.max(0, max - end - mark.length)) + mark + text.slice(-end);
  };
  if (error === null) return cut(captured.join('\n'), limit);
  const last = LOG_MARK.error + error;
  const before = cut(captured.join('\n'), Math.max(20, limit - last.length - 1));
  return before ? before + '\n' + last : last;
}
// Each panel is updated on its own: one that fails must not stop the others, nor the saving.
async function refreshAfterRun() {
  const step = async (label, action) => {
    try {
      await action();
    } catch (e) {
      log(label + it`: aggiornamento non riuscito. ` + errText(e), 'warning');
    }
  };
  if (ide.profile !== 'lite') await step(it`Oggetti in memoria`, refreshEnv);
  if (viewerName && !$('data-viewer').hidden)
    try {
      await loadDataPage();
    } catch {
      $('data-viewer').hidden = true;
      viewerName = '';
      viewerData = null;
    }
  await step('File', refreshFiles);
  await step(it`Pacchetti`, refreshPackages);
  if (!sessionOnly && ide.profile !== 'lite') await step(it`Salvataggio dei file`, checkpointFiles);
  await persistState();
  await saveIde();
}
// Files changed by the last run: read again only when size or time differ, then saved. A file beyond the
// limits stays in the session and is reported; the others are saved all the same.
let fileStamps = new Map();
let unsavedFiles = [];
async function checkpointFiles() {
  const rows = await raw(
    `p<-list.files(${rQuote(ROOT)},recursive=TRUE,all.files=TRUE,no..=TRUE);if(length(p)>${MAX_ENTRIES})stop('${it`Troppi file nella cartella di progetto`}');z<-file.info(file.path(${rQuote(ROOT)},p),extra_cols=FALSE);as.character(rbind(p,sprintf('%.0f',z$size),sprintf('%.6f/%.6f',as.numeric(z$mtime),as.numeric(z$ctime))))`,
  );
  const next = new Map();
  const stamps = new Map();
  const skipped = [];
  let changed = saveFailures.has('files');
  let total = 0;
  const keep = (path, bytes) => {
    next.set(path, bytes);
    total += bytes.length;
  };
  for (let i = 0; i < rows.length; i += 3) {
    const path = rows[i];
    const size = Number(rows[i + 1]);
    const stamp = rows[i + 1] + '/' + rows[i + 2];
    const saved = localFiles.get(path);
    if (!userPath(path)) continue;
    if (!(size <= MAX_FILE && total + size <= MAX_PROJECT)) {
      skipped.push(path);
      if (saved && total + saved.length <= MAX_PROJECT) keep(path, saved);
      continue;
    }
    if (saved?.length === size && fileStamps.get(path) === stamp) {
      keep(path, saved);
    } else {
      keep(path, await fileBytes(path));
      changed = true;
    }
    stamps.set(path, stamp);
  }
  fileStamps = stamps;
  if (skipped.some(path => !unsavedFiles.includes(path)))
    log(
      it`File non salvati nel browser, oltre 32 MiB ciascuno o 96 MiB in tutto: ` +
        skipped.join(', ') +
        it`. Restano disponibili fino alla chiusura della pagina: scaricali dal pannello File.`,
      'warning',
    );
  unsavedFiles = skipped;
  if (changed || next.size !== localFiles.size) {
    localFiles = checkLocalFiles([...next]);
    await persistFiles();
  }
  updateSaveStatus();
}
async function execute(code, opts = {}) {
  if (purging || projectChanging || (notebookRunning && !opts.notebook) || !code.trim()) return;
  try {
    checkScript(code);
  } catch (e) {
    status(errText(e), true);
    return;
  }
  const hidden = bidiControls(code);
  if (
    hidden.length &&
    !confirm(
      it`Il codice contiene caratteri invisibili di direzione del testo (${hidden.join(', ')}), che possono farlo apparire diverso da ciò che viene eseguito. Eseguirlo comunque?`,
    )
  ) {
    const note = it`Esecuzione annullata: il codice contiene caratteri di direzione del testo (${hidden.join(', ')}).`;
    status(note, true);
    opts.onResult?.(note, false, []);
    return;
  }
  const topic = opts.onResult ? undefined : HELP_CALL.exec(code)?.[1];
  if (topic && ready && !busy) {
    log('> ' + code.trim(), 'command');
    $('help-topic').value = topic;
    showTab('help');
    $('help-form').requestSubmit();
    return;
  }
  if (!opts.stay) showTab(opts.follow ? 'trace' : 'console');
  if (!opts.onResult) {
    for (const cell of ide.cells) if (cell.type === 'r') cell.stale = true;
    renderResults();
  }
  return exclusive(it`R / esecuzione in corso…`, async () => {
    refusedSites.clear();
    log('> ' + code, 'command');
    const asked = inputCalls(code);
    if (asked.length)
      log(
        asked.join(', ') +
          it`: il laboratorio non può attendere una risposta dalla tastiera e la funzione prosegue senza. Assegna il valore nel codice, per esempio n <- 5.`,
        'warning',
      );
    let shelter;
    let previousDirectory;
    let error = null;
    const captured = [];
    let figures = [];
    try {
      if (opts.document) {
        const directory = opts.document.name?.split('/').slice(0, -1).join('/') || '';
        if (directory) await assertNoLinks(directory);
        previousDirectory = await r.evalRString(
          'base::setwd(' + rQuote(directory ? absPath(directory) : ROOT) + ')',
        );
      }
      // The console and the single statements go on with the last plot, as in RStudio: lines() after plot().
      const framed = !opts.onResult && (await parses(code));
      const follow = framed && opts.follow;
      const resume = framed && Boolean(opts.statement) && (!openPlot || plots.includes(openPlot));
      if (framed && !resume) openPlot = null;
      if (follow) await loadRecorder();
      shelter = await new r.Shelter();
      const cap = await shelter.captureR(
        framed
          ? `base::getOption("lab.grafici")$inizia(${resume ? 'TRUE' : 'FALSE'})\n${follow ? `base::getOption("lab.passi")$esegui(${rQuote(code)})` : code}\nbase::getOption("lab.grafici")$conserva()`
          : code,
        {
          withAutoprint: true,
          captureConditions: true,
          captureStreams: true,
          captureGraphics: true,
          throwJsException: false,
        },
      );
      const output = cap.output ?? [];
      const failure = output.find(item => item.type === 'error');
      if (failure) error = boundedText(await conditionMessage(failure.data)) || it`Errore R`;
      // A long output keeps its beginning and its end, where the results usually are. The error is always
      // reported, even beyond the display limit.
      const items = output.filter(item => item !== failure);
      const tail = items.length > MAX_LOG_ROWS - 20 ? 100 : 0;
      const shown = tail ? [...items.slice(0, MAX_LOG_ROWS - 20 - tail), null, ...items.slice(-tail)] : items;
      let emitted = 0;
      for (const [i, item] of shown.entries()) {
        const late = i >= shown.length - tail;
        if (!item || (!late && emitted >= MAX_OUTPUT * (tail ? 0.7 : 1))) {
          if (item && tail) continue;
          const note = tail
            ? it`[${items.length - shown.length + 1} o più righe intermedie omesse: per vederle tutte, scrivile in un file]`
            : it`Output aggiuntivo omesso dal visualizzatore.`;
          log(note, 'warning');
          captured.push(note);
          if (!item) continue;
          break;
        }
        const message = boundedText(await conditionMessage(item.data));
        log(message, item.type);
        emitted += message.length;
        captured.push(message);
      }
      if (failure) log(error, 'error');
      // What has been recorded is shown after the results: the script has run once, as in an ordinary run.
      if (follow) opts.follow((await raw('base::getOption("lab.passi")$dati()'))[0]);
      let images = cap.images ?? [];
      if (framed) {
        const [resumed, drawn] = await raw('base::getOption("lab.grafici")$stato()');
        // Without a plot in the gallery R has drawn again only the parameters of par(): every image is new.
        if (resumed === 'TRUE' && openPlot && images.length) images = continuePlot(images);
        const from = plots.at(-1);
        figures = addPlots(images) ?? [];
        const added = plots.at(-1) !== from;
        if (!failure) {
          if (added) openPlot = plots.at(-1);
          else if (drawn !== 'TRUE') openPlot = null;
        }
        // After an error the last plot is still open only if the statement did not begin another one.
        else if (added) {
          openPlot = null;
          await r.evalRVoid('base::getOption("lab.grafici")$dimentica()');
        }
      } else {
        figures = addPlots(images, true) ?? [];
      }
    } catch (e) {
      error = errText(e);
      log(error, 'error');
    } finally {
      if (shelter)
        try {
          await shelter.purge();
        } catch {}
      if (previousDirectory && r) {
        try {
          await r.evalRVoid('base::setwd(' + rQuote(previousDirectory) + ')');
        } catch (e) {
          log(it`Ripristino della cartella di lavoro non riuscito. ` + errText(e), 'warning');
        }
      }
    }
    await refreshAfterRun();
    opts.onResult?.(resultText(captured, error), error === null, figures);
    offerSites();
    if (error !== null) {
      status(LOG_MARK.error + error, true);
      return false;
    }
  });
}
// The code to run at the cursor: the selection or the whole statement, however many lines it takes, and
// the line of the next one. When the parser cannot answer, the single line is run.
async function statementAt(area) {
  const { value, selectionStart: start, selectionEnd: end } = area;
  const plain = { code: selectedCode(value, start, end) };
  if (start !== end || !ready || notebookStructureLocked()) return plain;
  try {
    const at = parseStatement(
      await raw(statementExpression(value, value.slice(0, start).split('\n').length)),
    );
    if (area.value !== value || at.state === 'end') return { code: '' };
    return {
      code: value
        .split('\n')
        .slice(at.from - 1, at.to)
        .join('\n'),
      next: at.state === 'error' ? 0 : at.next,
    };
  } catch {
    return plain;
  }
}
function moveToLine(area, line) {
  const start = area.value
    .split('\n')
    .slice(0, line - 1)
    .reduce((n, text) => n + text.length + 1, 0);
  area.setSelectionRange(start, start);
  const height = parseFloat(getComputedStyle(area).lineHeight) || 24;
  const top = (line - 1) * height;
  if (top < area.scrollTop || top + 2 * height > area.scrollTop + area.clientHeight)
    area.scrollTop = Math.max(0, top - 3 * height);
  if (area === editor) {
    syncScroll();
    cursor();
  }
}
// Runs the statement at the cursor and moves to the next one, like RStudio.
let locating = false;
async function runStatement(area, run) {
  if (locating) return;
  locating = true;
  let found;
  try {
    found = await statementAt(area);
  } finally {
    locating = false;
  }
  const { code, next } = found;
  if (!code.trim()) {
    status(it`Nessuna istruzione da eseguire da questa riga in poi.`);
    return false;
  }
  if (next) moveToLine(area, next);
  return run(code);
}
// The command given again while a statement is running asks for one more statement when it ends, as in
// RStudio. An error leaves out those still waiting.
let stepping = false;
let waiting = 0;
async function runSelected() {
  if (notebookActive) return;
  if (stepping) {
    waiting = Math.min(waiting + 1, 50);
    return;
  }
  stepping = true;
  try {
    if (!(await readyToRun())) return;
    do {
      if (busy) {
        status(it`Attendi la conclusione del calcolo o usa Reset sessione.`, true);
        return;
      }
      if ((await runStatement(editor, code => execute(code, { statement: true }))) === false) return;
      showConsole();
    } while (waiting-- > 0 && ready && !purging && !notebookActive);
  } finally {
    stepping = false;
    waiting = 0;
  }
}
async function runAll() {
  if (notebookActive) return ready ? runNotebook() : withNotebookR(() => runNotebook());
  if (!(await readyToRun())) return;
  await execute(editor.value);
  // On a phone the results are below the editor, out of sight.
  if (matchMedia('(max-width:900px)').matches) $('quick-results').click();
  else showConsole();
}
// The same script, told one step at a time in its own tab. A part of it when it is selected: the lines before
// it stay empty, so that the numbers are those of the editor.
async function runSlow() {
  if (notebookActive || !(await readyToRun())) return;
  const { value, selectionStart: from, selectionEnd: to } = editor;
  const part = value.slice(from, to).trim();
  const code = part ? value.slice(0, from).replace(/[^\n]/g, '') + value.slice(from, to) : value;
  // Comments alone have no steps to show.
  if (!tokenize(code).some(([kind, text]) => kind !== 'comment' && text.trim())) {
    status(
      it`Lo script contiene soltanto commenti: scrivi almeno un’istruzione, oppure apri un esempio.`,
      true,
    );
    return;
  }
  try {
    const { Replay } = await import('./lab/trace/replay.mjs');
    replay ??= new Replay(
      line => {
        stepLine = line;
        stepText = editor.value;
        placeStepLine(true);
      },
      { ask: instructionsOf, lesson: lessonPage },
    );
  } catch (e) {
    status(errText(e), true);
    return;
  }
  replay.clear();
  let recorded = false;
  await execute(code, {
    follow: text => {
      replay.load(JSON.parse(text), code);
      recorded = true;
    },
  });
  if (!recorded) {
    if (ready) showTab('console');
    return;
  }
  if (document.body.dataset.focus === 'editor') toggleFocus('editor');
  $('panel-trace').scrollIntoView({ block: 'start' });
  replay.play();
}
// The instructions of R for each statement of a script, asked by the view that shows them.
async function instructionsOf(texts) {
  while (busy && ready && !purging) await new Promise(resolve => setTimeout(resolve, 150));
  if (!ready || purging) throw Error(it`R non è in funzione.`);
  busy = true;
  ui();
  try {
    if ((await raw('base::as.character(base::is.null(base::getOption("lab.codice")))'))[0] === 'TRUE') {
      const { translator } = await import('./lab/trace/r.mjs');
      await r.evalRVoid(await translator());
    }
    return JSON.parse(
      (await raw(`base::getOption("lab.codice")(base::c(${texts.map(rQuote).join(',')}))`))[0],
    );
  } finally {
    busy = false;
    ui();
  }
}
// The lesson that explains what a view of the drawing shows: it is in the laboratory of R.
const lessonPage = path =>
  window.open(
    both('lab.html?linguaggio=r&lezione=', 'lab.html?language=r&lesson=') +
      encodeURIComponent(path.includes('/') ? path : 'calcolatore/' + path),
    '_blank',
    'noopener',
  );
async function loadRecorder() {
  if ((await raw('base::as.character(!base::is.null(base::getOption("lab.passi")))'))[0] === 'TRUE') return;
  const { recorder } = await import('./lab/trace/r.mjs');
  await r.evalRVoid(await recorder());
}
// The line about to run, in the editor. follow: brings it into view.
function placeStepLine(follow = false) {
  // Another script, or a change in this one, no longer has that line.
  if (stepLine && editor.value !== stepText) {
    stepLine = 0;
    replay.pause();
  }
  const mark = $('step-line');
  mark.hidden = !stepLine;
  if (!stepLine) return;
  const style = getComputedStyle(editor);
  const height = parseFloat(style.lineHeight) || 24;
  const top = parseFloat(style.paddingTop) + (stepLine - 1) * height;
  if (follow && (top < editor.scrollTop || top + 2 * height > editor.scrollTop + editor.clientHeight)) {
    editor.scrollTop = Math.max(0, top - 3 * height);
    return syncScroll();
  }
  mark.style.height = height + 'px';
  mark.style.transform = `translateY(${top - editor.scrollTop}px)`;
}
// The page scrolls to the commands above the editor when the last lines of the console would stay hidden.
function showConsole() {
  if (matchMedia('(max-width:900px)').matches || $('panel-console').hidden) return;
  const { bottom } = $('console-output').getBoundingClientRect();
  if (bottom > innerHeight) document.querySelector('.quick-nav').scrollIntoView({ block: 'start' });
}
$('run-all').onclick = runAll;
$('run-slow').onclick = $('quick-slow').onclick = () => runSlow();
$('run-selection').onclick = runSelected;
$('console-form').onsubmit = async e => {
  e.preventDefault();
  if (busy || !consoleInput.value.trim() || !(await readyToRun())) return;
  const code = consoleInput.value;
  if (code.length <= MAX_SCRIPT) {
    history.push(code);
    while (history.length > 100 || history.reduce((s, x) => s + x.length, 0) > 500000) history.shift();
  }
  historyIndex = history.length;
  consoleInput.value = '';
  execute(code, { statement: true });
};
consoleInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    $('console-form').requestSubmit();
  } else if (e.key === 'ArrowUp' && !consoleInput.value.includes('\n')) {
    e.preventDefault();
    historyIndex = Math.max(0, historyIndex - 1);
    consoleInput.value = history[historyIndex] ?? '';
  } else if (e.key === 'ArrowDown' && !consoleInput.value.includes('\n')) {
    e.preventDefault();
    historyIndex = Math.min(history.length, historyIndex + 1);
    consoleInput.value = history[historyIndex] ?? '';
  }
});
async function exportProject() {
  const snapshot = await projectSnapshot();
  const file = await r.evalRString("base::tempfile(pattern='lab-r-export-',fileext='.RData')");
  try {
    await r.evalRVoid('base::save.image(file=' + rQuote(file) + ',safe=FALSE)');
    checkedSize(await r.evalRNumber('base::as.numeric(base::file.info(' + rQuote(file) + ')$size)'));
    snapshot.files.set(WORKSPACE, new Uint8Array(await r.FS.readFile(file)));
    downloadProject(snapshot);
    log(it`Progetto esportato.`, 'info');
  } finally {
    await r.evalRVoid('base::unlink(' + rQuote(file) + ')');
  }
}
function importedIde(project) {
  let imported = { tabs: [], cells: [], history: [] };
  const legacy = project.files.get(IDE_FILE);
  const bytes = project.metadata ?? legacy;
  if (bytes) {
    try {
      if (bytes.length > 9 * 1048576) throw Error(it`Notebook troppo grande.`);
      const parsed = JSON.parse(dec.decode(bytes));
      if (!Array.isArray(parsed.tabs) || !Array.isArray(parsed.cells))
        throw Error(it`Struttura notebook non valida.`);
      imported = cleanIde(parsed);
    } catch (error) {
      if (project.metadata) throw error;
      // Unmarked old archives may contain an ordinary user JSON under this name.
    }
  }
  const active = { name: project.activeScript, code: project.code };
  const tabs = imported.tabs.slice();
  const index = tabs.findIndex(t => t.name.toLowerCase() === active.name.toLowerCase());
  if (index < 0) tabs.push(active);
  else tabs[index] = active;
  return cleanIde({
    ...imported,
    tabs,
    title: ide.title,
    layout: ide.layout,
    profile: ide.profile,
    font: ide.font,
    width: ide.width,
    split: ide.split,
  });
}
// Stage both generations in the same R session: packages and mounted libraries stay available.
async function stageProject(project, restoreObjects) {
  const engine = r;
  const tmp = await engine.evalRString(
    "base::local({p<-base::tempfile(pattern='lab-r-restore-',tmpdir='/');base::stopifnot(base::dir.create(p));p},envir=base::new.env(parent=base::baseenv()))",
  );
  const root = rQuote(ROOT);
  const temp = rQuote(tmp);
  let env;
  let shelter;
  const run = code => engine.evalRVoid(code, { env });
  let preserve = false;
  async function dispose() {
    try {
      if (!preserve) await engine.evalRVoid('base::unlink(' + temp + ',recursive=TRUE)');
    } finally {
      if (shelter) await shelter.purge();
    }
  }
  try {
    shelter = await new engine.Shelter();
    env = await shelter.evalR('base::new.env(parent=base::baseenv())');
    await run(`tmp<-${temp}; root<-${root}; staged<-file.path(tmp,'incoming'); old<-file.path(tmp,'previous');
      stopifnot(dir.create(staged),dir.exists(root),!nzchar(Sys.readlink(root)));
      oldwd<-getwd(); oldMoved<-FALSE; newMoved<-FALSE; globalsChanged<-FALSE;
      incoming<-new.env(parent=.GlobalEnv)`);
    const dirs = new Set();
    for (const [path, bytes] of project.files) {
      const idx = path.lastIndexOf('/');
      if (idx >= 0) dirs.add(path.slice(0, idx));
    }
    for (const dir of dirs)
      await run('dir.create(file.path(staged,' + rQuote(dir) + '),recursive=TRUE,showWarnings=FALSE)');
    for (const [path, bytes] of project.files) await engine.FS.writeFile(tmp + '/incoming/' + path, bytes);
    if (restoreObjects) {
      await engine.FS.writeFile(tmp + '/objects.RData', project.workspace);
      await run("load(file.path(tmp,'objects.RData'),envir=incoming)");
    }
    const keys = 'ls(envir=.GlobalEnv,all.names=TRUE)';
    await run(`namesOld<-${keys}; stopifnot(!environmentIsLocked(.GlobalEnv));
      if(any(vapply(namesOld,bindingIsLocked,logical(1),env=.GlobalEnv)) ||
         any(vapply(namesOld,bindingIsActive,logical(1),env=.GlobalEnv)))
        stop('${it`Binding R bloccato o attivo: il progetto corrente rimane aperto.`}');
      previous<-as.list(.GlobalEnv,all.names=TRUE);
      replacement<-as.list(incoming,all.names=TRUE)`);
    return {
      commit: () =>
        run(`setwd('/');
        stopifnot(file.rename(root,old)); oldMoved<-TRUE;
        stopifnot(file.rename(staged,root)); newMoved<-TRUE; setwd(root);
        globalsChanged<-TRUE; rm(list=namesOld,envir=.GlobalEnv); list2env(replacement,envir=.GlobalEnv)`),
      rollback: async () => {
        try {
          await run(`if(globalsChanged){rm(list=${keys},envir=.GlobalEnv);list2env(previous,envir=.GlobalEnv)}
          if(newMoved){setwd('/');stopifnot(file.rename(root,staged))}
          if(oldMoved)stopifnot(file.rename(old,root))
          setwd(oldwd)`);
        } catch (error) {
          preserve = true;
          throw Error(
            it`Ripristino interrotto. I file precedenti sono conservati in ` +
              tmp +
              '/previous. ' +
              errText(error),
          );
        }
      },
      dispose,
    };
  } catch (error) {
    await dispose();
    throw error;
  }
}
async function openProjectFile(file) {
  if (file.size > MAX_PROJECT + 4 * 1024 * 1024) throw Error(it`Archivio troppo grande.`);
  const project = checkProject(readZip(await file.arrayBuffer()));
  const nextIde = importedIde(project);
  const state = checkedState({ name: project.activeScript, code: project.code, packages: project.packages });
  if (
    !confirm(
      it`Aprire questo progetto fidato? Sostituirà script, file e oggetti correnti. Nessuno script sarà eseguito automaticamente. Esporta prima il lavoro corrente.`,
    )
  )
    return;
  const restoreObjects =
    ready &&
    !!project.workspace &&
    confirm(
      it`Ripristinare anche gli oggetti RData? La deserializzazione e l’uso degli oggetti possono eseguire codice. Premi Annulla per aprire solo script e file.`,
    );
  const terminal = document.querySelector('.r-terminal');
  terminal.inert = true;
  projectChanging = true;
  clearTimeout(autosaveTimer);
  let transaction;
  let committed = false;
  try {
    await saveQueue;
    if (ready) transaction = await stageProject(project, restoreObjects);
    if (purging) throw Error(it`Sessione chiusa.`);
    try {
      if (transaction) await transaction.commit();
      if (purging) throw Error(it`Sessione chiusa.`);
      if (!sessionOnly) {
        await setBatch([
          ['state', state],
          ['files', [...project.files]],
          ['ide', nextIde],
        ]);
        for (const key of ['state', 'files', 'ide']) saveFailures.delete(key);
        updateSaveStatus();
      }
    } catch (error) {
      if (transaction && !purging) await transaction.rollback();
      throw error;
    }
    committed = true;
    localFiles = project.files;
    restoredPackages = project.packages;
    ide = nextIde;
    activeScript = project.activeScript;
    setEditor(project.code, activeScript);
    renderScriptTabs();
    renderNotebook();
    invalidateRepro();
    $('clear-plots').click();
    $('clear-console').click();
    $('data-viewer').hidden = true;
    viewerName = '';
    viewerData = null;
    viewerRows = [];
    viewerHead = [];
    closeFilePreview();
    dismissDownload();
    history = [];
    historyIndex = 0;
    consoleInput.value = '';
    $('help-output').replaceChildren();
    $('exercise-select').value = 'descriptive';
    loadExercise('descriptive');
    if (!sessionOnly)
      try {
        localStorage.removeItem(STATE_KEY);
        localStorage.removeItem(TAB_KEY);
      } catch {}
    await refreshFiles();
    await resumeNotebook();
    if (ready) {
      await refreshEnv();
      await refreshPackages();
    }
    log(it`Progetto aperto. Per reinstallare eventuali pacchetti mancanti usa Pacchetti.`, 'info');
  } finally {
    if (transaction)
      try {
        await transaction.dispose();
      } catch (error) {
        log(it`Pulizia temporanei: ` + errText(error), 'warning');
      }
    terminal.inert = false;
    projectChanging = false;
    if (!purging) {
      if (committed) writeEmergency(state);
      scheduleSave();
    }
  }
}
$('export-project').onclick = () => exclusive(it`Esportazione progetto ZIP…`, exportProject);
$('open-project').onclick = () => $('project-picker').click();
$('project-picker').onchange = e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (file) fileOperation(it`Lettura progetto ZIP…`, () => openProjectFile(file));
};
$('reset').onclick = () => {
  if (
    purging ||
    !confirm(
      it`Ricaricare la sessione? Gli oggetti R e i file generati non esportati possono andare persi. Lo script verrà conservato se il salvataggio è attivo e disponibile.`,
    )
  )
    return;
  try {
    writeEmergency(snapshotState());
  } catch {}
  location.reload();
};
$('session-only').checked = sessionOnly;
$('session-only').onchange = () => {
  sessionOnly = $('session-only').checked;
  try {
    sessionStorage.setItem('lab-r-session-only', sessionOnly ? '1' : '0');
  } catch {}
  clearTimeout(autosaveTimer);
  if (sessionOnly) {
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
function closeRuntime() {
  const engine = r;
  r = null;
  if (engine)
    try {
      Promise.resolve(engine.close()).catch(() => {});
    } catch {}
}
function freezeLocalSession() {
  purging = true;
  replay?.clear();
  saveFailures.clear();
  saveAttempts.clear();
  ide = cleanIde();
  registry = cleanRegistry();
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
  catalog = [];
  viewerRows = [];
  viewerHead = [];
  closeRuntime();
  ready = false;
  filesReady = false;
  clearTimeout(autosaveTimer);
  stopWatch();
  stopStorage();
  try {
    localStorage.removeItem(STATE_KEY);
    localStorage.removeItem(TAB_KEY);
  } catch {}
  localFiles.clear();
  restoredPackages = [];
  installed = [];
  history = [];
  for (const c of plots) c.width = c.height = 0;
  plots = [];
  plotPixels = 0;
  plotIndex = -1;
  editor.value = '';
  name.value = it`analisi.R`;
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
window.addEventListener('storage', e => {
  if (e.key === PURGE_KEY && e.newValue && !purging) {
    freezeLocalSession();
    status(
      it`Cancellazione richiesta da un’altra scheda. Chiudi questa scheda; non riaprirla prima della conferma.`,
    );
    closeRuntime();
  }
});
$('purge-data').onclick = async () => {
  if (
    purging ||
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
let runtimeAttempt = 0;
// The last plot of the console, kept with its display list so that the next statement can add to it. With no
// plot yet, the parameters set with par() are kept instead. A file opened with pdf() receives the plots of the
// following statements until dev.off().
const PLOTS = `base::options(lab.grafici=base::local({
  plot <- NULL; setting <- NULL; device <- NULL; other <- NULL; resumed <- FALSE; drawn <- FALSE
  list(
    inizia=function(resume) {
      device <<- grDevices::dev.cur(); resumed <<- FALSE; drawn <<- FALSE
      grDevices::dev.control(displaylist='enable')
      if (!resume) { plot <<- NULL; setting <<- NULL; other <<- NULL }
      else if (!is.null(plot)) resumed <<- !inherits(try(grDevices::replayPlot(plot),silent=TRUE),'try-error')
      else if (!is.null(setting)) try(graphics::par(setting),silent=TRUE)
      if (length(other) && other %in% grDevices::dev.list()) grDevices::dev.set(other)
      invisible(NULL)
    },
    conserva=function() {
      current <- grDevices::dev.cur()
      other <<- if (current != device && !identical(names(current),'canvas') && current != 2L) current
      if (device %in% grDevices::dev.list()) {
        grDevices::dev.set(device)
        now <- tryCatch(grDevices::recordPlot(),error=function(e) NULL)
        if (length(now) && length(now[[1]])) { plot <<- now; setting <<- NULL; drawn <<- TRUE }
        else { all <- graphics::par(no.readonly=TRUE); setting <<- all[c('mfrow','mar','oma','mgp','las','cex','pch','lwd','lty','col','bg','fg','family','xpd','pty')] }
        grDevices::dev.set(current)
      } else { plot <<- NULL; setting <<- NULL }
      invisible(NULL)
    },
    stato=function() as.character(c(resumed,drawn)),
    dimentica=function() { plot <<- NULL; setting <<- NULL; invisible(NULL) }
  )
},envir=base::new.env(parent=base::baseenv())))`;
// The functions of webR look for a missing package in its repository. When it is not there either, they
// return without a word and the program goes on: here the answer is the one of R.
const LIBRARY = `base::local({
  shims <- as.environment('webr_shims'); fetch <- shims$library
  for (kind in c('library','require')) base::local({
    kind <- kind; found <- function(name) length(find.package(name,quiet=TRUE)) > 0
    assign(kind,function(package,...,character.only=FALSE) {
      original <- get(kind,envir=baseenv())
      if (missing(package)) return(original(...))
      name <- if (character.only) package else as.character(substitute(package))
      if (!found(name)) try(do.call(fetch,list(as.name(name),...)),silent=TRUE)
      original(name,character.only=TRUE,...)
    },envir=shims)
  })
},envir=base::new.env(parent=base::baseenv()))`;
async function boot() {
  if (purging || starting || ready || busy) return;
  starting = true;
  ui();
  startWatch(it`Avvio R`);
  status(it`Caricamento del motore R incluso nel laboratorio…`);
  log(it`Avvio del motore R sul dispositivo.`, 'info');
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(it`Il motore non ha completato l’avvio entro due minuti.`)),
      120000,
    );
  });
  try {
    const entrypoint = new URL('webr.mjs', BASE);
    if (runtimeAttempt > 0) entrypoint.searchParams.set('tentativo', String(runtimeAttempt));
    runtimeAttempt++;
    const { WebR, ChannelType } = await Promise.race([import(entrypoint.href), deadline]);
    if (purging) return;
    r = new WebR({ baseUrl: BASE, channelType: ChannelType.PostMessage });
    await Promise.race([r.init(), deadline]);
    if (purging) return;
    // webR reselects the previous graphics device after each capture; with none open, R would start its
    // default device and leave Rplots.pdf among the project files. A device without a file avoids that.
    await r.evalRVoid(
      `dir.create(${rQuote(ROOT)},recursive=TRUE,showWarnings=FALSE);setwd(${rQuote(ROOT)});webr::shim_install();options(webr.show_menu=FALSE,device=function(...) grDevices::pdf(NULL))`,
    );
    await r.evalRVoid(PLOTS);
    await r.evalRVoid(LIBRARY);
    // q() would stop the engine under the page, which could not start another in its place.
    await r.evalRVoid(`base::local({
      base <- baseenv(); close <- function(...) stop('${it`Per chiudere la sessione di R usa «Reset sessione».`}',call.=FALSE)
      for (name in c('q','quit')) {unlockBinding(name,base); assign(name,close,envir=base); lockBinding(name,base)}
    })`);
    const version = await r.evalRString('R.version.string');
    $('version').textContent = version + ' / WebR ' + VERSION;
    basePackages = new Set(await raw('as.character(utils::installed.packages()[,"Package"])'));
    for (const [path, bytes] of localFiles) {
      await writeFile(path, new Uint8Array(bytes));
    }
    if (purging) return;
    ready = true;
    await refreshFiles();
    await refreshEnv();
    await refreshPackages();
    log(version + it` — pronto.`, 'info');
    status(it`Sessione R pronta. Scrivi ed esegui il tuo codice.`);
  } catch (error) {
    ready = false;
    if (purging) return;
    closeRuntime();
    log(it`Avvio R non riuscito: ` + errText(error), 'error');
    status(
      it`Motore R non disponibile. Verifica i file del laboratorio e riprova. Editor e file locali sono disponibili.`,
      true,
    );
    await refreshFiles();
  } finally {
    clearTimeout(timer);
    stopWatch();
    starting = false;
    ui();
  }
}
async function startR() {
  if (ready || notebookStructureLocked()) return;
  if (
    !$('origin-warning').hidden &&
    !confirm(
      it`Questa origine può essere condivisa con altri siti. Avvia R solo con codice e dati non sensibili e fidati. Continuare?`,
    )
  )
    return;
  await boot();
}
$('retry').onclick = startR;
async function init() {
  showTab('console');
  ui();
  renderPlot();
  // The local copy is read only after the other tab, if any, has kept or left the right to write it.
  if (!(await takeSaving())) savedElsewhere = sessionOnly = true;
  let state;
  let initialID = 'initial';
  try {
    const storedID = await getLocal('active-project');
    if (typeof storedID === 'string' && /^(initial|[a-f0-9]{32})$/.test(storedID)) initialID = storedID;
    const saved = await getLocal('state');
    if (saved !== undefined) state = checkedState(saved);
    const files = await getLocal('files');
    if (files !== undefined) localFiles = checkLocalFiles(files);
  } catch {
    $('autosave').textContent = it`Archivio locale non disponibile o non valido`;
  }
  if (purging) return;
  try {
    const latest = localStorage.getItem(STATE_KEY);
    if (latest && latest.length < MAX_SCRIPT * 6 + 100000) {
      const emergency = JSON.parse(latest);
      if (emergency.project === initialID) state = checkedState(emergency.state);
      else if (initialID === 'initial' && !Object.hasOwn(emergency, 'project'))
        state = checkedState(emergency);
    }
  } catch {}
  restoredPackages = state?.packages ?? [];
  editor.value =
    state?.code ?? it`# Analisi scientifica in R\n# Carica i dati da «Carica dati» o apri un progetto.\n`;
  name.value = state?.name ?? it`analisi.R`;
  renderEditor();
  filesReady = true;
  initialized = true;
  await initializeIde();
  $('session-only').checked = sessionOnly;
  if (sessionOnly) $('autosave').textContent = it`Salvataggio sospeso`;
  await refreshFiles();
  await resumeNotebook();
  ui();
  const isShared =
    location.hostname.endsWith('.github.io') &&
    location.pathname.split('/').filter(Boolean).length > 0 &&
    !/^\/(?:index|r)\.html$/.test(location.pathname);
  if (isShared) {
    $('origin-warning').textContent =
      it`Origine GitHub Pages condivisa con possibili altri siti. Per un isolamento maggiore usa un’origine web dedicata. L’avvio di R è manuale in questa configurazione.`;
    $('origin-warning').hidden = false;
    status(it`Prima di avviare R, leggi l’avviso di sicurezza.`);
    $('retry').textContent = it`Avvia R`;
    ui();
  } else {
    boot();
  }
}
// ---- Local project state and adaptive UI ----
let ide = cleanIde();
let registry = cleanRegistry();
let activeProject = 'initial';
let activeScript = it`analisi.R`;
let catalog = [];
let catalogKnown = false;
let catalogPage = 0;
let viewerName = '';
let installPrompt = null;
let projectChanging = false;
const profile = () => PROFILES[ide.profile];
function rememberTab() {
  const n = scriptName(name.value);
  const code = checkScript(editor.value);
  const i = ide.tabs.findIndex(t => t.name === activeScript);
  if (ide.tabs.some((t, j) => j !== i && t.name.toLowerCase() === n.toLowerCase()))
    throw Error(it`Esiste già una scheda con questo nome.`);
  const next = ide.tabs.slice();
  if (i >= 0) next[i] = { name: n, code };
  else next.push({ name: n, code });
  ide.tabs = cleanIde({ ...ide, tabs: next }).tabs;
  activeScript = n;
  return n;
}
function saveIde() {
  if (purging || sessionOnly || projectChanging || !initialized) return Promise.resolve(false);
  let snapshot;
  try {
    rememberTab();
    snapshot = cleanIde(ide);
  } catch (error) {
    reportSaveFailure('ide', error);
    return Promise.resolve(false);
  }
  let copy = null;
  try {
    copy = localStorage.getItem(TAB_KEY);
  } catch {}
  // Once the tabs are written, the copy of the tab just left is no longer needed.
  return queueLocalSave('ide', snapshot).then(saved => {
    if (saved) dropTabCopy(copy);
    return saved;
  });
}
function renderScriptTabs() {
  const el = $('script-tabs');
  el.replaceChildren();
  for (const t of ide.tabs) {
    const b = button(t.name, () => activateScript(t.name), false);
    b.setAttribute('aria-current', String(!notebookActive && t.name === activeScript));
    el.append(b);
  }
}
function activateScript(n) {
  if (purging || projectChanging) return;
  try {
    writeTabCopy(rememberTab());
    const t = ide.tabs.find(x => x.name === n);
    if (!t) throw Error(it`Scheda non disponibile.`);
    activeScript = t.name;
    setEditor(t.code, t.name);
    renderScriptTabs();
    saveIde();
  } catch (e) {
    status(errText(e), true);
  }
}
function openTab(code, n) {
  try {
    writeTabCopy(rememberTab());
    n = scriptName(n);
    const exists = ide.tabs.find(t => t.name.toLowerCase() === n.toLowerCase());
    if (exists) {
      if (exists.code !== code && !confirm(it`Sostituire il contenuto della scheda ` + exists.name + '?'))
        return;
      exists.code = checkScript(code);
      activeScript = exists.name;
      setEditor(exists.code, exists.name);
    } else {
      ide.tabs = cleanIde({ ...ide, tabs: [...ide.tabs, { name: n, code: checkScript(code) }] }).tabs;
      activeScript = n;
      setEditor(code, n);
    }
    renderScriptTabs();
    saveIde();
  } catch (e) {
    status(errText(e), true);
  }
}
$('tab-new').onclick = $('new-script').onclick = () => {
  const n = prompt(it`Nome del nuovo script`, `script-${ide.tabs.length + 1}.R`);
  if (n) openTab(it`# Nuovo script R\n`, n);
};
$('tab-close').onclick = () => {
  try {
    rememberTab();
    if (ide.tabs.length === 1) {
      status(it`Mantieni almeno una scheda aperta.`);
      return;
    }
    if (!confirm(it`Chiudere la scheda? Scarica o salva lo script nel progetto per conservarlo.`)) return;
    ide.tabs = ide.tabs.filter(t => t.name !== activeScript);
    const t = ide.tabs[0];
    activeScript = t.name;
    setEditor(t.code, t.name);
    renderScriptTabs();
    saveIde();
  } catch (e) {
    status(errText(e), true);
  }
};
name.addEventListener('change', () => {
  try {
    rememberTab();
    renderScriptTabs();
    saveIde();
  } catch (e) {
    name.value = activeScript;
    status(errText(e), true);
  }
});
function renderProjectSelect() {
  const s = $('project-select');
  s.replaceChildren();
  for (const p of registry) {
    const o = document.createElement('option');
    o.value = p.id;
    o.textContent = p.title;
    s.append(o);
  }
  s.value = activeProject;
  $('explorer-project').textContent = ide.title;
}
async function snapshotFiles() {
  const result = new Map();
  let total = 0;
  for (const [f, size] of await fileEntries()) {
    checkedSize(size);
    total += size;
    if (total > MAX_PROJECT)
      throw Error(it`File del progetto oltre il limite. Scarica o elimina alcuni file.`);
    result.set(f, await fileBytes(f));
  }
  return checkLocalFiles([...result]);
}
async function archiveCurrent() {
  rememberTab();
  const files = await snapshotFiles();
  return cleanArchive({ state: snapshotState(), files: [...files], ide });
}
function newProject(title) {
  return cleanArchive({
    state: { name: it`analisi.R`, code: it`# Nuovo progetto\n`, packages: [] },
    files: [],
    ide: {
      title,
      tabs: [{ name: it`analisi.R`, code: it`# Nuovo progetto\n` }],
      cells: [],
      layout: ide.layout,
      profile: ide.profile,
      font: ide.font,
      width: ide.width,
      split: ide.split,
    },
  });
}
function randomID() {
  return [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function switchProject(target, mode = 'open', title = '') {
  if (purging || projectChanging || busy || starting || notebookRunning) return;
  if (sessionOnly) {
    status(
      it`La gestione multiprogetto richiede il salvataggio locale. Disattiva la modalità senza salvataggi.`,
      true,
    );
    renderProjectSelect();
    return;
  }
  if (mode === 'open' && target === activeProject) return;
  if (
    !confirm(
      it`Cambiare progetto? Script e file saranno salvati localmente; gli oggetti in memoria R e i grafici non esportati andranno persi.`,
    )
  ) {
    renderProjectSelect();
    return;
  }
  projectChanging = true;
  busy = true;
  document.querySelector('.r-terminal').inert = true;
  ui();
  status(it`Salvataggio e cambio progetto…`);
  clearTimeout(autosaveTimer);
  editor.disabled = true;
  name.disabled = true;
  try {
    await saveQueue;
    const old = await archiveCurrent();
    let next;
    let reg = registry.slice();
    let id = target;
    if (mode === 'new' || mode === 'duplicate') {
      if (reg.length >= 20) throw Error(it`Massimo 20 progetti.`);
      id = randomID();
      next = mode === 'duplicate' ? cleanArchive({ ...old, ide: { ...old.ide, title } }) : newProject(title);
      reg.push({ id, title });
    } else {
      next = cleanArchive(await getLocal('project:' + id));
    }
    if (!reg.some(p => p.id === id)) throw Error(it`Progetto non trovato.`);
    reg = cleanRegistry(reg);
    await setBatch(
      [
        ['project:' + activeProject, old],
        ['registry', reg],
        ['active-project', id],
        ['state', next.state],
        ['files', next.files],
        ['ide', next.ide],
      ],
      ['project:' + id],
    );
    try {
      localStorage.removeItem(STATE_KEY);
      localStorage.removeItem(TAB_KEY);
      localStorage.setItem('lab-r-project-change', id + '-' + Date.now());
    } catch {}
    closeRuntime();
    purging = true;
    location.reload();
  } catch (e) {
    projectChanging = false;
    busy = false;
    document.querySelector('.r-terminal').inert = purging;
    editor.disabled = false;
    name.disabled = false;
    renderProjectSelect();
    status(it`Cambio progetto non riuscito: ` + errText(e), true);
    ui();
    if (!purging) scheduleSave();
  }
}
$('project-select').onchange = e => switchProject(e.target.value);
$('project-new').onclick = () => {
  try {
    const title = prompt(it`Nome del progetto`, it`Nuovo progetto`);
    if (title !== null) switchProject(null, 'new', validTitle(title));
  } catch (e) {
    status(errText(e), true);
  }
};
$('project-duplicate').onclick = () => {
  try {
    const title = prompt(it`Nome della copia`, ide.title + it` (copia)`);
    if (title !== null) switchProject(null, 'duplicate', validTitle(title));
  } catch (e) {
    status(errText(e), true);
  }
};
async function projectMetadataOperation(label, operation) {
  if (notebookStructureLocked() || !initialized) return;
  if (sessionOnly) {
    status(it`Salvataggio sospeso.`, true);
    return;
  }
  const terminal = document.querySelector('.r-terminal');
  terminal.inert = true;
  projectChanging = true;
  busy = true;
  clearTimeout(autosaveTimer);
  ui();
  status(label);
  try {
    await saveQueue;
    if (!purging) await operation();
  } catch (error) {
    if (!purging) status(errText(error), true);
  } finally {
    projectChanging = false;
    busy = false;
    terminal.inert = purging;
    ui();
    if (!purging) scheduleSave();
  }
}
$('project-rename').onclick = () =>
  projectMetadataOperation(it`Rinomina del progetto…`, async () => {
    const answer = prompt(it`Nuovo nome del progetto`, ide.title);
    if (answer === null) return;
    const title = validTitle(answer);
    rememberTab();
    const next = cleanRegistry(registry.map(p => (p.id === activeProject ? { ...p, title } : p)));
    await setBatch([
      ['registry', next],
      ['ide', cleanIde({ ...ide, title })],
    ]);
    if (purging) return;
    registry = next;
    // Never replace live cells/tabs with a snapshot taken before an async write.
    ide.title = title;
    saveFailures.delete('ide');
    updateSaveStatus();
    renderProjectSelect();
    status(it`Progetto rinominato.`);
  });
$('project-delete').onclick = () =>
  projectMetadataOperation(it`Eliminazione progetto archiviato…`, async () => {
    const other = registry.filter(p => p.id !== activeProject);
    if (!other.length) {
      status(it`Mantieni almeno un progetto.`);
      return;
    }
    const target = prompt(
      it`Nome esatto del progetto ARCHIVIATO da eliminare (non quello aperto):\n` +
        other.map(p => p.title).join('\n'),
    );
    if (target === null) return;
    const matches = other.filter(p => p.title === target);
    if (matches.length !== 1) {
      status(it`Nome non trovato o ambiguo.`, true);
      return;
    }
    if (!confirm(it`Eliminare definitivamente ` + target + it` dal browser?`)) return;
    const next = registry.filter(p => p.id !== matches[0].id);
    await setBatch([['registry', next]], ['project:' + matches[0].id]);
    if (purging) return;
    registry = next;
    renderProjectSelect();
    status(it`Progetto archiviato eliminato.`);
  });
window.addEventListener('storage', e => {
  if (e.key === 'lab-r-project-change' && e.newValue && !purging) {
    freezeLocalSession();
    status(it`Progetto cambiato in un’altra scheda. Ricarica prima di continuare.`);
  }
});
async function projectSnapshot() {
  const active = rememberTab();
  const metadata = cleanIde(ide);
  const files = draftArchive(await snapshotFiles(), metadata.tabs, path =>
    confirm(
      it`Includere nel backup la bozza aperta al posto del file ` +
        path +
        it`? Il file del progetto rimarrà intatto.`,
    ),
  );
  const ideFile = availableArchiveName(files, IDE_FILE);
  const metadataBytes = enc.encode(JSON.stringify(metadata));
  if (metadataBytes.length > 9 * 1048576)
    throw Error(it`Metadati del progetto oltre 9 MiB: riduci cronologia o figure prima del backup.`);
  files.set(ideFile, metadataBytes);
  const manifest = {
    format: 'Lab_R',
    version: 1,
    activeScript: active,
    ideFile,
    packages: checkedPackages(restoredPackages),
    engine: VERSION,
  };
  return { files, manifest, metadata };
}
function downloadProject({ files, manifest }) {
  const entries = [...files, [MANIFEST, enc.encode(JSON.stringify(manifest, null, 2))]];
  download(makeZip(entries), both('ars-programmandi-r-progetto.zip', 'ars-programmandi-r-project.zip'));
}
async function backupProject() {
  downloadProject(await projectSnapshot());
}
$('project-backup').onclick = () => fileOperation(it`Preparazione backup ZIP…`, backupProject);
$('exercise-submit').onclick = () =>
  fileOperation(it`Preparazione consegna ZIP…`, async () => {
    const snapshot = await projectSnapshot();
    const exerciseFile = availableArchiveName(snapshot.files, it`esercizio.json`);
    snapshot.files.set(exerciseFile, enc.encode(JSON.stringify(exerciseSnapshot())));
    const reproFile = availableArchiveName(snapshot.files, 'lab-r-repro.json');
    const result = await reproManifest(snapshot.files, snapshot.metadata);
    snapshot.files.set(reproFile, enc.encode(JSON.stringify(result, null, 2)));
    snapshot.manifest.exerciseFile = exerciseFile;
    snapshot.manifest.reproFile = reproFile;
    downloadProject(snapshot);
  });
async function initializeIde() {
  try {
    registry = cleanRegistry(await getLocal('registry'));
    const id = await getLocal('active-project');
    if (registry.some(p => p.id === id)) activeProject = id;
    const saved = await getLocal('ide');
    if (saved !== undefined) ide = cleanIde(saved);
  } catch (e) {
    log(it`Progetti locali non disponibili: ` + errText(e), 'warning');
  }
  ide.title = registry.find(p => p.id === activeProject)?.title ?? it`Progetto iniziale`;
  activeScript = scriptName(name.value);
  try {
    rememberTab();
  } catch {
    ide = cleanIde({ ...ide, tabs: [{ name: activeScript, code: editor.value }] });
  }
  restoreTabCopy();
  renderProjectSelect();
  renderScriptTabs();
  applyPreferences();
  renderNotebook();
  renderCatalog();
  loadExercise('descriptive');
}
// A compact workspace preserves the site identity but keeps the coding area accessible.
$('work-mode').onclick = () => {
  const v = document.body.dataset.workspace === 'compact' ? 'full' : 'compact';
  document.body.dataset.workspace = v;
  $('work-mode').setAttribute('aria-pressed', String(v === 'compact'));
  $('work-mode').textContent = v === 'compact' ? it`Vista completa` : it`Modalità lavoro`;
};
$('quick-editor').onclick = () => {
  selectSource(false);
  if (document.body.dataset.focus === 'results') toggleFocus('results');
  document.querySelector('.source-panel').scrollIntoView({ block: 'start' });
  editor.focus({ preventScroll: true });
};
$('quick-results').onclick = () => {
  if (document.body.dataset.focus === 'editor') toggleFocus('editor');
  document.querySelector('.inspection-panel').scrollIntoView({ block: 'start' });
};
$('quick-run').onclick = () => (notebookActive ? withNotebookR(() => runNotebook()) : runAll());
$('quick-line').onclick = runSelected;
$('quick-files').onclick = () => {
  showTab('files');
  $('quick-results').click();
};
$('quick-notebook').onclick = goNotebook;
if (window.visualViewport) {
  const check = () => {
    document.body.dataset.keyboard = String(window.innerHeight - window.visualViewport.height > 130);
  };
  window.visualViewport.addEventListener('resize', check);
  check();
}
function applyPreferences() {
  document.body.dataset.layout = ide.layout;
  applySplit();
  if (!document.body.dataset.workspace && matchMedia('(min-width:1180px)').matches) {
    document.body.dataset.workspace = 'compact';
    $('work-mode').setAttribute('aria-pressed', 'true');
    $('work-mode').textContent = it`Vista completa`;
  }
  updateWorkbenchLayout();
  document.body.dataset.editorFont = String(ide.font);
  document.body.dataset.width = ide.width;
  $('layout-mode').value = ide.layout;
  $('performance-profile').value = ide.profile;
  $('editor-font').value = String(ide.font);
  $('panel-width').value = ide.width;
}
for (const [id, key] of [
  ['layout-mode', 'layout'],
  ['performance-profile', 'profile'],
  ['editor-font', 'font'],
  ['panel-width', 'width'],
])
  $(id).onchange = e => {
    ide[key] = cleanIde({ ...ide, [key]: key === 'font' ? Number(e.target.value) : e.target.value })[key];
    if (key === 'width') ide.split = ide.width === 'editor' ? 65 : ide.width === 'results' ? 40 : 57;
    applyPreferences();
    if (key === 'profile') {
      while (plots.length > profile().plots || plotPixels > profile().pixels) {
        const c = plots.shift();
        plotPixels -= c.width * c.height;
        c.width = c.height = 0;
      }
      plotIndex = plots.length - 1;
      renderPlot();
    }
    saveIde();
  };
function updateWorkbenchLayout() {
  const desktop =
    !notebookActive &&
    !document.body.dataset.focus &&
    ide.layout !== 'tablet' &&
    matchMedia('(min-width:1180px)').matches;
  const consolePanel = $('panel-console');
  const inspector = document.querySelector('.inspection-panel');
  const grid = document.querySelector('.workbench-grid');
  if (desktop) {
    if (consolePanel.parentNode !== grid) grid.append(consolePanel);
    consolePanel.classList.add('desktop-console');
  } else {
    if (consolePanel.parentNode !== inspector)
      inspector.insertBefore(consolePanel, inspector.querySelector('.tab-panel'));
    consolePanel.classList.remove('desktop-console');
  }
  showTab(activeTab === 'console' && desktop ? 'env' : activeTab);
}
window.addEventListener('resize', () => {
  if (initialized && !purging) updateWorkbenchLayout();
});
function toggleFocus(which) {
  const v = document.body.dataset.focus === which ? '' : which;
  document.body.dataset.focus = v;
  updateWorkbenchLayout();
  syncDocumentView();
  $('focus-editor').setAttribute('aria-pressed', String(v === 'editor'));
  $('focus-results').setAttribute('aria-pressed', String(v === 'results'));
}
$('focus-editor').onclick = () => toggleFocus('editor');
$('focus-results').onclick = () => toggleFocus('results');
$('fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else status(it`Schermo intero non supportato: su iPad usa Aggiungi alla schermata Home.`);
  } catch (e) {
    status(errText(e), true);
  }
};
$('storage-check').onclick = async () => {
  try {
    const s = await navigator.storage.estimate();
    $('project-note').textContent =
      it`Origine: ${formatSize(s.usage ?? 0)} utilizzati / ${formatSize(s.quota ?? 0)} stimati. Non è una quota garantita.`;
  } catch {
    $('project-note').textContent = it`Stima storage non disponibile. Esporta regolarmente i progetti.`;
  }
};
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installPrompt = e;
  $('install-app').hidden = false;
});
$('install-app').onclick = async () => {
  if (installPrompt) {
    await installPrompt.prompt();
    installPrompt = null;
    $('install-app').hidden = true;
  }
};
offline({ keep: EN }).catch(() => {
  $('pwa-note').textContent += it` Cache applicazione non disponibile.`;
});
function refreshExplorer(entries) {
  const list = $('explorer-files');
  list.replaceChildren();
  const folders = new Map([['', list]]);
  const source = $('import-source');
  const current = source.value;
  source.replaceChildren();
  for (const [f] of entries.slice().sort((a, b) => a[0].localeCompare(b[0]))) {
    const b = button(
      f,
      () => {
        if (RMD_EXT.test(f)) return selectNotebook(f);
        showTab('files');
        if (/\.r$/i.test(f))
          fileOperation(it`Apertura script…`, async () => openTab(decodeScript(await fileBytes(f)), f));
        else
          fileOperation(it`Anteprima…`, async () =>
            viewFile(f, (await fileEntries()).find(x => x[0] === f)?.[1] ?? 0),
          );
      },
      false,
    );
    if (RMD_EXT.test(f)) {
      b.dataset.path = f;
      b.dataset.file = '';
      b.title = it`Apri nel Notebook · ` + f;
      b.disabled = notebookStructureLocked();
    }
    const parts = f.split('/');
    b.textContent = parts.at(-1);
    let parent = list;
    let path = '';
    for (const part of parts.slice(0, -1)) {
      path += (path ? '/' : '') + part;
      if (!folders.has(path)) {
        const folder = document.createElement('details');
        const label = document.createElement('summary');
        folder.className = 'folder-tree';
        folder.open = true;
        label.textContent = part;
        folder.append(label);
        parent.append(folder);
        folders.set(path, folder);
      }
      parent = folders.get(path);
    }
    parent.append(b);
    if (/\.(csv|tsv|txt)$/i.test(f)) {
      const o = document.createElement('option');
      o.value = f;
      o.textContent = f;
      source.append(o);
    }
  }
  if ([...source.options].some(o => o.value === current)) source.value = current;
}
$('explorer-import').onclick = () => $('file-picker').click();
for (const [id, t] of [
  ['explorer-open-files', 'files'],
  ['explorer-notebook', 'notebook'],
  ['explorer-packages', 'packages'],
  ['explorer-teaching', 'teaching'],
])
  $(id).onclick = t === 'notebook' ? goNotebook : () => showTab(t);
function applyFileFilter() {
  const q = $('file-filter').value.toLowerCase();
  for (const el of $('file-list').querySelectorAll('.resource-item'))
    el.hidden = !el.querySelector('strong').textContent.toLowerCase().includes(q);
}
$('file-filter').oninput = applyFileFilter;
$('move-file').onclick = () =>
  fileOperation(it`Spostamento file…`, async () => {
    const src = prompt(it`Percorso attuale, relativo a /lab-r`);
    if (src === null) return;
    const dst = prompt(it`Nuovo percorso relativo (es. data/campioni.csv)`, src);
    if (dst === null || dst === src) return;
    if (!userPath(src) || !userPath(dst)) throw Error(it`Percorso non consentito.`);
    const entries = await fileEntries();
    const paths = entries.map(([path]) => path);
    if (!paths.includes(src) || paths.some(p => p.toLowerCase() === dst.toLowerCase()))
      throw Error(it`Origine non trovata o destinazione già esistente.`);
    checkedTree([...paths.filter(p => p !== src), dst]);
    rememberTab();
    const tab = ide.tabs.find(t => t.name === src);
    if (tab && ide.tabs.some(t => t !== tab && t.name.toLowerCase() === dst.toLowerCase()))
      throw Error(it`Una scheda aperta usa già il percorso di destinazione.`);
    if (hasNotebook(dst))
      throw Error(it`Una scheda usa già questo nome. Chiudila prima di rinominare il file.`);
    const bytes = await fileBytes(src);
    if (ready) {
      await assertNoLinks(src);
      await mkdirParent(dst);
      await r.evalRVoid(
        'base::stopifnot(base::file.rename(' + rQuote(absPath(src)) + ',' + rQuote(absPath(dst)) + '))',
      );
    }
    localFiles.delete(src);
    localFiles.set(dst, bytes);
    if (hasNotebook(src) && RMD_EXT.test(dst)) {
      for (const draft of [...(ide.drafts ?? []), ide]) if (draft.doc?.name === src) draft.doc.name = dst;
      renderNotebook();
      await saveIde();
    }
    if (tab && /\.r$/i.test(dst)) {
      tab.name = dst;
      if (activeScript === src) {
        activeScript = dst;
        name.value = dst;
      }
      for (const checkpoint of ide.history) if (checkpoint.name === src) checkpoint.name = dst;
      renderScriptTabs();
      await persistState();
      await saveIde();
    }
    await persistFiles();
    await refreshFiles();
  });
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
// Editor assistance is intentionally lightweight, avoids external code editors and JS eval.
$('find-toggle').onclick = () => {
  const p = $('find-panel');
  p.hidden = !p.hidden;
  $('find-toggle').setAttribute('aria-expanded', String(!p.hidden));
  if (!p.hidden) $('find-text').focus();
};
$('find-next').onclick = () => {
  const q = $('find-text').value;
  if (!q) return;
  let n = editor.value.indexOf(q, editor.selectionEnd);
  if (n < 0) n = editor.value.indexOf(q);
  if (n < 0) {
    status(it`Testo non trovato.`);
    return;
  }
  editor.focus();
  editor.setSelectionRange(n, n + q.length);
  cursor();
};
$('replace-all').onclick = () => {
  const q = $('find-text').value;
  if (!q) return;
  const v = editor.value.split(q).join($('replace-text').value);
  try {
    checkScript(v);
    editor.select();
    typeText(v);
  } catch (e) {
    status(errText(e), true);
  }
};
async function complete() {
  const source = editor.value;
  const position = editor.selectionStart;
  const context = completionContext(source, position);
  let candidates = [
    ...COMPLETIONS,
    ...Array.from($('env-list').querySelectorAll('strong'), e => e.textContent),
  ];
  if (ready && !busy && !notebookRunning) {
    await exclusive(it`Completamento R…`, async () => {
      try {
        const values = await raw(completionExpression(context));
        if (Array.isArray(values))
          candidates =
            context.kind === 'word'
              ? [...candidates, ...values]
              : context.kind === 'argument'
                ? [...values, ...candidates]
                : values;
      } catch {
        if (context.kind === 'column' || context.kind === 'namespace') candidates = [];
      }
    });
  } else if (context.kind === 'column' || context.kind === 'namespace') {
    candidates = [];
  }
  if (editor.value !== source || editor.selectionStart !== position) return;
  const el = $('completion-list');
  el.replaceChildren();
  const words = [...new Set(candidates)]
    .filter(
      s =>
        typeof s === 'string' && s.length <= 200 && s.toLowerCase().startsWith(context.prefix.toLowerCase()),
    )
    .slice(0, 30);
  for (const word of words) {
    const b = button(
      word,
      () => {
        if (editor.value !== source) {
          el.hidden = true;
          return;
        }
        editor.setSelectionRange(context.start, position);
        insert(completionText(word, context.kind));
        el.hidden = true;
      },
      false,
    );
    b.addEventListener('pointerdown', e => e.preventDefault());
    el.append(b);
  }
  el.hidden = !words.length;
  if (!words.length) status(it`Nessun completamento disponibile per questo contesto.`);
}
$('complete-code').onclick = complete;
editor.addEventListener('keydown', e => {
  if (e.ctrlKey && e.code === 'Space') {
    e.preventDefault();
    complete();
  }
  if (e.key === 'Escape') $('completion-list').hidden = true;
  if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.isComposing) {
    const line = editor.value.slice(0, editor.selectionStart).split('\n').at(-1);
    e.preventDefault();
    const space = line.match(/^\s*/)?.[0] ?? '';
    // Between the braces of a new block the closing one goes on its own line.
    if (/\{\s*$/.test(line) && editor.value[editor.selectionEnd] === '}') {
      insert('\n' + space + '  \n' + space);
      const at = editor.selectionStart - space.length - 1;
      editor.setSelectionRange(at, at);
      cursor();
    } else {
      insert('\n' + space + (/[({]\s*$/.test(line) ? '  ' : ''));
    }
  }
  if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
  if (!Object.hasOwn(pairs, e.key) && ![')', ']', '}'].includes(e.key)) return;
  const start = editor.selectionStart;
  const end = editor.selectionEnd;
  const brace =
    e.key === '}' && start === end && editor.value[start] !== '}' ? closeBrace(editor.value, start) : null;
  if (brace) {
    e.preventDefault();
    editor.setSelectionRange(brace.from, brace.to);
    typeText(brace.text);
    editor.setSelectionRange(brace.cursor, brace.cursor);
    cursor();
    return;
  }
  if (start === end) {
    // A sentinel after the prefix is tokenised along with an open string/comment.
    const prefix = editor.value.slice(0, start);
    const [kind, token] = tokenize(prefix + '\u0001').at(-1);
    if (kind === 'comment') return;
    const inString = kind === 'string';
    const escaped = inString && (prefix.match(/\\+$/)?.[0].length ?? 0) % 2 === 1;
    if (
      editor.value[start] === e.key &&
      [')', ']', '}', '"', "'"].includes(e.key) &&
      (!inString || (e.key === token[0] && !escaped))
    ) {
      e.preventDefault();
      editor.setSelectionRange(start + 1, start + 1);
      cursor();
      return;
    }
    if (inString) return;
  }
  if (Object.hasOwn(pairs, e.key)) {
    e.preventDefault();
    insert(e.key + editor.value.slice(start, end) + pairs[e.key]);
    editor.setSelectionRange(start + 1, end + 1);
  }
});

$('syntax-check').onclick = () =>
  exclusive(it`Controllo sintattico…`, async () => {
    const code = checkScript(editor.value);
    const result = await r.evalRString(
      `base::tryCatch({base::parse(text=${rQuote(code)}); '${it`Sintassi R valida`}'}, error=function(e) base::conditionMessage(e))`,
    );
    log(result, 'info');
    $('syntax-message').hidden = false;
    $('syntax-message').textContent = result;
    if (result !== it`Sintassi R valida`) {
      const line = result.match(/:(\d+):(\d+):/);
      if (line) selectEditorLine(Number(line[1]));
      status(result, true);
      return false;
    }
    status(result);
  });
$('editor-help').onclick = () => {
  const t = editor.value.slice(0, editor.selectionStart).match(/[A-Za-z.][A-Za-z0-9._]*$/)?.[0] ?? '';
  $('help-topic').value = t;
  showTab('help');
  if (t && ready && !busy) $('help-form').requestSubmit();
};
$('checkpoint').onclick = () => {
  try {
    rememberTab();
    ide.history = cleanIde({
      ...ide,
      history: [...ide.history, { name: activeScript, code: editor.value, time: new Date().toISOString() }],
    }).history;
    saveIde();
    status(it`Checkpoint creato.`);
  } catch (e) {
    status(errText(e), true);
  }
};
$('history-list').onclick = () => {
  const el = $('checkpoints');
  el.replaceChildren();
  for (const h of [...ide.history].reverse())
    resource(el, h.name, h.time, [button(it`Ripristina`, () => openTab(h.code, h.name), false)]);
  if (!ide.history.length) empty(el, it`Nessun checkpoint.`);
};
// Catalog retrieved using the exact WebR 0.6.0 binary repository convention.
function newerPackageVersion(candidate, current) {
  // R package versions compare dot- or hyphen-separated integers.
  const pattern = /^[0-9]+(?:[.-][0-9]+)*$/;
  if (!pattern.test(candidate) || !pattern.test(current)) return false;
  const left = candidate.split(/[.-]/).map(Number);
  const right = current.split(/[.-]/).map(Number);
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const difference = (left[i] || 0) - (right[i] || 0);
    if (difference) return difference > 0;
  }
  return false;
}
// webR 0.6.0 skips installed packages. Stage a fresh binary, validate it and
// switch directories on the same filesystem only after the download succeeds.
async function updatePackage(pkg) {
  if (!confirm(it`Aggiornare ` + pkg.name + it` alla versione ` + pkg.version + '?')) return;
  const destination =
    libraryCacheActive && !sessionOnly ? rQuote(LIBRARY_CACHE) : "file.path(tempdir(), 'lab-r-updates')";
  await r.evalRVoid(`base::evalq((function() {
    pkg <- ${rQuote(pkg.name)}
    expected <- ${rQuote(pkg.version)}
    if (pkg %in% loadedNamespaces())
      stop('${it`Pacchetto in uso: riavvia la sessione e aggiorna prima di caricarlo.`}')
    current <- utils::packageVersion(pkg)
    if (package_version(expected) <= current)
      stop('${it`La versione in catalogo non è più recente di quella installata.`}')
    lib <- ${destination}
    if (!dir.exists(lib) && !dir.create(lib, recursive=TRUE))
      stop('${it`Libreria di aggiornamento non disponibile.`}')
    repos <- getOption('webr_pkg_repos', 'https://repo.r-wasm.org/')
    minor <- paste(R.version$major, strsplit(R.version$minor,'[.]')[[1]][1],sep='.')
    urls <- sprintf('%s/bin/emscripten/contrib/%s', sub('/$','',repos), minor)
    info <- utils::available.packages(contriburl=urls)
    if (!(pkg %in% rownames(info)) || !identical(unname(info[pkg,'Version']),expected))
      stop('${it`Il catalogo è cambiato. Aggiorna il catalogo e riprova.`}')
    stage <- tempfile(pattern='.lab-r-stage-', tmpdir=lib)
    if (!dir.create(stage)) stop('${it`Spazio temporaneo non disponibile.`}')
    on.exit(unlink(stage, recursive=TRUE), add=TRUE)
    deps <- tools::package_dependencies(pkg, info, which=c('Depends','Imports'))[[pkg]]
    if (length(deps)) {
      webr::install(deps, info=info, lib=lib, mount=FALSE)
      if (any(!vapply(deps, function(p) length(find.package(p, lib.loc=c(lib,.libPaths()), quiet=TRUE)) > 0L, logical(1))))
        stop('${it`Dipendenze richieste non disponibili.`}')
    }
    webr:::install_tgz(sub('^file:', '', info[pkg,'Repository']),stage,pkg,expected)
    desc <- utils::packageDescription(pkg,lib.loc=stage)
    if (!identical(desc$Package,pkg) || !identical(desc$Version,expected))
      stop('${it`Pacchetto scaricato incompleto o versione inattesa.`}')
    target <- file.path(lib,pkg)
    previous <- tempfile(pattern='.lab-r-old-', tmpdir=lib)
    existed <- dir.exists(target)
    if (existed && !file.rename(target,previous))
      stop('${it`La copia installata è in uso.`}')
    if (!file.rename(file.path(stage,pkg),target)) {
      if (existed && !file.rename(previous,target))
        stop(paste('Ripristino manuale necessario. Copia precedente:',previous))
      stop('${it`Impossibile attivare la versione scaricata.`}')
    }
    .libPaths(c(lib,.libPaths()))
    if (existed) unlink(previous,recursive=TRUE)
  })(), envir=baseenv())`);
  await refreshPackages(true);
  if (installed.find(p => p.name === pkg.name)?.version !== pkg.version) {
    throw Error(it`Versione attiva diversa da quella richiesta. Controlla i percorsi di libreria.`);
  }
  log(pkg.name + it` aggiornato a ` + pkg.version + '.', 'info');
}
function renderCatalog() {
  const el = $('catalog-list');
  const q = $('catalog-query').value.toLowerCase().trim();
  const f = $('catalog-filter').value;
  const byName = new Map(installed.map(p => [p.name, p]));
  let rows = catalog.filter(p => p.name.toLowerCase().includes(q));
  if (f === 'available') rows = rows.filter(p => !byName.has(p.name));
  if (f === 'installed') rows = rows.filter(p => byName.has(p.name));
  if (f === 'updates')
    rows = rows.filter(p => byName.has(p.name) && newerPackageVersion(p.version, byName.get(p.name).version));
  const count = Math.ceil(rows.length / 30);
  catalogPage = Math.max(0, Math.min(catalogPage, count - 1));
  el.replaceChildren();
  for (const p of rows.slice(catalogPage * 30, (catalogPage + 1) * 30)) {
    const current = byName.get(p.name);
    const detail =
      p.version +
      ' · ' +
      (current ? word(current.state) + ' (' + current.version + ')' : it`binario a catalogo`) +
      (p.deps || p.imports ? ' · ' + [p.deps, p.imports].filter(Boolean).join('; ') : '');
    const actions = current
      ? [button(it`Carica`, () => execute(`library(${rQuote(p.name)})`))]
      : [button(it`Installa`, () => exclusive(it`Installazione ` + p.name + '…', () => install([p.name])))];
    if (current && newerPackageVersion(p.version, current.version))
      actions.push(
        button(it`Aggiorna`, () => exclusive(it`Aggiornamento ` + p.name + '…', () => updatePackage(p))),
      );
    resource(el, p.name, detail, actions);
  }
  if (!rows.length)
    empty(
      el,
      catalogKnown
        ? it`Nessun risultato nel catalogo. Non equivale a incompatibilità definitiva.`
        : it`Carica il catalogo WebAssembly per verificare la disponibilità.`,
    );
  $('catalog-page').textContent = `${count ? catalogPage + 1 : 0} / ${count}`;
  $('catalog-prev').disabled = catalogPage <= 0;
  $('catalog-next').disabled = catalogPage >= count - 1;
}
$('catalog-refresh').onclick = () =>
  exclusive(it`Consultazione catalogo binari WebR…`, async () => {
    try {
      const a = await raw(
        `base::local({repos<-base::getOption('webr_pkg_repos'); if(is.null(repos)||!length(repos)) repos<-'https://repo.r-wasm.org/'; ver<-paste(R.version$major,strsplit(R.version$minor,'[.]')[[1]][1],sep='.'); u<-sprintf('%s/bin/emscripten/contrib/%s',sub('/$','',repos),ver); x<-utils::available.packages(contriburl=u); if(!nrow(x)) stop('${it`Catalogo vuoto o non raggiungibile`}'); if(nrow(x)>30000) stop('${it`Catalogo troppo grande`}'); v<-x[,c('Package','Version','Depends','Imports'),drop=FALSE]; v[is.na(v)]<-''; as.character(t(v))})`,
      );
      catalog = catalogRows(a);
      if (!catalog.length) throw Error(it`Catalogo vuoto.`);
      catalogKnown = true;
      $('catalog-status').textContent =
        it`${catalog.length} binari elencati · ${new Date().toLocaleString(LOCALE)} · disponibilità non equivale a test funzionale.`;
      renderCatalog();
    } catch (e) {
      catalogKnown = false;
      catalog = [];
      $('catalog-status').textContent = it`Catalogo non disponibile: ` + errText(e);
      renderCatalog();
      throw e;
    }
  });
for (const id of ['catalog-query', 'catalog-filter'])
  $(id).addEventListener('input', () => {
    catalogPage = 0;
    renderCatalog();
  });
$('catalog-prev').onclick = () => {
  catalogPage--;
  renderCatalog();
};
$('catalog-next').onclick = () => {
  catalogPage++;
  renderCatalog();
};
$('install-profile').onclick = () => {
  const names = PACKAGE_PROFILES[$('package-profile').value];
  if (!names) return;
  if (
    confirm(
      it`Installare i binari disponibili del profilo ` +
        names.join(', ') +
        it`? Può richiedere memoria e traffico.`,
    )
  )
    exclusive(it`Installazione profilo…`, async () => {
      for (const n of names) {
        try {
          if (catalogKnown && !catalog.some(p => p.name === n) && !installed.some(p => p.name === n)) {
            log(n + it`: non presente nel catalogo corrente.`, 'warning');
            continue;
          }
          await install([n]);
        } catch (e) {
          log(n + ': ' + errText(e), 'warning');
        }
      }
    });
};
// The state of a package is written in the language of the page.
const versions = rows => cleanVersions(rows).map(item => ({ ...item, state: word(item.state) }));
$('dependencies-export').onclick = () =>
  exclusive(it`Esportazione dipendenze…`, async () => {
    await refreshPackages();
    download(
      JSON.stringify(
        {
          format: 'Lab_R-packages',
          engine: VERSION,
          r: $('version').textContent,
          packages: versions(installed.filter(p => !basePackages.has(p.name))),
        },
        null,
        2,
      ),
      'packages.json',
      'application/json',
    );
  });
$('dependencies-import').onclick = () => $('dependencies-picker').click();
$('dependencies-picker').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    if (f.size > 131072) throw Error(it`Manifesto troppo grande.`);
    const d = JSON.parse(await f.text());
    if (d.format !== 'Lab_R-packages' || !Array.isArray(d.packages))
      throw Error(it`Manifesto dipendenze non valido.`);
    const names = checkedPackages(d.packages.map(p => p.name));
    if (!confirm(it`Installare le versioni attualmente disponibili? Il manifesto non esegue codice.`)) return;
    exclusive(it`Ripristino dipendenze…`, async () => {
      await install(names);
      for (const p of d.packages) {
        const v = installed.find(x => x.name === p.name)?.version;
        if (v !== p.version)
          log(
            it`${p.name}: richiesta ${boundedText(p.version, 100)}, disponibile ${v ?? it`non installata`}`,
            'warning',
          );
      }
    });
  } catch (e) {
    status(errText(e), true);
  }
};
// Optional library cache; explicit mount and flush, no automatic package code loading.
const LIBRARY_CACHE = '/lab-r-library-v060';
let libraryCacheActive = false;
function dedicatedOrigin() {
  return (
    location.protocol === 'https:' &&
    !(
      location.hostname.endsWith('.github.io') &&
      location.pathname.split('/').filter(Boolean).length > 0 &&
      !/^\/(?:index|r)\.html$/.test(location.pathname)
    )
  );
}
function deleteLibraryCacheDB() {
  if (!dedicatedOrigin()) return Promise.resolve();
  return new Promise((resolve, reject) => {
    let req;
    try {
      req = indexedDB.deleteDatabase(LIBRARY_CACHE);
    } catch (e) {
      reject(e);
      return;
    }
    const timer = setTimeout(
      () =>
        reject(Error(it`Cache libreria non cancellata: chiudi tutte le schede e cancella i dati del sito.`)),
      8000,
    );
    req.onsuccess = () => {
      clearTimeout(timer);
      resolve();
    };
    req.onerror = () => {
      clearTimeout(timer);
      reject(req.error);
    };
  });
}
// IDBFS keeps a browser connection open until the worker exits. During an R
// session, sync an empty mount to erase stored files. Full session purge also
// deletes the database after terminating the worker.
async function mountLibraryCache() {
  await r.evalRVoid(
    `if (!base::dir.exists(${rQuote(LIBRARY_CACHE)}) && !base::dir.create(${rQuote(LIBRARY_CACHE)})) base::stop('${it`Impossibile preparare la cache.`}')`,
  );
  await r.FS.mount('IDBFS', {}, LIBRARY_CACHE);
}
$('library-cache-open').onclick = () =>
  exclusive(it`Montaggio libreria locale…`, async () => {
    if (!dedicatedOrigin() || sessionOnly)
      throw Error(it`La cache richiede HTTPS, origine dedicata e salvataggio attivo.`);
    if (libraryCacheActive) return;
    if (
      !confirm(
        it`Ripristinare la libreria locale fidata? I pacchetti sono codice eseguibile; non usare cache di origine sconosciuta.`,
      )
    )
      return;
    if (
      typeof r.FS.mount !== 'function' ||
      typeof r.FS.syncfs !== 'function' ||
      typeof r.FS.unmount !== 'function'
    ) {
      throw Error(it`API filesystem persistente non disponibile.`);
    }
    await mountLibraryCache();
    try {
      await r.FS.syncfs(true);
      await r.evalRVoid(`base::.libPaths(c(${rQuote(LIBRARY_CACHE)},base::.libPaths()))`);
      libraryCacheActive = true;
      await refreshPackages(true);
    } catch (error) {
      await r.evalRVoid(`base::.libPaths(setdiff(base::.libPaths(),${rQuote(LIBRARY_CACHE)}))`);
      await r.FS.unmount(LIBRARY_CACHE);
      libraryCacheActive = false;
      $('library-cache-status').textContent = it`Cache disattivata dopo il mancato ripristino.`;
      throw error;
    }
    $('library-cache-status').textContent =
      it`Cache montata. Installa dal Package Manager e scegli Salva cache.`;
  });
$('library-cache-save').onclick = () =>
  exclusive(it`Sincronizzazione cache pacchetti…`, async () => {
    if (!libraryCacheActive || sessionOnly) throw Error(it`Cache non attiva o salvataggio sospeso.`);
    const max =
      ide.profile === 'lite' ? 64 * 1048576 : ide.profile === 'standard' ? 160 * 1048576 : 256 * 1048576;
    const size = await r.evalRNumber(
      `base::local({p<-base::list.files(${rQuote(LIBRARY_CACHE)},recursive=TRUE,all.files=TRUE,full.names=TRUE); if(length(p)>60000) stop('${it`Troppi file cache`}'); z<-base::Sys.readlink(p); if(any(!is.na(z)&nzchar(z))) stop('${it`Link simbolici nella cache`}'); sum(base::file.info(p)$size,na.rm=TRUE)})`,
    );
    checkedSize(size, max);
    await r.FS.syncfs(false);
    $('library-cache-status').textContent =
      it`Cache sincronizzata (` + formatSize(size) + it`). Versioni non garantite per il futuro.`;
  });
$('library-cache-clear').onclick = () =>
  fileOperation(it`Cancellazione cache libreria…`, async () => {
    if (!dedicatedOrigin()) throw Error(it`Cache non abilitabile in questa origine.`);
    if (!confirm(it`Eliminare i pacchetti conservati nella cache?`)) return;
    if (!ready) {
      await deleteLibraryCacheDB();
    } else {
      const active = libraryCacheActive;
      if (!active) await mountLibraryCache();
      try {
        // A fresh mount is already empty; syncing it removes remote files.
        if (active) {
          await r.evalRVoid(`base::local({
          files <- list.files(${rQuote(LIBRARY_CACHE)}, all.files=TRUE, no..=TRUE, full.names=TRUE)
          if (length(files) && unlink(files,recursive=TRUE) != 0L) stop('${it`Cancellazione incompleta.`}')
        }, envir=new.env(parent=baseenv()))`);
        }
        await r.FS.syncfs(false);
        await r.evalRVoid(`base::.libPaths(setdiff(base::.libPaths(),${rQuote(LIBRARY_CACHE)}))`);
      } catch (error) {
        if (!active) await r.FS.unmount(LIBRARY_CACHE);
        $('library-cache-status').textContent =
          it`Svuotamento non confermato. Riprova oppure cancella i dati del sito.`;
        throw error;
      }
      await r.FS.unmount(LIBRARY_CACHE);
      libraryCacheActive = false;
      $('library-cache-status').textContent = it`Cache svuotata e disattivata.`;
      await refreshPackages(true);
    }
    $('library-cache-status').textContent =
      it`Cache svuotata e disattivata. Puoi riaprirla in questa sessione.`;
  });
$('plot-to-file').onclick = () =>
  fileOperation(it`Salvataggio grafico PNG…`, async () => {
    const canvas = plots[plotIndex];
    if (!canvas) throw Error(it`Nessun grafico selezionato.`);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw Error(it`Esportazione grafico non riuscita.`);
    const path = `${both('grafico', 'plot')}-${Date.now()}.png`;
    await putLocalFile(path, new Uint8Array(await blob.arrayBuffer()));
    await persistFiles();
    await refreshFiles();
  });
// R applies filters and ordering to the full object, then sends one bounded page.
let viewerRows = [];
let viewerHead = [];
let viewerData = null;
let viewerOptions = { page: 0, columnPage: 0, sort: 0, ascending: true, query: '' };
function queryViewer(changes) {
  if (!ready || busy || notebookRunning) return;
  const previous = { ...viewerOptions };
  exclusive(it`Lettura dati…`, async () => {
    viewerOptions = { ...viewerOptions, ...changes };
    try {
      await loadDataPage();
    } catch (e) {
      viewerOptions = previous;
      throw e;
    }
  });
}
function drawViewer() {
  if (!viewerData) return;
  const table = document.createElement('table');
  const header = table.createTHead().insertRow();
  viewerHead.forEach((label, i) => {
    const th = document.createElement('th');
    const column = viewerData.columnPage * 30 + i + 1;
    th.scope = 'col';
    if (column === viewerOptions.sort)
      th.setAttribute('aria-sort', viewerOptions.ascending ? 'ascending' : 'descending');
    const sort = button(label, () =>
      queryViewer({
        sort: column,
        ascending: column === viewerOptions.sort ? !viewerOptions.ascending : true,
        page: 0,
      }),
    );
    sort.dataset.focusKey = 'sort-' + column;
    th.append(sort);
    const info = document.createElement('small');
    info.textContent = viewerData.types[i] + ' · NA ' + viewerData.missing[i];
    th.append(info);
    header.append(th);
  });
  const body = table.createTBody();
  for (const row of viewerRows) {
    const tr = body.insertRow();
    for (const cell of row) tr.insertCell().textContent = cell;
  }
  $('viewer-content').replaceChildren(table);
  const { total, columns, filtered, page, columnPage } = viewerData;
  $('viewer-info').textContent =
    it`${filtered} / ${total} righe · pagina ${page + 1} / ${Math.max(1, Math.ceil(filtered / 100))} · colonne ${columns ? columnPage * 30 + 1 : 0}–${columnPage * 30 + viewerHead.length} / ${columns}. Filtri e ordinamento sull’intero oggetto; celle visualizzate fino a 500 caratteri. NA calcolati prima del filtro.`;
  for (const [id, unavailable] of [
    ['viewer-prev', page === 0],
    ['viewer-next', (page + 1) * 100 >= filtered],
    ['viewer-columns-prev', columnPage === 0],
    ['viewer-columns-next', (columnPage + 1) * 30 >= columns],
  ]) {
    $(id).dataset.unavailable = String(unavailable);
    $(id).disabled = unavailable || busy || !ready;
  }
}
$('viewer-apply').onclick = () => queryViewer({ query: $('viewer-filter').value, page: 0 });
$('viewer-filter').onkeydown = e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    $('viewer-apply').click();
  }
};
$('viewer-prev').onclick = () => queryViewer({ page: Math.max(0, viewerOptions.page - 1) });
$('viewer-next').onclick = () => queryViewer({ page: viewerOptions.page + 1 });
$('viewer-columns-prev').onclick = () =>
  queryViewer({ columnPage: Math.max(0, viewerOptions.columnPage - 1) });
$('viewer-columns-next').onclick = () => queryViewer({ columnPage: viewerOptions.columnPage + 1 });
$('viewer-csv').onclick = () =>
  download(csvExport([viewerHead, ...viewerRows]), it`pagina.csv`, 'text/csv;charset=utf-8');
$('viewer-stats').onclick = () => execute(`summary(base::get(${rQuote(viewerName)},envir=.GlobalEnv))`);
$('viewer-export').onclick = () =>
  exclusive(it`Esportazione dati filtrati…`, async () => {
    const file = await r.evalRString("base::tempfile(fileext='.csv')");
    try {
      await r.evalRVoid(inner(dataExportExpression(viewerName, viewerOptions, file)));
      checkedSize(await r.evalRNumber('base::as.numeric(base::file.info(' + rQuote(file) + ')$size)'));
      download(
        new Uint8Array(await r.FS.readFile(file)),
        both('dati.csv', 'data.csv'),
        'text/csv;charset=utf-8',
      );
    } finally {
      await r.evalRVoid('base::unlink(' + rQuote(file) + ')');
    }
  });
function renderDocumentTitle() {
  syncDocumentView();
  $('rmd-title').hidden = !ide.doc;
  $('rmd-title').textContent = ide.doc ? yamlTitle(ide.cells) || ide.doc.name.split('/').at(-1) : '';
  $('rmd-files').value = ide.doc?.name || '';
  $('notebook-intro').hidden = !!ide.doc || !!ide.cells.length;
  $('notebook-edit').hidden = !ide.doc;
  $('panel-notebook').dataset.bound = String(!!ide.doc);
  $('download-rmd').textContent = ide.doc?.name.toLowerCase().endsWith('.qmd')
    ? it`Scarica .qmd`
    : it`Scarica .Rmd`;
  if (!ide.doc) extraTools(true);
}
// Notebook cells are plain text and trusted explicit R execution. No arbitrary HTML or JS.
function renderMarkup(host, source) {
  const parsed = new DOMParser().parseFromString(
    '<div xmlns="http://www.w3.org/1999/xhtml">' + markdownMarkup(source) + '</div>',
    'application/xml',
  );
  const tags = new Set([
    'p',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'strong',
    'em',
    'br',
    'hr',
    'ul',
    'ol',
    'li',
    'blockquote',
    'pre',
    'table',
    'thead',
    'tbody',
    'tr',
    'th',
    'td',
    'code',
    'math',
    'mrow',
    'mi',
    'mn',
    'mo',
    'mtext',
    'mspace',
    'mfrac',
    'msqrt',
    'msub',
    'msup',
    'msubsup',
    'mover',
  ]);
  const fragment = document.createDocumentFragment();
  function copy(n, parent) {
    if (n.nodeType === 3) {
      parent.append(document.createTextNode(n.textContent));
      return;
    }
    if (n.nodeType !== 1 || !tags.has(n.localName)) return;
    const el =
      n.namespaceURI === 'http://www.w3.org/1998/Math/MathML'
        ? document.createElementNS(n.namespaceURI, n.localName)
        : document.createElement(n.localName);
    if (n.localName === 'mspace') el.setAttribute('width', '0.2em');
    if (n.localName === 'p' && n.getAttribute('class') === 'formula') el.className = 'formula';
    for (const c of n.childNodes) copy(c, el);
    parent.append(el);
  }
  if (parsed.querySelector('parsererror')) {
    host.textContent = source;
    return;
  }
  for (const n of parsed.documentElement.childNodes) copy(n, fragment);
  host.replaceChildren(fragment);
}
function notebookProgress(message, error = false) {
  const line = $('notebook-progress');
  line.hidden = !message;
  line.dataset.error = String(error);
  line.textContent = message;
}
// Only an explicit execution command can start R. A rejected prompt or a
// change of document during the startup cancels the queued action.
async function withNotebookR(action) {
  if (notebookStructureLocked()) return;
  const restore = keepFocus();
  if (!ready) {
    const cells = ide.cells;
    notebookProgress(it`Avvio del motore R…`);
    await startR();
    if (!ready || !notebookActive || ide.cells !== cells) {
      notebookProgress(ready ? '' : it`Esecuzione sospesa. Per riprovare scegli Avvia R.`);
      return;
    }
    notebookProgress('');
  }
  const result = await action();
  restore();
  return result;
}
function notebookEditButton(label, action, accessibleName) {
  const control = button(label, action, false);
  control.dataset.notebookEdit = '';
  control.disabled = notebookStructureLocked();
  control.setAttribute('aria-label', accessibleName);
  return control;
}
function chunkTitle(cell, i) {
  const label = cell.type === 'r' ? chunkInfo(cell).label : '';
  return `${String(i + 1).padStart(2, '0')} / ${cell.type === 'r' ? it`Codice R` + (label ? ' · ' + label : '') : cell.yaml ? it`Intestazione YAML` : it`Testo / Markdown e LaTeX`}`;
}
const STALE = it`Risultati da aggiornare: codice o celle precedenti modificati.`;
// Figures left out of a cell because the document would become too large.
const omittedFigures = new WeakMap();
function fillResults(article, cell, i) {
  const omitted = cell.stale ? 0 : (omittedFigures.get(cell) ?? 0);
  article.querySelector('.cell-stale').textContent = [
    cell.stale ? STALE : '',
    omitted
      ? it`${omitted === 1 ? it`Una figura non è stata conservata` : omitted + it` figure non sono state conservate`} nel notebook per la dimensione. ${omitted === 1 ? it`Si trova` : it`Le ultime si trovano`} nella scheda Grafici.`
      : '',
  ]
    .filter(Boolean)
    .join(' ');
  article.querySelector('.cell-output').textContent =
    cell.output || (cell.ran ? it`Eseguita senza output testuale.` : it`Non eseguita`);
  const host = article.querySelector('.cell-figures');
  const images = cell.images ?? [];
  if (
    host.children.length === images.length &&
    images.every((src, j) => host.children[j].firstChild.src === src)
  )
    return;
  host.replaceChildren(
    ...images.map((src, j) => {
      const figure = document.createElement('figure');
      const image = document.createElement('img');
      const caption = document.createElement('figcaption');
      image.src = src;
      image.alt = it`Figura ` + (i + 1) + '.' + (j + 1);
      caption.textContent = image.alt;
      figure.append(image, caption);
      return figure;
    }),
  );
}
// After a run only the results change. Rebuilding the cells would interrupt whoever is typing in one of them.
function renderResults() {
  const articles = $('notebook-cells').children;
  if (articles.length !== ide.cells.length) return renderNotebook();
  ide.cells.forEach((cell, i) => {
    if (cell.type === 'r') fillResults(articles[i], cell, i);
  });
  checkNotebookData();
  ui();
}
function renderNotebook() {
  renderDocumentTitle();
  const host = $('notebook-cells');
  host.replaceChildren();
  $('notebook-doc').textContent = ide.doc
    ? it`Documento: ` + ide.doc.name
    : it`Notebook del progetto: non ancora salvato come .Rmd o .qmd.`;
  ide.cells.forEach((cell, i) => {
    const article = document.createElement('article');
    article.className = 'notebook-cell';
    article.dataset.type = cell.type;
    if (cell.yaml) article.dataset.yaml = 'true';
    const h = document.createElement('div');
    h.className = 'cell-head';
    const strong = document.createElement('strong');
    strong.textContent = chunkTitle(cell, i);
    h.append(strong);
    if (cell.type === 'r') {
      const run = button(it`▶ Esegui`, () => withNotebookR(() => runCell(i)));
      run.dataset.runCell = '';
      run.title = it`Esegui il blocco R (Ctrl/⌘ + Maiusc + Invio)`;
      h.append(run);
      const above = button(it`⤒ Precedenti`, () => withNotebookR(() => runNotebook(i)));
      above.setAttribute('aria-label', it`Esegui i chunk precedenti`);
      h.append(above);
    }
    // The YAML header stays first: it is not moved and nothing moves above it.
    if (!cell.yaml)
      for (const [label, delta] of [
        ['↑', -1],
        ['↓', 1],
      ])
        h.append(
          notebookEditButton(
            label,
            () => {
              if (notebookStructureLocked()) return;
              const j = i + delta;
              if (j < 0 || j >= ide.cells.length || ide.cells[j].yaml) return;
              [ide.cells[i], ide.cells[j]] = [ide.cells[j], ide.cells[i]];
              for (const c of ide.cells) if (c.type === 'r') c.stale = true;
              renderNotebook();
              saveIde();
            },
            label === '↑' ? it`Sposta cella in alto` : it`Sposta cella in basso`,
          ),
        );
    h.append(
      notebookEditButton(
        it`Elimina`,
        () => {
          if (notebookStructureLocked()) return;
          if (confirm(it`Eliminare la cella?`)) {
            ide.cells.splice(i, 1);
            for (const c of ide.cells.slice(i)) if (c.type === 'r') c.stale = true;
            renderNotebook();
            saveIde();
          }
        },
        it`Elimina cella`,
      ),
    );
    article.append(h);
    if (cell.type === 'r') {
      // Chunk header as in R Markdown: engine, label and options between the braces.
      const row = document.createElement('label');
      const open = document.createElement('span');
      const close = document.createElement('span');
      const options = document.createElement('input');
      row.className = 'chunk-options';
      open.textContent = '```{';
      close.textContent = '}';
      options.type = 'text';
      options.value = headInner(cellHead(cell));
      options.maxLength = 500;
      options.spellcheck = false;
      options.autocomplete = 'off';
      options.setAttribute('aria-label', it`Opzioni del chunk ${i + 1}`);
      options.dataset.notebookEdit = '';
      options.disabled = notebookStructureLocked();
      options.onchange = () => {
        try {
          const head = chunkHead(options.value, cellHead(cell));
          if (head !== cellHead(cell)) {
            cell.head = head;
            renderNotebook();
            saveIde();
          }
        } catch (e) {
          options.value = headInner(cellHead(cell));
          status(errText(e), true);
        }
      };
      row.append(open, options, close);
      article.append(row);
    }
    const ta = document.createElement('textarea');
    ta.value = cell.source;
    ta.rows = Math.max(cell.type === 'r' ? 5 : 4, Math.min(18, cell.source.split('\n').length + 1));
    ta.maxLength = MAX_RMD_CELL;
    ta.spellcheck = cell.type !== 'r' && !cell.yaml;
    ta.setAttribute('aria-label', it`Cella ${i + 1}`);
    if (cell.yaml) {
      ta.className = 'yaml-source';
      ta.addEventListener('input', renderDocumentTitle);
    }
    if (ide.doc && cell.type === 'text') {
      ta.hidden = true;
      const label = cell.yaml ? it`Modifica YAML` : it`Modifica testo`;
      const edit = notebookEditButton(
        label,
        () => {
          ta.hidden = !ta.hidden;
          edit.setAttribute('aria-expanded', String(!ta.hidden));
          edit.textContent = ta.hidden ? label : it`Chiudi modifica`;
          if (!ta.hidden) ta.focus();
        },
        label + ' · ' + (i + 1),
      );
      edit.setAttribute('aria-expanded', 'false');
      h.append(edit);
    }
    // Only code changes make results stale; prose can be edited freely.
    ta.oninput = () => {
      cell.source = ta.value;
      if (cell.type === 'r') {
        for (const following of ide.cells.slice(i)) if (following.type === 'r') following.stale = true;
        const note = article.querySelector('.cell-stale');
        if (note) note.textContent = STALE;
        for (const [j, row] of Array.from(host.children).entries()) {
          const mark = row.querySelector('.cell-stale');
          if (mark && ide.cells[j]?.stale) mark.textContent = STALE;
        }
      }
      saveIde();
    };
    // RStudio shortcuts: Ctrl/⌘+Shift+Enter runs the chunk, Ctrl/⌘+Alt+I inserts one below.
    ta.addEventListener('keydown', e => {
      if (e.isComposing || !(e.ctrlKey || e.metaKey)) return;
      if (cell.type === 'r' && e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) {
          withNotebookR(() => runCell(i));
        } else {
          withNotebookR(() =>
            runStatement(ta, part => {
              if (document.body.dataset.focus === 'editor') toggleFocus('editor');
              showTab('console');
              if (matchMedia('(max-width:799px)').matches) $('quick-results').click();
              return execute(part, {
                document: ide.doc,
                stay: true,
                onResult: () => {
                  cell.stale = true;
                  saveIde();
                },
              });
            }),
          );
        }
      } else if (e.code === 'KeyI' && e.altKey) {
        e.preventDefault();
        addCell('r', i + 1);
      }
    });
    article.append(ta);
    if (cell.type === 'text' && !cell.yaml) {
      const preview = document.createElement('div');
      preview.className = 'notebook-preview';
      renderMarkup(preview, cell.source);
      article.append(preview);
      ta.addEventListener('input', () => renderMarkup(preview, ta.value));
    }
    if (cell.type === 'r') {
      const printed = document.createElement('pre');
      printed.className = 'print-code';
      printed.textContent = cell.source;
      ta.addEventListener('input', () => (printed.textContent = ta.value));
      article.append(printed);
      const out = document.createElement('pre');
      out.className = 'cell-output';
      const note = document.createElement('p');
      note.className = 'cell-stale';
      article.append(note, out);
      if (!chunkInfo(cell).eval) {
        const skipped = document.createElement('p');
        skipped.className = 'cell-note';
        skipped.textContent = it`eval = FALSE: il chunk si esegue solo con il proprio pulsante; «Esegui tutte» e «Precedenti» lo saltano.`;
        article.append(skipped);
      }
      const figures = document.createElement('div');
      figures.className = 'cell-figures';
      article.append(figures);
      fillResults(article, cell, i);
    }
    host.append(article);
  });
  checkNotebookData();
  ui();
}
// Header of a notebook that becomes a document; `file` decides between R Markdown and Quarto.
function headerCell(file) {
  return { type: 'text', yaml: true, source: defaultYaml(ide.title, /\.qmd$/i.test(file ?? '')) };
}
function addCell(type, at = ide.cells.length) {
  if (notebookStructureLocked()) return;
  if (ide.doc && type !== 'r') editProse(true);
  try {
    const cell =
      type === 'yaml'
        ? headerCell(ide.doc?.name)
        : { type, source: type === 'r' ? it`# Scrivi codice R\n` : '# Titolo\n', output: '' };
    const cells = ide.cells.slice();
    cells.splice(type === 'yaml' ? 0 : Math.max(at, ide.cells[0]?.yaml ? 1 : 0), 0, cell);
    ide = cleanIde({ ...ide, cells });
    renderNotebook();
    saveIde();
  } catch (e) {
    status(errText(e), true);
  }
}
$('add-text-cell').onclick = () => addCell('text');
$('add-r-cell').onclick = () => addCell('r');
$('add-yaml-cell').onclick = () => {
  if (ide.cells.some(cell => cell.yaml)) {
    status(it`Il notebook ha già un’intestazione YAML.`);
    return;
  }
  addCell('yaml');
};
async function runCell(i, sequence = false, retried = false) {
  if (!ready || busy || purging || starting || projectChanging || (notebookRunning && !sequence))
    return false;
  const cell = ide.cells[i];
  if (!cell || cell.type !== 'r') return false;
  if (!cell.source.trim()) return true;
  let text = '';
  let ok = false;
  let figures = [];
  const code = cell.source;
  await execute(code, {
    stay: true,
    notebook: sequence,
    document: ide.doc,
    onResult: (s, success, images = []) => {
      text = s;
      ok = success;
      figures = images;
    },
  });
  if (purging) return false;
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
    const at = ide.cells.indexOf(cell);
    if (!purging && at >= 0 && installed.some(p => p.name === needed)) return runCell(at, sequence, true);
  }
  if (cell.source === code && ide.cells.includes(cell)) {
    cell.output = boundedText(text, 12000);
    cell.stale = false;
    cell.ran = true;
    let used = ide.cells
      .filter(c => c !== cell)
      .reduce((n, c) => n + (c.images ?? []).reduce((m, x) => m + x.length, 0), 0);
    cell.images = figures.filter((src, i) => {
      if (i >= MAX_CELL_IMAGES || src.length > MAX_IMAGE || used + src.length > MAX_NOTEBOOK_IMAGES)
        return false;
      used += src.length;
      return true;
    });
    omittedFigures.set(cell, figures.length - cell.images.length);
    for (const following of ide.cells.slice(ide.cells.indexOf(cell) + 1))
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
async function runNotebook(until = ide.cells.length) {
  if (!ready || notebookStructureLocked()) return;
  notebookRunning = true;
  ui();
  // The run owns its original sequence; structural edits stay disabled until
  // every awaited cell finishes, including the gaps between executions.
  // A sequence leaves out chunks marked eval=FALSE; `until` limits it to the cells above one chunk.
  const sequence = ide.cells.slice(0, until).filter(cell => cell.type === 'r' && chunkInfo(cell).eval);
  try {
    let completed = 0;
    for (const cell of sequence) {
      const index = ide.cells.indexOf(cell);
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
$('run-notebook').onclick = () => runNotebook();
$('save-notebook').onclick = () =>
  fileOperation(it`Salvataggio notebook…`, async () => {
    if (
      (await fileEntries()).some(([path]) => path === IDE_FILE) &&
      !confirm(it`Sovrascrivere ` + IDE_FILE + it` con il notebook?`)
    )
      return;
    await putLocalFile(IDE_FILE, enc.encode(JSON.stringify(cleanIde(ide))));
    await persistFiles();
    await refreshFiles();
  });
$('notebook-html').onclick = () =>
  download(notebookHTML(ide.title, ide.cells), 'notebook.html', 'text/html;charset=utf-8'); // A chunk with eval=FALSE is commented out, as knitr::purl() does: the script runs what «Esegui tutte» runs.
$('notebook-r').onclick = () =>
  download(
    ide.cells
      .filter(c => c.type === 'r')
      .map(c => (chunkInfo(c).eval ? c.source : c.source.replace(/^/gm, '## ')))
      .join('\n\n'),
    'notebook.R',
    'text/plain;charset=utf-8',
  );
$('print-notebook').onclick = () => {
  showDocument();
  window.print();
};
// R Markdown and Quarto documents: the text is the source, outputs stay in the project.
function notebookName() {
  return (
    ide.doc?.name ??
    (ide.title
      .normalize('NFKD')
      .replace(/[^A-Za-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'notebook') + '.Rmd'
  );
}
// Cells as they are written to a file: a notebook that was never a document gets the default header,
// a document is written as it is.
function documentCells(file) {
  const cells = cleanIde({ cells: ide.cells, doc: ide.doc }).cells;
  return ide.doc || cells.some(cell => cell.yaml) ? cells : [headerCell(file), ...cells];
}
// Opening never runs code: cells are filled and left unexecuted.
function openNotebook(text, path) {
  const file = rmdName(path);
  if (!userPath(file)) throw Error(it`Percorso del notebook non valido.`);
  const { cells, eol } = cellsFromRmd(text);
  if (
    hasNotebook(file) &&
    !confirm(
      it`Rileggere ` + file + it` dal file? Le modifiche e i risultati della scheda saranno sostituiti.`,
    )
  ) {
    if (ide.doc?.name !== file) ide = switchNotebook(ide, file);
  } else {
    ide = switchNotebook(ide, file, { cells, eol });
  }
  displayNotebook();
  log(
    it`Notebook aperto: ` +
      file +
      ' · ' +
      cells.filter(cell => cell.type === 'r').length +
      it` chunk R. Nessun codice è stato eseguito.`,
    'info',
  );
}
$('open-rmd').onclick = () => $('rmd-picker').click();
$('save-rmd').onclick = () =>
  fileOperation(it`Salvataggio notebook…`, async () => {
    const answer = prompt(it`Nome del notebook nel progetto (.Rmd o .qmd)`, notebookName());
    if (answer === null) return;
    const file = rmdName(answer);
    if (!userPath(file)) throw Error(it`Percorso del notebook non valido.`);
    if (ide.doc?.name !== file && hasNotebook(file))
      throw Error(it`Questo notebook è aperto in un’altra scheda. Scegli un nome diverso.`);
    if ((await fileEntries()).some(([path]) => path === file) && !confirm(it`Sovrascrivere ` + file + '?'))
      return;
    // The header written to the file also appears in the notebook, so both stay the same document.
    const cells = documentCells(file);
    const eol = ide.doc?.eol ?? '\n';
    if (cells.length !== ide.cells.length) {
      ide = cleanIde({ ...ide, cells });
      renderNotebook();
    }
    await putLocalFile(file, enc.encode(rmdFromCells(cells, { eol })));
    ide.doc = { name: file, eol };
    await persistFiles();
    await refreshFiles();
    renderNotebook();
    saveIde();
    log(
      it`Notebook salvato nel progetto: ` + file + it`. Gli output restano nel progetto, fuori dal file.`,
      'info',
    );
  });
$('download-rmd').onclick = () => {
  try {
    const file = notebookName();
    download(
      rmdFromCells(documentCells(file), { eol: ide.doc?.eol }),
      file.split('/').at(-1),
      'text/markdown;charset=utf-8',
    );
  } catch (e) {
    status(errText(e), true);
  }
};
const exercises = {
  descriptive: {
    text: it`Statistica descrittiva. Calcola media, deviazione standard e istogramma di x. Salva la media in m.`,
    code: it`x <- c(12, 15, 18, 21, 24)\n# Completa qui\n`,
    test: `if (!exists("m")) stop("${it`m non esiste ancora: completa lo script ed eseguilo`}") else isTRUE(all.equal(m, 18))`,
  },
  regression: {
    text: it`Stima la regressione lineare mpg ~ wt su mtcars. Conserva il modello in fit e interpreta il coefficiente.`,
    code: 'data(mtcars)\n# fit <- ...\n',
    test: `if (!exists("fit")) stop("${it`fit non esiste ancora: completa lo script ed eseguilo`}") else inherits(fit, "lm") && isTRUE(all.equal(unname(coef(fit)[2]), unname(coef(lm(mpg ~ wt, data=mtcars))[2])))`,
  },
  custom: { text: '', code: '', test: '' },
};
function loadExercise(key) {
  const x = exercises[key] ?? exercises.custom;
  $('exercise-text').value = x.text;
  $('exercise-code').value = x.code;
  $('exercise-test').value = x.test;
  $('exercise-result').textContent = '';
}
function exerciseSnapshot() {
  return {
    format: 'Lab_R-exercise',
    version: 1,
    text: $('exercise-text').value.slice(0, 12000),
    code: checkScript($('exercise-code').value.slice(0, 50000)),
    test: checkScript($('exercise-test').value.slice(0, 10000)),
  };
}
$('exercise-select').onchange = e => loadExercise(e.target.value);
$('exercise-start').onclick = () => openTab($('exercise-code').value, it`esercizio.R`);
$('exercise-check').onclick = () => {
  const t = $('exercise-test').value;
  if (!t.trim()) return;
  if (!confirm(it`Eseguire il test R? Usa solo esercizi fidati.`)) return;
  exclusive(it`Autovalutazione locale…`, async () => {
    const result = await r.evalRString(
      `base::tryCatch(if(base::isTRUE(base::eval(base::parse(text=${rQuote(t)}),envir=.GlobalEnv))) '${it`PASS — criterio soddisfatto`}' else '${it`Rivedi il criterio`}',error=function(e) paste('${it`Errore:`}',conditionMessage(e)))`,
    );
    $('exercise-result').textContent = boundedText(result, 4000);
  });
};
$('exercise-export').onclick = () =>
  download(JSON.stringify(exerciseSnapshot(), null, 2), it`esercizio.json`, 'application/json');
$('exercise-import').onclick = () => $('exercise-picker').click();
$('exercise-picker').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    if (f.size > 262144) throw Error(it`Esercizio troppo grande.`);
    const x = JSON.parse(await f.text());
    if (
      x.format !== 'Lab_R-exercise' ||
      x.version !== 1 ||
      typeof x.text !== 'string' ||
      x.text.length > 12000 ||
      typeof x.code !== 'string' ||
      x.code.length > 50000 ||
      typeof x.test !== 'string' ||
      x.test.length > 10000
    )
      throw Error(it`Esercizio non valido.`);
    $('exercise-select').value = 'custom';
    $('exercise-text').value = x.text;
    $('exercise-code').value = checkScript(x.code);
    $('exercise-test').value = checkScript(x.test);
    $('exercise-result').textContent = it`Esercizio caricato, nessun codice eseguito.`;
  } catch (e) {
    status(errText(e), true);
  }
};
function invalidateRepro() {
  $('repro-output').textContent = '';
}
async function reproManifest(files, metadata) {
  const hashes = [];
  for (const [path, bytes] of files)
    hashes.push({ path, bytes: bytes.length, sha256: await hashBytes(bytes) });
  const scripts = [];
  for (const tab of metadata.tabs)
    scripts.push({ name: tab.name, sha256: await hashBytes(enc.encode(tab.code)) });
  let session = null;
  let seed = null;
  if (ready) {
    session = await r.evalRString(inner("paste(utils::capture.output(utils::sessionInfo()),collapse='\\n')"));
    seed = await r.evalRString(
      inner(
        "if(exists('.Random.seed',envir=.GlobalEnv,inherits=FALSE)) paste(utils::head(get('.Random.seed',envir=.GlobalEnv),10000),collapse=',') else ''",
      ),
    );
  }
  return {
    format: 'Lab_R-repro',
    version: 1,
    created: new Date().toISOString(),
    project: metadata.title,
    engine: VERSION,
    r: ready ? $('version').textContent : null,
    packages: versions(installed),
    requestedPackages: [...restoredPackages],
    sessionInfo: session,
    randomSeed: seed,
    files: hashes,
    scripts,
    notes: it`Versioni rilevate al momento della generazione; seed corrente.`,
  };
}
async function buildRepro(action = 'show') {
  rememberTab();
  const files = await snapshotFiles();
  const target = 'lab-r-repro.json';
  if (action === 'save') {
    if (files.has(target) && !confirm(it`Sovrascrivere ` + target + it` con il nuovo manifesto?`)) return;
    files.delete(target);
  }
  const result = await reproManifest(files, cleanIde(ide));
  const text = JSON.stringify(result, null, 2);
  if (action === 'save') {
    await putLocalFile(target, enc.encode(text));
    await persistFiles();
    await refreshFiles();
  }
  $('repro-output').textContent = text;
  if (action === 'download') download(text, target, 'application/json');
}
$('repro-build').onclick = () => fileOperation(it`Calcolo SHA-256 e sessionInfo…`, () => buildRepro());
$('repro-save').onclick = () => fileOperation(it`Salvataggio manifesto…`, () => buildRepro('save'));
$('repro-download').onclick = () => fileOperation(it`Preparazione manifesto…`, () => buildRepro('download'));

// Workspace navigation and presentation; all user text stays in textContent.
let commandMode = 'commands';
let commandReturn = null;
const commands = [
  [it`Avvia R`, 'retry'],
  [it`Esegui script`, 'run-all'],
  [it`Esegui istruzione o selezione`, 'run-selection'],
  [it`Segui lo script al rallentatore`, 'run-slow'],
  [it`Nuovo script`, 'new-script'],
  [it`Apri script`, 'open-script'],
  [it`Apri notebook R Markdown (.Rmd o .qmd)`, 'open-rmd'],
  [it`Scarica script`, 'save-script'],
  [it`Carica file e dati`, 'import-files'],
  [it`Backup progetto ZIP`, 'project-backup'],
  [it`Verifica sintassi`, 'syntax-check'],
  [it`Completa codice`, 'complete-code'],
  [it`Vai a riga`, 'go-line'],
  [it`Cerca negli script`, 'search-scripts'],
  [it`Crea checkpoint`, 'checkpoint'],
  [it`Editor a schermo intero`, 'focus-editor'],
  [it`Risultati a schermo intero`, 'focus-results'],
  [it`Dati e oggetti`, 'tab-env'],
  [it`Grafici`, 'tab-plots'],
  [it`Esecuzione passo passo`, 'tab-trace'],
  ['File', 'tab-files'],
  ['Notebook', 'tab-notebook'],
  [it`Pacchetti`, 'tab-packages'],
  [it`Riproducibilità`, 'tab-repro'],
  [it`Documentazione R`, 'tab-help'],
];
function openCommands(mode = 'commands') {
  if (purging) return;
  commandMode = mode;
  commandReturn = document.activeElement;
  $('command-title').textContent = mode === 'scripts' ? it`Cerca negli script aperti` : it`Comandi`;
  $('command-query').placeholder = mode === 'scripts' ? it`Testo da cercare…` : it`Cerca un comando…`;
  $('command-query').value = '';
  $('command-dialog').showModal();
  renderCommands();
  $('command-query').focus();
}
function closeCommands() {
  $('command-dialog').close();
  commandReturn?.focus?.();
}
function renderCommands() {
  const host = $('command-results');
  const q = $('command-query').value;
  host.replaceChildren();
  if (commandMode === 'scripts') {
    try {
      rememberTab();
    } catch (e) {
      empty(host, errText(e));
      return;
    }
    const results = searchScripts(ide.tabs, q);
    for (const result of results) {
      resource(host, `${result.name}:${result.line}`, result.text, [
        button(
          it`Apri`,
          () => {
            closeCommands();
            activateScript(result.name);
            $('quick-editor').click();
            editor.setSelectionRange(result.start, result.end);
            scrollEditorLine(result.line);
            cursor();
          },
          false,
        ),
      ]);
    }
    if (!results.length)
      empty(
        host,
        q
          ? it`Nessuna corrispondenza negli script aperti.`
          : it`Cerca nelle bozze di tutti gli script aperti.`,
      );
  } else {
    for (const [label, id] of commands.filter(([label]) =>
      label.toLocaleLowerCase().includes(q.toLocaleLowerCase()),
    )) {
      if (
        notebookActive &&
        [
          'run-selection',
          'run-slow',
          'syntax-check',
          'complete-code',
          'go-line',
          'checkpoint',
          'save-script',
        ].includes(id)
      )
        continue;
      if ($(id).hidden) continue;
      const target = $(id);
      const control = button(
        notebookActive && id === 'run-all' ? it`Esegui notebook` : label,
        () => {
          closeCommands();
          target.click();
        },
        false,
      );
      control.disabled = target.disabled;
      host.append(control);
    }
    if (!host.children.length) empty(host, it`Nessun comando corrispondente.`);
  }
}
document.addEventListener('click', e => {
  for (const menu of document.querySelectorAll('details.tool-menu[open]')) {
    if (!menu.contains(e.target) || e.target.closest('button')) menu.open = false;
  }
});
$('command-open').onclick = () => openCommands();
$('search-scripts').onclick = () => openCommands('scripts');
$('command-close').onclick = closeCommands;
$('command-query').oninput = renderCommands;
$('command-query').onkeydown = e => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    $('command-results').querySelector('button:not(:disabled)')?.focus();
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    $('command-results').querySelector('button:not(:disabled)')?.click();
  }
};
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (!$('command-dialog').open) openCommands();
  }
});
function scrollEditorLine(line) {
  editor.scrollTop = Math.max(0, (line - 4) * (parseFloat(getComputedStyle(editor).lineHeight) || 24));
  syncScroll();
}
function selectEditorLine(line) {
  const lines = editor.value.split('\n');
  const n = Math.max(1, Math.min(lines.length, line));
  const start = lines.slice(0, n - 1).reduce((sum, text) => sum + text.length + 1, 0);
  editor.focus();
  editor.setSelectionRange(start, start + lines[n - 1].length);
  scrollEditorLine(n);
  cursor();
}
$('go-line').onclick = () => {
  const value = prompt(it`Numero di riga`);
  if (value !== null && /^\d+$/.test(value.trim())) selectEditorLine(Number(value));
};
$('expand-plot').onclick = () => {
  const canvas = plots[plotIndex];
  if (!canvas) return;
  const img = document.createElement('img');
  img.src = canvas.toDataURL('image/png');
  img.alt = it`Grafico R ` + (plotIndex + 1);
  $('plot-large').replaceChildren(img);
  $('plot-size').textContent =
    it`${canvas.width} × ${canvas.height} pixel · dimensioni originali disponibili nel PNG`;
  $('plot-dialog').showModal();
};
$('plot-dialog-close').onclick = () => $('plot-dialog').close();
$('plot-dialog').addEventListener('close', () => {
  $('plot-large').replaceChildren();
});
function applySplit() {
  if (ide.split !== 57 || dragging || document.body.style.getPropertyValue('--notebook-share')) {
    document.body.style.setProperty('--notebook-share', ide.split + 'fr');
    document.body.style.setProperty('--notebook-side', 100 - ide.split + 'fr');
  }
  document.body.style.setProperty('--editor-share', ide.split + 'fr');
  document.body.style.setProperty('--results-share', 100 - ide.split + 'fr');
  $('workspace-divider').setAttribute('aria-valuenow', String(ide.split));
}
const divider = $('workspace-divider');
let dragging = false;
function moveDivider(event) {
  if (!dragging) return;
  const rect = document.querySelector('.workbench-grid').getBoundingClientRect();
  const width = document.querySelector('.explorer-panel').getBoundingClientRect().width;
  ide.split = Math.max(
    30,
    Math.min(70, Math.round(((event.clientX - rect.left - width) / (rect.width - width - 10)) * 100)),
  );
  applySplit();
}
divider.addEventListener('pointerdown', e => {
  if (purging || projectChanging) return;
  dragging = true;
  divider.setPointerCapture(e.pointerId);
  moveDivider(e);
});
divider.addEventListener('pointermove', moveDivider);
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
  divider.addEventListener(type, () => {
    if (dragging) {
      dragging = false;
      saveIde();
    }
  });
divider.addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || purging) return;
  e.preventDefault();
  ide.split =
    e.key === 'Home'
      ? 30
      : e.key === 'End'
        ? 70
        : Math.max(30, Math.min(70, ide.split + (e.key === 'ArrowLeft' ? -2 : 2)));
  applySplit();
  saveIde();
});

init().catch(e => {
  status(it`Avvio interfaccia non riuscito: ` + boundedText(errText(e)), true);
});
