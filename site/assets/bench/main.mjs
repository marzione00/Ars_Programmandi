// The analysis bench of R (r.html). This module starts everything; each of the others has one task and wires its own
// controls in connect().
import { EN, it } from '../common/i18n.mjs';
import { MAX_SCRIPT } from '../common/limits.mjs';
import { offline } from '../common/offline.mjs';
import { checkLocalFiles } from '../common/paths.mjs';
import { admitted } from '../common/portal.mjs';
import { boundedText } from '../common/text.mjs';
import { connect as connectCatalog } from './catalog.mjs';
import { checkedState } from './checks.mjs';
import { connect as connectCommands } from './commands.mjs';
import { connect as connectConfinement } from './confinement.mjs';
import { ui } from './controls.mjs';
import { connect as connectDocuments, resumeNotebook } from './documents.mjs';
import { connect as connectEditorTools } from './editor-tools.mjs';
import { connect as connectEditor, renderEditor } from './editor.mjs';
import { connect as connectElements } from './elements.mjs';
import { boot, connect as connectEngine } from './engine.mjs';
import { connect as connectExplorer } from './explorer.mjs';
import { connect as connectFiles, refreshFiles } from './files.mjs';
import { connect as connectHelp } from './help.mjs';
import { connect as connectImporting } from './importing.mjs';
import { connect as connectLayout, showTab } from './layout.mjs';
import { connect as connectLibraryCache } from './library-cache.mjs';
import { connect as connectLocalData } from './local-data.mjs';
import { connect as connectMessages, errText, status } from './messages.mjs';
import { connect as connectNotebookData } from './notebook-data.mjs';
import { connect as connectNotebookFile } from './notebook-file.mjs';
import { connect as connectNotebookRun } from './notebook-run.mjs';
import { connect as connectNotebook } from './notebook.mjs';
import { connect as connectPackages } from './packages.mjs';
import { connect as connectPlots, renderPlot } from './plots.mjs';
import { connect as connectProjectFile } from './project-file.mjs';
import { connect as connectProjects, initializeIde } from './projects.mjs';
import { connect as connectReproducibility } from './reproducibility.mjs';
import { connect as connectRun } from './run.mjs';
import { connect as connectSaving, takeSaving } from './saving.mjs';
import { connect as connectScripts } from './scripts.mjs';
import { $, bench, editor, nameField } from './state.mjs';
import { STATE_KEY, getLocal } from './storage.mjs';
import { connect as connectTeaching } from './teaching.mjs';
import { connect as connectViewer } from './viewer.mjs';

/** What the browser has kept of the open project: its state, and its files in bench.localFiles. */
async function savedState() {
  let state = null;
  let project = 'initial';
  try {
    const stored = await getLocal('active-project');
    if (typeof stored === 'string' && /^(initial|[a-f0-9]{32})$/.test(stored)) project = stored;
    const saved = await getLocal('state');
    if (saved !== undefined) state = checkedState(saved);
    const files = await getLocal('files');
    if (files !== undefined) bench.localFiles = checkLocalFiles(files);
  } catch {
    $('autosave').textContent = it`Archivio locale non disponibile o non valido`;
  }
  return lastChanges(project) ?? state;
}
// The script of a page closed too soon, written apart by saving.mjs. The first versions did not write its project.
function lastChanges(project) {
  try {
    const latest = localStorage.getItem(STATE_KEY);
    if (!latest || latest.length >= MAX_SCRIPT * 6 + 100000) return null;
    const emergency = JSON.parse(latest);
    if (emergency.project === project) return checkedState(emergency.state);
    if (project === 'initial' && !Object.hasOwn(emergency, 'project')) return checkedState(emergency);
  } catch {
    /* what was written apart cannot be read: the copy in the database counts */
  }
  return null;
}
// On an address shared with other sites R starts only when the user asks for it.
const isShared = () =>
  location.hostname.endsWith('.github.io') &&
  location.pathname.split('/').filter(Boolean).length > 0 &&
  !/^\/(?:index|r)\.html$/.test(location.pathname);

async function init() {
  showTab('console');
  ui();
  renderPlot();
  // The local copy is read only after the other tab, if any, has kept or left the right to write it.
  if (!(await takeSaving())) bench.savedElsewhere = bench.sessionOnly = true;
  const state = await savedState();
  if (bench.purging) return;
  bench.restoredPackages = state?.packages ?? [];
  editor.value =
    state?.code ?? it`# Analisi scientifica in R\n# Carica i dati da «Carica dati» o apri un progetto.\n`;
  nameField.value = state?.name ?? it`analisi.R`;
  renderEditor();
  bench.filesReady = true;
  bench.initialized = true;
  await initializeIde();
  $('session-only').checked = bench.sessionOnly;
  if (bench.sessionOnly) $('autosave').textContent = it`Salvataggio sospeso`;
  await refreshFiles();
  await resumeNotebook();
  ui();
  if (!isShared()) {
    boot();
    return;
  }
  $('origin-warning').textContent =
    it`Origine GitHub Pages condivisa con possibili altri siti. Per un isolamento maggiore usa un’origine web dedicata. L’avvio di R è manuale in questa configurazione.`;
  $('origin-warning').hidden = false;
  status(it`Prima di avviare R, leggi l’avviso di sicurezza.`);
  $('retry').textContent = it`Avvia R`;
  ui();
}

// Inside another page the bench runs only in the window of the author's site; HTTP frame-ancestors is still required for
// robust protection.
if (!(await admitted())) {
  document.body.replaceChildren(
    document.createTextNode(it`Ars Programmandi: apri il laboratorio direttamente, non dentro un iframe.`),
  );
  throw new Error(it`Ars Programmandi non consente l’esecuzione in iframe.`);
}

// The order counts where two modules listen to the same key.
for (const connect of [
  connectLocalData,
  connectConfinement,
  connectLayout,
  connectElements,
  connectSaving,
  connectEditor,
  connectScripts,
  connectFiles,
  connectImporting,
  connectNotebookData,
  connectDocuments,
  connectViewer,
  connectPackages,
  connectHelp,
  connectPlots,
  connectMessages,
  connectRun,
  connectProjectFile,
  connectEngine,
  connectProjects,
  connectTeaching,
  connectExplorer,
  connectEditorTools,
  connectReproducibility,
  connectCatalog,
  connectLibraryCache,
  connectNotebook,
  connectNotebookRun,
  connectNotebookFile,
  connectCommands,
])
  connect();
offline({ keep: EN }).catch(() => {
  $('pwa-note').textContent += it` Cache applicazione non disponibile.`;
});

init().catch(e => {
  status(it`Avvio interfaccia non riuscito: ` + boundedText(errText(e)), true);
});
