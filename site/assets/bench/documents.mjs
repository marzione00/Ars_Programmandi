// Script or notebook: which document is on the screen, and the list of those in the project.
import { it } from '../common/i18n.mjs';
import { userPath } from '../common/paths.mjs';
import { fileOperation, notebookStructureLocked, ui } from './controls.mjs';
import { closeFilePreview, fileButton, fileBytes, showRmdSource } from './files.mjs';
import { toggleFocus, updateWorkbenchLayout } from './layout.mjs';
import { errText, log, status } from './messages.mjs';
import { checkNotebookData } from './notebook-data.mjs';
import { openNotebook } from './notebook-file.mjs';
import { renderNotebook } from './notebook.mjs';
import { cleanIde, switchNotebook } from './record.mjs';
import { RMD_EXT } from './rmd.mjs';
import { saveIde } from './scripts.mjs';
import { $, bench } from './state.mjs';

// R Markdown is a source document. The inspector (files, plots, console)
// can change independently and must never hide or replace the active lesson.
export let notebookActive = false;
export let projectPaths = [];
let documentPaths = [];
export function hasNotebook(path) {
  return bench.ide.doc?.name === path || (bench.ide.drafts ?? []).some(d => d.doc?.name === path);
}
export function showDocument() {
  if (document.body.dataset.focus === 'results') toggleFocus('results');
  selectSource(true);
  document.querySelector('.source-panel').scrollIntoView({ block: 'start' });
  if (bench.ide.doc) $('rmd-title').focus({ preventScroll: true });
  else $('open-rmd').focus({ preventScroll: true });
}
export function selectSource(notebook) {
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
export function syncDocumentView() {
  document.body.dataset.rmd = String(notebookActive);
  $('source-title').textContent = notebookActive ? '01 / Notebook' : it`01 / Editor R`;
  $('script-view').hidden = notebookActive;
  document.querySelector('.filename-label').hidden = notebookActive;
  $('panel-notebook').hidden = !notebookActive;
  $('notebook-close').hidden = !notebookActive || !bench.ide.doc;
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
    b.setAttribute('aria-current', String(!notebookActive && b.textContent === bench.activeScript));
  for (const b of $('notebook-tabs').children)
    b.setAttribute('aria-current', String(notebookActive && b.dataset.path === (bench.ide.doc?.name ?? '')));
  for (const b of $('explorer-files').querySelectorAll('[data-path]'))
    b.setAttribute('aria-current', String(notebookActive && b.dataset.path === bench.ide.doc?.name));
}
export function selectNotebook(path) {
  if (path === bench.ide.doc?.name) {
    showDocument();
    return;
  }
  return fileOperation(it`Apertura notebook…`, () => openProjectDocument(path));
}
export function goNotebook() {
  if (bench.ide.doc || bench.ide.cells.length || !documentPaths.length) return showDocument();
  return selectNotebook(documentPaths[0]);
}
export async function resumeNotebook() {
  const requested = new URLSearchParams(location.search).get('notebook') === '1';
  if (bench.ide.doc) {
    editProse(false);
    extraTools(false);
    showDocument();
    return;
  }
  if (documentPaths.length && (!bench.ide.cells.length || requested)) {
    try {
      await openProjectDocument(documentPaths[0]);
    } catch (e) {
      log(errText(e), 'warning');
      status(errText(e), true);
    }
  } else if (requested || bench.ide.cells.length) {
    showDocument();
  }
}
export function refreshDocumentChoices(entries) {
  projectPaths = entries.map(([path]) => path);
  renderDocumentChoices();
}
function renderDocumentChoices() {
  const paths = new Set(projectPaths.filter(path => RMD_EXT.test(path)));
  for (const draft of [...(bench.ide.drafts ?? []), bench.ide]) if (draft.doc) paths.add(draft.doc.name);
  documentPaths = [...paths].sort((a, b) => a.localeCompare(b, 'it', { numeric: true }));
  const select = $('rmd-files');
  const tabs = $('notebook-tabs');
  tabs.replaceChildren();
  select.replaceChildren(new Option(it`Scegli un notebook`, ''));
  // Keep the entire project available in the picker. Limit the width and
  // number of shortcuts in the source strip for very large projects.
  const shortcuts = new Set(documentPaths.slice(0, 24));
  if (bench.ide.doc) shortcuts.add(bench.ide.doc.name);
  for (const path of documentPaths) {
    select.append(new Option(path, path));
    if (!shortcuts.has(path)) continue;
    const b = fileButton(path.split('/').at(-1), () => selectNotebook(path));
    b.title = path;
    b.dataset.path = path;
    tabs.append(b);
  }
  if ((!bench.ide.doc && bench.ide.cells.length) || (bench.ide.drafts ?? []).some(d => !d.doc)) {
    const classic = fileButton(it`Notebook senza titolo`, () =>
      fileOperation(it`Apertura notebook…`, () => {
        bench.ide = switchNotebook(bench.ide, null);
        displayNotebook();
      }),
    );
    classic.dataset.path = '';
    tabs.append(classic);
  }
  select.value = bench.ide.doc?.name ?? '';
  $('rmd-choice').hidden = !documentPaths.length;
  syncDocumentView();
  checkNotebookData();
}
export function editProse(edit) {
  $('panel-notebook').dataset.edit = String(edit);
  $('notebook-edit').textContent = edit ? it`Lettura` : it`Modifica testo`;
  $('notebook-edit').setAttribute('aria-pressed', String(edit));
  if (!edit && bench.ide.doc)
    for (const ta of $('notebook-cells').querySelectorAll('[data-type=text] textarea')) ta.hidden = true;
}
export function extraTools(show) {
  $('extra-tools').hidden = !show;
  $('notebook-more').setAttribute('aria-expanded', String(show));
  $('panel-notebook').dataset.more = String(show);
}
export function displayNotebook() {
  $('notebook-progress').hidden = true;
  editProse(false);
  extraTools(!bench.ide.doc);
  renderNotebook();
  renderDocumentChoices();
  showDocument();
  saveIde();
}

// Keep text distinct from R scripts: the document limit and the encodings differ.
export function notebookText(bytes) {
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
export async function openProjectDocument(path, reload = false) {
  if (!reload && hasNotebook(path)) {
    if (bench.ide.doc?.name === path) return showDocument();
    bench.ide = switchNotebook(bench.ide, path);
    displayNotebook();
    return;
  }
  if (!userPath(path) || !RMD_EXT.test(path)) throw Error(it`Scegli un file .Rmd o .qmd.`);
  const bytes = await fileBytes(path);
  if (bench.purging) return;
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
    $('rmd-files').value = bench.ide.doc?.name || '';
  }
}

export function connect() {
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
    if (notebookStructureLocked() || !bench.ide.doc) return;
    if (
      !confirm(
        it`Chiudere ` +
          bench.ide.doc.name +
          it`? Le modifiche non salvate nel file e i risultati della scheda andranno persi.`,
      )
    )
      return;
    const drafts = [...(bench.ide.drafts ?? [])];
    const last = drafts.pop();
    bench.ide = cleanIde({ ...bench.ide, doc: last?.doc, cells: last?.cells ?? [], drafts });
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
  $('rmd-files').onchange = e => {
    const path = e.target.value;
    if (path) selectNotebook(path);
    else $('rmd-files').value = bench.ide.doc?.name ?? '';
  };
  $('open-notebook-file').onclick = () => $('rmd-picker').click();
  $('notebook-start').onclick = () => $('retry').click();
}
