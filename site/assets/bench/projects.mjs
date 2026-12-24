// The projects of this browser: switch, rename, duplicate, delete.
import { both, it } from '../common/i18n.mjs';
import { MAX_PROJECT } from '../common/limits.mjs';
import { MANIFEST, checkLocalFiles, checkedSize, scriptName } from '../common/paths.mjs';
import { VERSION } from '../common/webr.mjs';
import { makeZip } from '../common/zip.mjs';
import { renderCatalog } from './catalog.mjs';
import { checkedPackages } from './checks.mjs';
import { fileOperation, notebookStructureLocked, ui } from './controls.mjs';
import { download } from './elements.mjs';
import { closeRuntime, starting } from './engine.mjs';
import { fileBytes, fileEntries } from './files.mjs';
import { applyPreferences } from './layout.mjs';
import { freezeLocalSession } from './local-data.mjs';
import { errText, log, status } from './messages.mjs';
import { notebookRunning } from './notebook-run.mjs';
import { renderNotebook } from './notebook.mjs';
import {
  IDE_FILE,
  availableArchiveName,
  cleanArchive,
  cleanIde,
  cleanRegistry,
  draftArchive,
  validTitle,
} from './record.mjs';
import {
  TAB_KEY,
  autosaveTimer,
  restoreTabCopy,
  saveFailures,
  saveQueue,
  scheduleSave,
  snapshotState,
  updateSaveStatus,
} from './saving.mjs';
import { rememberTab, renderScriptTabs } from './scripts.mjs';
import { $, bench, editor, enc, nameField } from './state.mjs';
import { STATE_KEY, getLocal, setBatch } from './storage.mjs';
import { loadExercise } from './teaching.mjs';

