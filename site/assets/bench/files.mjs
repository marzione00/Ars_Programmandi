// The files of the project in the file system of R: list, preview, move, download.
import { it } from '../common/i18n.mjs';
import { MAX_ENTRIES, MAX_FILE, MAX_PROJECT, MAX_SCRIPT } from '../common/limits.mjs';
import { checkedSize, checkedTree, scriptName, userPath, validPath } from '../common/paths.mjs';
import { textPreview } from '../common/text.mjs';
import { ROOT, rQuote } from '../common/webr.mjs';
import { makeZip } from '../common/zip.mjs';
import { checkScript, decodeScript } from './checks.mjs';
import { fileOperation } from './controls.mjs';
import {
  hasNotebook,
  notebookText,
  openProjectDocument,
  refreshDocumentChoices,
  selectNotebook,
} from './documents.mjs';
import { insert, replaceEditor } from './editor.mjs';
import { button, download, empty, formatSize, resource } from './elements.mjs';
import { raw, starting } from './engine.mjs';
import { applyFileFilter, refreshExplorer } from './explorer.mjs';
import { renderNotebook } from './notebook.mjs';
import { invalidateRepro } from './reproducibility.mjs';
import { RMD_EXT } from './rmd.mjs';
import { persistFiles, persistState } from './saving.mjs';
import { rememberTab, renderScriptTabs, saveIde } from './scripts.mjs';
import { $, bench, editor, enc, nameField } from './state.mjs';

let previewUrl = null;
export function absPath(path) {
  if (!validPath(path)) throw new Error(it`Percorso di progetto non valido.`);
  return ROOT + '/' + path;
}
export async function assertNoLinks(path) {
  const absolute = absPath(path);
  const parts = absolute.split('/').filter(Boolean);
  const ancestors = parts.map((_, i) => '/' + parts.slice(0, i + 1).join('/'));
  const code = `base::local({
    z <- base::Sys.readlink(base::c(${ancestors.map(rQuote).join(',')}))
    if (base::any(!base::is.na(z) & base::nzchar(z)))
      base::stop('${it`Collegamenti simbolici non consentiti nei file del progetto`}')
  })`;
  await bench.webR.evalRVoid(code);
}
async function mkdirParent(path) {
  await assertNoLinks(path);
  const dir = absPath(path).split('/').slice(0, -1).join('/');
  await bench.webR.evalRVoid(`base::dir.create(${rQuote(dir)}, recursive=TRUE, showWarnings=FALSE)`);
  await assertNoLinks(path);
}
export async function writeFile(path, data) {
  checkedSize(data.byteLength);
  await mkdirParent(path);
  await bench.webR.FS.writeFile(absPath(path), new Uint8Array(data));
}
async function readFile(path) {
  await assertNoLinks(path);
  const size = await bench.webR.evalRNumber(
    `base::as.numeric(base::file.info(${rQuote(absPath(path))})$size)`,
  );
  checkedSize(size);
  const data = new Uint8Array(await bench.webR.FS.readFile(absPath(path)));
  checkedSize(data.length);
  return data;
}
async function listFiles() {
  const list = await raw(
    `base::local({
      p <- base::list.files(${rQuote(ROOT)}, recursive=TRUE, all.files=TRUE, include.dirs=FALSE, no..=TRUE)
      if (base::length(p) > ${MAX_ENTRIES}) base::stop('${it`Troppi file nella cartella di progetto`}')
      p
    })`,
  );
  if (!Array.isArray(list) || list.length > MAX_ENTRIES)
    throw new Error(it`Troppi file nella cartella di progetto.`);
  return list.filter(userPath);
}
export async function fileEntries() {
  if (!bench.ready) return [...bench.localFiles].map(([f, d]) => [f, d.length]);
  const names = await listFiles();
  if (!names.length) return [];
  const sizes = await raw(
    `base::local({
      p <- base::c(${names.map(rQuote).join(',')})
      z <- base::file.info(base::file.path(${rQuote(ROOT)}, p))$size
      base::ifelse(base::is.na(z), '?', base::as.character(z))
    })`,
  );
  if (!Array.isArray(sizes) || sizes.length !== names.length) throw new Error(it`Elenco file incoerente.`);
  return names.map((f, i) => [f, Number(sizes[i])]);
}
export async function fileBytes(f) {
  if (!userPath(f)) throw new Error(it`Percorso riservato o non valido.`);
  if (bench.ready) return await readFile(f);
  const data = bench.localFiles.get(f);
  if (!data) throw new Error(it`File non disponibile.`);
  checkedSize(data.length);
  return new Uint8Array(data);
}
export function fileButton(label, fn) {
  const b = button(label, fn, false);
  b.dataset.file = '';
  b.disabled = !bench.filesReady || bench.busy || starting;
  return b;
}
export function closeFilePreview() {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }
  $('file-preview').hidden = true;
  $('file-preview-body').replaceChildren();
}
export function showRmdSource(host, bytes) {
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
export async function viewFile(f, size) {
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
export async function refreshFiles() {
  invalidateRepro();
  const list = $('file-list');
  const entries = await fileEntries();
  refreshExplorer(entries);
  refreshDocumentChoices(entries);
  list.replaceChildren();
  $('file-summary').textContent =
    `${entries.length} file · ${formatSize(entries.reduce((n, [, size]) => n + (Number.isFinite(size) ? size : 0), 0))} · ${bench.ready ? it`cartella R /lab-r` : it`archivio locale in attesa di R`}`;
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
            if (bench.ready) {
              await assertNoLinks(f);
              await bench.webR.evalRVoid(`base::unlink(${rQuote(absPath(f))})`);
            }
            bench.localFiles.delete(f);
            closeFilePreview();
            await persistFiles();
            await refreshFiles();
          });
      }),
    );
    resource(list, f, Number.isFinite(size) ? formatSize(size) : 'File', actions);
    if (RMD_EXT.test(f) && !bench.purging) {
      const label = list.lastElementChild.querySelector('strong');
      const open = fileButton(f, () => selectNotebook(f));
      open.className = 'open-file-name';
      label.replaceChildren(open);
    }
  }
  applyFileFilter();
}
export async function putLocalFile(n, data) {
  if (bench.purging || !userPath(n)) throw new Error(it`Percorso non consentito.`);
  checkedSize(data.byteLength);
  const existing = await fileEntries();
  checkedTree([...new Set([...existing.map(([p]) => p), ...bench.localFiles.keys(), n])]);
  const total = [...bench.localFiles].reduce((s, [f, d]) => s + (f === n ? 0 : d.length), data.length);
  const runtimeTotal = existing.reduce(
    (s, [f, d]) => s + (f === n ? 0 : checkedSize(d, MAX_PROJECT)),
    data.length,
  );
  if (total > MAX_PROJECT || runtimeTotal > MAX_PROJECT)
    throw new Error(it`Limite archivio locale (96 MiB) raggiunto.`);
  if (bench.ready) await writeFile(n, data);
  if (bench.purging) throw new Error(it`Sessione chiusa.`);
  bench.localFiles.set(n, data);
}
async function saveActiveToProject() {
  const n = scriptName(nameField.value);
  const data = enc.encode(checkScript(editor.value));
  if (data.length > MAX_FILE) throw new Error(it`Script troppo grande.`);
  await putLocalFile(n, data);
  await persistFiles();
  return n;
}

