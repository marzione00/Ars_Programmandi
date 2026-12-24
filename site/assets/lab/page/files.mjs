// The files of the project: the list, the one in the editor, the archives that go out and come in.
import { $, button, download, el, formatSize } from '../../common/dom.mjs';
import { it } from '../../common/i18n.mjs';
import { ROOT } from '../../common/offline.mjs';
import { makeZip } from '../../common/zip.mjs';
import { LAST_KEY } from '../languages/index.mjs';
import { readArchive } from '../project/archive.mjs';
import { Project, decode, encode, preview, unitOf } from '../project/project.mjs';
import { eraseAll } from '../project/store.mjs';
import { exerciseOf, recognise } from './exercises.mjs';
import { area, controls } from './layout.mjs';
import { forgetRun } from './run.mjs';
import { engine, lab, language, message, say, state } from './state.mjs';

export const isSource = path =>
  new RegExp('\\.(?:' + language.extensions.join('|') + ')$', 'i').test(path ?? '');

// ---- Files
// The text of the editor goes back to the file it came from, whatever file is chosen in the meantime.
export function keep() {
  if (lab.project.files.has(state.shown) && !state.binary)
    lab.project.files.set(state.shown, encode(lab.editor.value));
}
export function changed() {
  keep();
  $('saved').textContent = lab.saver.elsewhere ? it`Salvataggio sospeso` : it`Salvataggio…`;
  lab.saver.schedule();
}
export function openFile(path, line = 0) {
  keep();
  lab.project.show(path);
  showActive();
  if (line) lab.editor.reveal(line);
}
export function showActive() {
  const path = lab.project.active;
  const bytes = lab.project.files.get(path);
  const text = bytes ? decode(bytes) : '';
  // What another program wrote stays beside its own files only.
  if (!state.running && state.source && unitOf(state.source) !== unitOf(path)) {
    lab.output.clear();
    state.source = '';
  }
  if (state.shown) state.stops.set(state.shown, lab.editor.marks.stop);
  state.shown = path;
  state.binary = text === null;
  lab.editor.area.disabled = !path || text === null;
  lab.editor.open(
    !path ? '' : (text ?? preview(bytes)),
    isSource(path) || language.related?.some(ext => path.endsWith('.' + ext)) ? language.grammar : '',
    path || it`nessun file`,
    state.stops.get(path),
  );
  $('input-field').value = lab.project.input;
  if (!state.running) forgetRun();
  renderFiles();
  controls();
  lab.saver.schedule();
  recognise(path);
}
// Examples and exercises have the same file name: the tab says which one it is.
export function label(path) {
  const unit = unitOf(path);
  const name = path.slice(unit.length);
  if (!unit) return name;
  const example = /^(?:lezioni|lessons)\/(pc-|sic-|sec-)?(\d+)-.*-(\d+)\/$/.exec(unit);
  const title = /^(?:esempi|examples)\//.test(unit)
    ? unit.split('/')[1].replace(/^\d+-/, '').replaceAll('-', ' ')
    : example
      ? it`Esempio ${{ 'pc-': 'PC ', 'sic-': 'SIC ', 'sec-': 'SEC ' }[example[1]] ?? ''}${Number(example[2])}.${example[3]}`
      : it`Esercizio ` + (exerciseOf(path)?.exercise.title ?? unit.split('/')[1].replace(/^\d+-/, ''));
  return name === language.file ? title : title + ' · ' + name;
}
function fileRow([path, bytes]) {
  return el(
    'li',
    {},
    button(
      path.slice(unitOf(path).length),
      () => {
        openFile(path);
        area('code');
      },
      {
        class: 'file-name',
        title: path,
        'aria-label': it`Apri ` + path,
        'aria-current': path === lab.project.active ? 'true' : null,
      },
    ),
    el('span', { class: 'size' }, formatSize(bytes.length)),
    button(
      it`Scarica`,
      () => {
        keep();
        download(lab.project.files.get(path), path.split('/').at(-1));
      },
      { 'aria-label': it`Scarica ` + path },
    ),
    button(it`Rinomina`, () => rename(path), { 'aria-label': it`Rinomina ` + path }),
    button(
      it`Elimina`,
      () => {
        if (confirm(it`Eliminare ` + path + '?')) discard([path]);
      },
      { 'aria-label': it`Elimina ` + path },
    ),
  );
}
function discard(paths) {
  keep();
  for (const path of paths) state.stops.delete(path);
  for (const path of paths) lab.project.remove(path);
  if (!lab.project.active && lab.project.files.size) lab.project.show([...lab.project.files.keys()][0]);
  showActive();
}
// The list is made again after every change: the keyboard stays where it was, or on the file in use.
export function renderFiles() {
  const host = ['file-tabs', 'file-list'].map($).find(item => item.contains(document.activeElement));
  const place = document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.title;
  $('file-tabs').replaceChildren(
    ...lab.project.open.map(path =>
      el(
        'span',
        { class: 'file-tab', 'aria-current': path === lab.project.active ? 'true' : null },
        button(label(path), () => openFile(path), { title: path }),
        button(
          '×',
          () => {
            keep();
            lab.project.close(path);
            if (!lab.project.active && lab.project.files.size)
              lab.project.show([...lab.project.files.keys()][0]);
            showActive();
          },
          { 'aria-label': it`Chiudi ` + label(path) },
        ),
      ),
    ),
  );
  const groups = new Map();
  for (const item of [...lab.project.files].sort(([a], [b]) => a.localeCompare(b, 'it'))) {
    const unit = unitOf(item[0]);
    if (!groups.has(unit)) groups.set(unit, []);
    groups.get(unit).push(item);
  }
  const list = unit => el('ul', { class: 'files' }, ...groups.get(unit).map(fileRow));
  const units = [...groups.keys()].filter(Boolean);
  $('file-list').replaceChildren(
    groups.has('') ? list('') : el('p', { class: 'empty' }, it`Nessun file nel progetto libero.`),
    ...units.map(unit =>
      el(
        'details',
        { open: unit === unitOf(lab.project.active) },
        el('summary', {}, label(unit + language.file)),
        list(unit),
        button(it`Elimina la cartella`, () => {
          if (confirm(it`Eliminare i file di ` + label(unit + language.file) + '?'))
            discard(groups.get(unit).map(([path]) => path));
        }),
      ),
    ),
  );
  if (host)
    (
      [...host.querySelectorAll('button')].find(
        item => place && (item.getAttribute('aria-label') === place || item.title === place),
      ) ??
      host.querySelector('[aria-current=true] button, button[aria-current=true]') ??
      $('file-new')
    ).focus({ preventScroll: true });
}
const attempt = action => {
  try {
    return action();
  } catch (error) {
    say(message(error), true);
  }
};
function rename(path) {
  const name = prompt(it`Nuovo nome`, path);
  if (name && name !== path)
    attempt(() => {
      keep();
      const to = lab.project.rename(path, name);
      if (state.shown === path) state.shown = to;
      if (state.source === path) state.source = to;
      showActive();
    });
}
async function upload(list) {
  const unit = unitOf(lab.project.active);
  keep();
  let last = '';
  for (const file of list) {
    const path = unit + file.name.normalize('NFC');
    if (lab.project.files.has(path) && !confirm(it`Sostituire ` + path + '?')) continue;
    try {
      if (file.size > 32 * 1048576) throw Error(file.name + it` supera 32 MiB.`);
      last = lab.project.write(path, new Uint8Array(await file.arrayBuffer()));
    } catch (error) {
      say(message(error), true);
    }
  }
  if (last && isSource(last)) lab.project.show(last);
  showActive();
  if (last) say(list.length === 1 ? it`Caricato: ` + last : it`File caricati nella cartella del programma.`);
}