function renderProjectSelect() {
  const s = $('project-select');
  s.replaceChildren();
  for (const p of bench.registry) {
    const o = document.createElement('option');
    o.value = p.id;
    o.textContent = p.title;
    s.append(o);
  }
  s.value = bench.activeProject;
  $('explorer-project').textContent = bench.ide.title;
}
export async function snapshotFiles() {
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
  return cleanArchive({ state: snapshotState(), files: [...files], ide: bench.ide });
}
function newProject(title) {
  return cleanArchive({
    state: { name: it`analisi.R`, code: it`# Nuovo progetto\n`, packages: [] },
    files: [],
    ide: {
      title,
      tabs: [{ name: it`analisi.R`, code: it`# Nuovo progetto\n` }],
      cells: [],
      layout: bench.ide.layout,
      profile: bench.ide.profile,
      font: bench.ide.font,
      width: bench.ide.width,
      split: bench.ide.split,
    },
  });
}
function randomID() {
  return [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function switchProject(target, mode = 'open', title = '') {
  if (bench.purging || bench.projectChanging || bench.busy || starting || notebookRunning) return;
  if (bench.sessionOnly) {
    status(
      it`La gestione multiprogetto richiede il salvataggio locale. Disattiva la modalità senza salvataggi.`,
      true,
    );
    renderProjectSelect();
    return;
  }
  if (mode === 'open' && target === bench.activeProject) return;
  if (
    !confirm(
      it`Cambiare progetto? Script e file saranno salvati localmente; gli oggetti in memoria R e i grafici non esportati andranno persi.`,
    )
  ) {
    renderProjectSelect();
    return;
  }
  bench.projectChanging = true;
  bench.busy = true;
  document.querySelector('.r-terminal').inert = true;
  ui();
  status(it`Salvataggio e cambio progetto…`);
  clearTimeout(autosaveTimer);
  editor.disabled = true;
  nameField.disabled = true;
  try {
    await saveQueue;
    const old = await archiveCurrent();
    let next;
    let reg = bench.registry.slice();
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
        ['project:' + bench.activeProject, old],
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
    bench.purging = true;
    location.reload();
  } catch (e) {
    bench.projectChanging = false;
    bench.busy = false;
    document.querySelector('.r-terminal').inert = bench.purging;
    editor.disabled = false;
    nameField.disabled = false;
    renderProjectSelect();
    status(it`Cambio progetto non riuscito: ` + errText(e), true);
    ui();
    if (!bench.purging) scheduleSave();
  }
}
async function projectMetadataOperation(label, operation) {
  if (notebookStructureLocked() || !bench.initialized) return;
  if (bench.sessionOnly) {
    status(it`Salvataggio sospeso.`, true);
    return;
  }
  const terminal = document.querySelector('.r-terminal');
  terminal.inert = true;
  bench.projectChanging = true;
  bench.busy = true;
  clearTimeout(autosaveTimer);
  ui();
  status(label);
  try {
    await saveQueue;
    if (!bench.purging) await operation();
  } catch (error) {
    if (!bench.purging) status(errText(error), true);
  } finally {
    bench.projectChanging = false;
    bench.busy = false;
    terminal.inert = bench.purging;
    ui();
    if (!bench.purging) scheduleSave();
  }
}
export async function projectSnapshot() {
  const active = rememberTab();
  const metadata = cleanIde(bench.ide);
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
    packages: checkedPackages(bench.restoredPackages),
    engine: VERSION,
  };
  return { files, manifest, metadata };
}
export function downloadProject({ files, manifest }) {
  const entries = [...files, [MANIFEST, enc.encode(JSON.stringify(manifest, null, 2))]];
  download(makeZip(entries), both('ars-programmandi-r-progetto.zip', 'ars-programmandi-r-project.zip'));
}
async function backupProject() {
  downloadProject(await projectSnapshot());
}
export async function initializeIde() {
  try {
    bench.registry = cleanRegistry(await getLocal('registry'));
    const id = await getLocal('active-project');
    if (bench.registry.some(p => p.id === id)) bench.activeProject = id;
    const saved = await getLocal('ide');
    if (saved !== undefined) bench.ide = cleanIde(saved);
  } catch (e) {
    log(it`Progetti locali non disponibili: ` + errText(e), 'warning');
  }
  bench.ide.title = bench.registry.find(p => p.id === bench.activeProject)?.title ?? it`Progetto iniziale`;
  bench.activeScript = scriptName(nameField.value);
  try {
    rememberTab();
  } catch {
    bench.ide = cleanIde({ ...bench.ide, tabs: [{ name: bench.activeScript, code: editor.value }] });
  }
  restoreTabCopy();
  renderProjectSelect();
  renderScriptTabs();
  applyPreferences();
  renderNotebook();
  renderCatalog();
  loadExercise('descriptive');
}

export function connect() {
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
      const title = prompt(it`Nome della copia`, bench.ide.title + it` (copia)`);
      if (title !== null) switchProject(null, 'duplicate', validTitle(title));
    } catch (e) {
      status(errText(e), true);
    }
  };
  $('project-rename').onclick = () =>
    projectMetadataOperation(it`Rinomina del progetto…`, async () => {
      const answer = prompt(it`Nuovo nome del progetto`, bench.ide.title);
      if (answer === null) return;
      const title = validTitle(answer);
      rememberTab();
      const next = cleanRegistry(
        bench.registry.map(p => (p.id === bench.activeProject ? { ...p, title } : p)),
      );
      await setBatch([
        ['registry', next],
        ['ide', cleanIde({ ...bench.ide, title })],
      ]);
      if (bench.purging) return;
      bench.registry = next;
      // Never replace live cells/tabs with a snapshot taken before an async write.
      bench.ide.title = title;
      saveFailures.delete('ide');
      updateSaveStatus();
      renderProjectSelect();
      status(it`Progetto rinominato.`);
    });
  $('project-delete').onclick = () =>
    projectMetadataOperation(it`Eliminazione progetto archiviato…`, async () => {
      const other = bench.registry.filter(p => p.id !== bench.activeProject);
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
      const next = bench.registry.filter(p => p.id !== matches[0].id);
      await setBatch([['registry', next]], ['project:' + matches[0].id]);
      if (bench.purging) return;
      bench.registry = next;
      renderProjectSelect();
      status(it`Progetto archiviato eliminato.`);
    });
  window.addEventListener('storage', e => {
    if (e.key === 'lab-r-project-change' && e.newValue && !bench.purging) {
      freezeLocalSession();
      status(it`Progetto cambiato in un’altra scheda. Ricarica prima di continuare.`);
    }
  });
  $('project-backup').onclick = () => fileOperation(it`Preparazione backup ZIP…`, backupProject);
}
