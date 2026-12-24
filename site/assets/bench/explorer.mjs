// The panel on the left: scripts, documents and files of the project.
import { it } from '../common/i18n.mjs';
import { decodeScript } from './checks.mjs';
import { fileOperation, notebookStructureLocked } from './controls.mjs';
import { goNotebook, selectNotebook } from './documents.mjs';
import { button } from './elements.mjs';
import { fileBytes, fileEntries, viewFile } from './files.mjs';
import { showTab } from './layout.mjs';
import { RMD_EXT } from './rmd.mjs';
import { openTab } from './scripts.mjs';
import { $ } from './state.mjs';

export function refreshExplorer(entries) {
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
export function applyFileFilter() {
  const q = $('file-filter').value.toLowerCase();
  for (const el of $('file-list').querySelectorAll('.resource-item'))
    el.hidden = !el.querySelector('strong').textContent.toLowerCase().includes(q);
}

export function connect() {
  $('explorer-import').onclick = () => $('file-picker').click();
  for (const [id, t] of [
    ['explorer-open-files', 'files'],
    ['explorer-notebook', 'notebook'],
    ['explorer-packages', 'packages'],
    ['explorer-teaching', 'teaching'],
  ])
    $(id).onclick = t === 'notebook' ? goNotebook : () => showTab(t);
}