export function connect() {
  $('file-new').onclick = () => {
    // The files of an exercise stay together, so that the check finds them.
    const unit = exerciseOf(lab.project.active) ? unitOf(lab.project.active) : '';
    const name = prompt(
      it`Nome del nuovo file` + (unit ? it` di questo esercizio` : ''),
      it`nuovo.` + language.extensions[0],
    );
    if (!name) return;
    attempt(() => {
      keep();
      lab.project.show(
        lab.project.create(unitOf(name) ? name : unit + name.trim().replace(/^(?:\.\/+)+/, '')),
      );
      showActive();
      area('code', 'editor');
    });
  };
  $('file-upload').onclick = () => $('file-picker').click();
  $('file-picker').onchange = event => {
    const list = [...event.target.files];
    event.target.value = '';
    upload(list);
  };
  for (const type of ['dragover', 'drop'])
    $('panel-files').addEventListener(type, event => {
      if (!event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
      if (type === 'drop') upload([...event.dataTransfer.files]);
    });
  $('project-download').onclick = () =>
    attempt(() => {
      keep();
      if (!lab.project.files.size) throw Error(it`Il progetto non contiene file.`);
      download(makeZip([...lab.project.files]), `ars-programmandi-${language.id}.zip`);
    });
  $('project-open').onclick = () => $('project-picker').click();
  $('project-picker').onchange = async event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      if (file.size > 110 * 1048576) throw Error(it`L’archivio supera la dimensione massima di un progetto.`);
      const files = await readArchive(await file.arrayBuffer());
      if (
        ![...files.keys()].some(isSource) &&
        !confirm(it`L’archivio non contiene programmi in ${language.name}. Aprirlo ugualmente?`)
      )
        return;
      if (
        !confirm(
          it`Aprire il progetto? I ${lab.project.files.size} file presenti verranno sostituiti da ${files.size} file. Nessun programma viene eseguito.`,
        )
      )
        return;
      lab.project = new Project({
        files: [...files],
        open: [[...files.keys()].find(isSource) ?? [...files.keys()][0]].filter(Boolean),
      });
      state.shown = '';
      state.stops.clear();
      lab.output.clear();
      showActive();
      say(it`Progetto aperto.`);
    } catch (error) {
      say(message(error), true);
    }
  };

  $('erase').onclick = async () => {
    if (
      !confirm(
        it`Cancellare da questo browser i file dei sei laboratori? Il banco di analisi di R ha un comando proprio. Scarica prima ciò che vuoi conservare: l’operazione non si può annullare.`,
      )
    )
      return;
    lab.saver.closed = true;
    engine.stop();
    try {
      await eraseAll();
      for (const key of [LAST_KEY, 'lab-tema']) localStorage.removeItem(key);
      if ('caches' in window)
        for (const key of await caches.keys())
          if (key.startsWith('lab-r-shell-' + new URL(ROOT).pathname + ':') && key.endsWith(':laboratori'))
            await caches.delete(key);
      location.replace('./');
    } catch (error) {
      lab.saver.closed = false;
      say(it`Cancellazione non riuscita: ` + message(error), true);
    }
  };
}
