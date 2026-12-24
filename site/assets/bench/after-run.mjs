// After a run: the panels are updated, the files that R has written are saved.
import { it } from '../common/i18n.mjs';
import { MAX_ENTRIES, MAX_FILE, MAX_PROJECT } from '../common/limits.mjs';
import { checkLocalFiles, userPath } from '../common/paths.mjs';
import { ROOT, rQuote } from '../common/webr.mjs';
import { raw } from './engine.mjs';
import { fileBytes, refreshFiles } from './files.mjs';
import { errText, log } from './messages.mjs';
import { refreshPackages } from './packages.mjs';
import { persistFiles, persistState, saveFailures, updateSaveStatus } from './saving.mjs';
import { saveIde } from './scripts.mjs';
import { $, bench } from './state.mjs';
import { loadDataPage, refreshEnv } from './viewer.mjs';

// Each panel is updated on its own: one that fails must not stop the others, nor the saving.
export async function refreshAfterRun() {
  const step = async (label, action) => {
    try {
      await action();
    } catch (e) {
      log(label + it`: aggiornamento non riuscito. ` + errText(e), 'warning');
    }
  };
  if (bench.ide.profile !== 'lite') await step(it`Oggetti in memoria`, refreshEnv);
  if (bench.viewerName && !$('data-viewer').hidden)
    try {
      await loadDataPage();
    } catch {
      $('data-viewer').hidden = true;
      bench.viewerName = '';
      bench.viewerData = null;
    }
  await step('File', refreshFiles);
  await step(it`Pacchetti`, refreshPackages);
  if (!bench.sessionOnly && bench.ide.profile !== 'lite')
    await step(it`Salvataggio dei file`, checkpointFiles);
  await persistState();
  await saveIde();
}
// Files changed by the last run: read again only when size or time differ, then saved. A file beyond the
// limits stays in the session and is reported; the others are saved all the same.
let fileStamps = new Map();
export let unsavedFiles = [];
async function checkpointFiles() {
  const rows = await raw(
    `p <- list.files(${rQuote(ROOT)}, recursive=TRUE, all.files=TRUE, no..=TRUE)
    if (length(p) > ${MAX_ENTRIES}) stop('${it`Troppi file nella cartella di progetto`}')
    z <- file.info(file.path(${rQuote(ROOT)}, p), extra_cols=FALSE)
    times <- sprintf('%.6f/%.6f', as.numeric(z$mtime), as.numeric(z$ctime))
    as.character(rbind(p, sprintf('%.0f', z$size), times))`,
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
    const saved = bench.localFiles.get(path);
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
  if (changed || next.size !== bench.localFiles.size) {
    bench.localFiles = checkLocalFiles([...next]);
    await persistFiles();
  }
  updateSaveStatus();
}
