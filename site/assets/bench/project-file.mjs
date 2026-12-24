// A project as a ZIP archive: export and open.
import { it } from '../common/i18n.mjs';
import { MAX_PROJECT } from '../common/limits.mjs';
import { WORKSPACE, checkedSize } from '../common/paths.mjs';
import { ROOT, rQuote } from '../common/webr.mjs';
import { readZip } from '../common/zip.mjs';
import { checkProject, checkedState } from './checks.mjs';
import { exclusive, fileOperation } from './controls.mjs';
import { resumeNotebook } from './documents.mjs';
import { setEditor } from './editor.mjs';
import { dismissDownload } from './elements.mjs';
import { closeFilePreview, refreshFiles } from './files.mjs';
import { errText, log } from './messages.mjs';
import { renderNotebook } from './notebook.mjs';
import { refreshPackages } from './packages.mjs';
import { downloadProject, projectSnapshot } from './projects.mjs';
import { IDE_FILE, cleanIde } from './record.mjs';
import { invalidateRepro } from './reproducibility.mjs';
import {
  TAB_KEY,
  autosaveTimer,
  saveFailures,
  saveQueue,
  scheduleSave,
  updateSaveStatus,
  writeEmergency,
} from './saving.mjs';
import { renderScriptTabs } from './scripts.mjs';
import { $, bench, consoleInput, dec } from './state.mjs';
import { STATE_KEY, setBatch } from './storage.mjs';
import { loadExercise } from './teaching.mjs';
import { refreshEnv } from './viewer.mjs';

async function exportProject() {
  const snapshot = await projectSnapshot();
  const file = await bench.webR.evalRString("base::tempfile(pattern='lab-r-export-',fileext='.RData')");
  try {
    await bench.webR.evalRVoid('base::save.image(file=' + rQuote(file) + ',safe=FALSE)');
    checkedSize(await bench.webR.evalRNumber('base::as.numeric(base::file.info(' + rQuote(file) + ')$size)'));
    snapshot.files.set(WORKSPACE, new Uint8Array(await bench.webR.FS.readFile(file)));
    downloadProject(snapshot);
    log(it`Progetto esportato.`, 'info');
  } finally {
    await bench.webR.evalRVoid('base::unlink(' + rQuote(file) + ')');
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
    title: bench.ide.title,
    layout: bench.ide.layout,
    profile: bench.ide.profile,
    font: bench.ide.font,
    width: bench.ide.width,
    split: bench.ide.split,
  });
}
// Stage both generations in the same R session: packages and mounted libraries stay available.
async function stageProject(project, restoreObjects) {
  const engine = bench.webR;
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
    for (const path of project.files.keys()) {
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
            { cause: error },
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
    bench.ready &&
    !!project.workspace &&
    confirm(
      it`Ripristinare anche gli oggetti RData? La deserializzazione e l’uso degli oggetti possono eseguire codice. Premi Annulla per aprire solo script e file.`,
    );
  const terminal = document.querySelector('.r-terminal');
  terminal.inert = true;
  bench.projectChanging = true;
  clearTimeout(autosaveTimer);
  let transaction;
  let committed = false;
  try {
    await saveQueue;
    if (bench.ready) transaction = await stageProject(project, restoreObjects);
    if (bench.purging) throw Error(it`Sessione chiusa.`);
    try {
      if (transaction) await transaction.commit();
      if (bench.purging) throw Error(it`Sessione chiusa.`);
      if (!bench.sessionOnly) {
        await setBatch([
          ['state', state],
          ['files', [...project.files]],
          ['ide', nextIde],
        ]);
        for (const key of ['state', 'files', 'ide']) saveFailures.delete(key);
        updateSaveStatus();
      }
    } catch (error) {
      if (transaction && !bench.purging) await transaction.rollback();
      throw error;
    }
    committed = true;
    bench.localFiles = project.files;
    bench.restoredPackages = project.packages;
    bench.ide = nextIde;
    bench.activeScript = project.activeScript;
    setEditor(project.code, bench.activeScript);
    renderScriptTabs();
    renderNotebook();
    invalidateRepro();
    $('clear-plots').click();
    $('clear-console').click();
    $('data-viewer').hidden = true;
    bench.viewerName = '';
    bench.viewerData = null;
    bench.viewerRows = [];
    bench.viewerHead = [];
    closeFilePreview();
    dismissDownload();
    bench.history = [];
    bench.historyIndex = 0;
    consoleInput.value = '';
    $('help-output').replaceChildren();
    $('exercise-select').value = 'descriptive';
    loadExercise('descriptive');
    if (!bench.sessionOnly)
      try {
        localStorage.removeItem(STATE_KEY);
        localStorage.removeItem(TAB_KEY);
      } catch {}
    await refreshFiles();
    await resumeNotebook();
    if (bench.ready) {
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
    bench.projectChanging = false;
    if (!bench.purging) {
      if (committed) writeEmergency(state);
      scheduleSave();
    }
  }
}

export function connect() {
  $('export-project').onclick = () => exclusive(it`Esportazione progetto ZIP…`, exportProject);
  $('open-project').onclick = () => $('project-picker').click();
  $('project-picker').onchange = e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) fileOperation(it`Lettura progetto ZIP…`, () => openProjectFile(file));
  };
}