export function connect() {
  $('close-file-preview').onclick = closeFilePreview;
  $('save-to-project').onclick = () =>
    fileOperation(it`Salvataggio dello script…`, async () => {
      const n = scriptName(nameField.value);
      if ((await fileEntries()).some(([f]) => f === n) && !confirm(it`Sovrascrivere ` + n + '?')) return;
      await saveActiveToProject();
      await refreshFiles();
    });
  $('refresh-files').onclick = () => fileOperation(it`Aggiornamento file…`, refreshFiles);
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
      const tab = bench.ide.tabs.find(t => t.name === src);
      if (tab && bench.ide.tabs.some(t => t !== tab && t.name.toLowerCase() === dst.toLowerCase()))
        throw Error(it`Una scheda aperta usa già il percorso di destinazione.`);
      if (hasNotebook(dst))
        throw Error(it`Una scheda usa già questo nome. Chiudila prima di rinominare il file.`);
      const bytes = await fileBytes(src);
      if (bench.ready) {
        await assertNoLinks(src);
        await mkdirParent(dst);
        await bench.webR.evalRVoid(
          'base::stopifnot(base::file.rename(' + rQuote(absPath(src)) + ',' + rQuote(absPath(dst)) + '))',
        );
      }
      bench.localFiles.delete(src);
      bench.localFiles.set(dst, bytes);
      if (hasNotebook(src) && RMD_EXT.test(dst)) {
        for (const draft of [...(bench.ide.drafts ?? []), bench.ide])
          if (draft.doc?.name === src) draft.doc.name = dst;
        renderNotebook();
        await saveIde();
      }
      if (tab && /\.r$/i.test(dst)) {
        tab.name = dst;
        if (bench.activeScript === src) {
          bench.activeScript = dst;
          nameField.value = dst;
        }
        for (const checkpoint of bench.ide.history) if (checkpoint.name === src) checkpoint.name = dst;
        renderScriptTabs();
        await persistState();
        await saveIde();
      }
      await persistFiles();
      await refreshFiles();
    });
}
