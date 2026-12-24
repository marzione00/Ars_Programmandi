// The page of a language: it connects the files, the editor, the engine and the lessons.
import { LANG, LOCALE, both, it } from '../i18n.mjs';
import { $, el, button, download, formatSize, scrollable } from './dom.mjs';
import { LANGUAGES, LAST_KEY, languageOf, loadLanguage, BESIDE } from './languages/index.mjs';
import { Project, encode, decode, preview, unitOf, unitFiles } from './project.mjs';
import { Editor } from './editor.mjs';
import { OutputView, explanation } from './output.mjs';
import { MachineView, variables } from './inspector.mjs';
import { Study } from './study.mjs';
import { Gallery } from './gallery.mjs';
import { Saver, read, takeDraft, eraseAll } from './store.mjs';
import { execute } from './session.mjs';
import { Stopped } from './engines/worker-engine.mjs';
import { Recorder } from './trace/recording.mjs';
import { TraceView } from './trace/view.mjs';
import { VOICES } from './trace/voice.mjs';
import { evaluate } from './checks.mjs';
import { themeButton } from './theme.mjs';
import { fit } from './notes.mjs';
import { makeZip } from '../zip.mjs';
import { readArchive } from './archive.mjs';
import { ROOT, offline } from '../worker.mjs';

if (window.top !== window.self) {
  document.body.replaceChildren(it`Apri il laboratorio in una scheda propria.`);
  throw Error(it`Il laboratorio non si apre dentro un’altra pagina.`);
}
const asked = new URLSearchParams(location.search);
const info = languageOf(asked.get('language') ?? asked.get('linguaggio'));
if (!info) {
  location.replace('./');
  await new Promise(() => {
    /* the entry page is about to replace this one */
  });
}
try {
  localStorage.setItem(LAST_KEY, info.id);
} catch {}

const language = await loadLanguage(info.id);
const engine = language.engine();
// Who goes through a program one step at a time: the simulator of the processor, or the recorder that stands
// in front of an engine. An ordinary run of the languages with a recorder does not pass through it.
const tracer = language.debug ? engine : language.trace ? new Recorder(engine) : null;
let project;
let saver;
let editor;
let output;
let study;
let gallery;
let machineView;
const packages = {};
const session = null;
// shown: the file in the editor. source: the program of the last run, to which its messages refer. stops: the
// breakpoints of the files that are not in the editor. phase: what the engine says it is doing.
const state = {
  running: false,
  paused: false,
  watching: false,
  sized: false,
  exercises: new Map(),
  shown: '',
  source: '',
  stops: new Map(),
  phase: '',
  focus: null,
};
const message = error => (error instanceof Error ? error.message : String(error));
const say = (text, error = false) => {
  $('status').textContent = text;
  $('status').dataset.error = String(error);
};

// ---- Page
document.title = `${language.name} · Ars Programmandi`;
$('title').textContent = it`Laboratorio di ` + language.name;
$('languages').append(
  ...LANGUAGES.map(item =>
    el('a', { href: item.href, 'aria-current': item.id === info.id ? 'page' : null }, item.name),
  ),
);
// On a phone the row is longer than the screen: the language in use must be in sight.
{
  const row = $('languages');
  const here = row.querySelector('[aria-current]');
  row.scrollLeft = here.offsetLeft + here.offsetWidth - row.clientWidth;
}
themeButton($('theme'));
// The same laboratory in the other language, at the same lesson.
{
  const link = $('tongue');
  const here = link.getAttribute('href');
  const aim = () => {
    link.href =
      here +
      both('?language=', '?linguaggio=') +
      info.id +
      (study?.path ? both('&lesson=', '&lezione=') + encodeURIComponent(study.path) : '');
  };
  aim();
  link.addEventListener('click', aim);
}
function area(name, focus) {
  $('lab').dataset.area = name;
  for (const item of document.querySelectorAll('.areas-bar button'))
    item.setAttribute('aria-pressed', String(item.dataset.area === name));
  if (focus) $(focus)?.focus({ preventScroll: true });
}
for (const item of document.querySelectorAll('.areas-bar button'))
  item.onclick = () => area(item.dataset.area);
// Tabs: one at a time in the order of the keyboard, the arrows move between them.
for (const list of document.querySelectorAll('[role=tablist]')) {
  const tabs = () => [...list.querySelectorAll('[role=tab]')].filter(tab => !tab.hidden);
  list.addEventListener('click', event => {
    const tab = event.target.closest('[role=tab]');
    if (tab) show(tab.id);
  });
  list.addEventListener('keydown', event => {
    const all = tabs();
    const at = all.indexOf(document.activeElement);
    if (at < 0) return;
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: all.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const tab = all[(next + all.length) % all.length];
    show(tab.id);
    tab.focus();
  });
}
function show(id) {
  const chosen = $(id);
  for (const tab of chosen.closest('[role=tablist]').querySelectorAll('[role=tab]')) {
    const active = tab === chosen;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    $(tab.getAttribute('aria-controls')).hidden = !active;
  }
  if (id === 'tab-examples') gallery?.show();
}
function controls() {
  $('run').disabled = state.running || !project.active || !isSource(project.active);
  for (const id of ['stop', 'stop-here']) $(id).hidden = !state.running && !state.paused;
  $('check').hidden = !exerciseOf(project.active);
  $('check').disabled = state.running;
  if (tracer) {
    $('watch').disabled = !isSource(project.active) || (state.running && !state.watching);
    $('watch').textContent = state.watching ? it`Pausa` : it`Al rallentatore`;
    $('step').disabled = state.running || !isSource(project.active);
    $('back').disabled = state.running || !tracer.machine?.history.length;
    $('resume').disabled = state.running || !state.paused;
    for (const copy of $('near-steps').children) {
      copy.disabled = $(copy.dataset.for).disabled;
      copy.textContent = $(copy.dataset.for).textContent;
    }
  }
  $('console').hidden = !language.console || state.running || !$('answer').hidden;
}
const isSource = path => new RegExp('\\.(?:' + language.extensions.join('|') + ')$', 'i').test(path ?? '');

// ---- Files
// The text of the editor goes back to the file it came from, whatever file is chosen in the meantime.
function keep() {
  if (project.files.has(state.shown) && !state.binary) project.files.set(state.shown, encode(editor.value));
}
function changed() {
  keep();
  $('saved').textContent = saver.elsewhere ? it`Salvataggio sospeso` : it`Salvataggio…`;
  saver.schedule();
}
function openFile(path, line = 0) {
  keep();
  project.show(path);
  showActive();
  if (line) editor.reveal(line);
}
function showActive() {
  const path = project.active;
  const bytes = project.files.get(path);
  const text = bytes ? decode(bytes) : '';
  // What another program wrote stays beside its own files only.
  if (!state.running && state.source && unitOf(state.source) !== unitOf(path)) {
    output.clear();
    state.source = '';
  }
  if (state.shown) state.stops.set(state.shown, editor.marks.stop);
  state.shown = path;
  state.binary = text === null;
  editor.area.disabled = !path || text === null;
  editor.open(
    !path ? '' : (text ?? preview(bytes)),
    isSource(path) || language.related?.some(ext => path.endsWith('.' + ext)) ? language.grammar : '',
    path || it`nessun file`,
    state.stops.get(path),
  );
  $('input-field').value = project.input;
  if (!state.running) forgetRun();
  renderFiles();
  controls();
  saver.schedule();
  recognise(path);
}
// Examples and exercises have the same file name: the tab says which one it is.
function label(path) {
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
        'aria-current': path === project.active ? 'true' : null,
      },
    ),
    el('span', { class: 'size' }, formatSize(bytes.length)),
    button(
      it`Scarica`,
      () => {
        keep();
        download(project.files.get(path), path.split('/').at(-1));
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
  for (const path of paths) project.remove(path);
  if (!project.active && project.files.size) project.show([...project.files.keys()][0]);
  showActive();
}
// The list is made again after every change: the keyboard stays where it was, or on the file in use.
function renderFiles() {
  const host = ['file-tabs', 'file-list'].map($).find(item => item.contains(document.activeElement));
  const place = document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.title;
  $('file-tabs').replaceChildren(
    ...project.open.map(path =>
      el(
        'span',
        { class: 'file-tab', 'aria-current': path === project.active ? 'true' : null },
        button(label(path), () => openFile(path), { title: path }),
        button(
          '×',
          () => {
            keep();
            project.close(path);
            if (!project.active && project.files.size) project.show([...project.files.keys()][0]);
            showActive();
          },
          { 'aria-label': it`Chiudi ` + label(path) },
        ),
      ),
    ),
  );
  const groups = new Map();
  for (const item of [...project.files].sort(([a], [b]) => a.localeCompare(b, 'it'))) {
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
        { open: unit === unitOf(project.active) },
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
      const to = project.rename(path, name);
      if (state.shown === path) state.shown = to;
      if (state.source === path) state.source = to;
      showActive();
    });
}
$('file-new').onclick = () => {
  // The files of an exercise stay together, so that the check finds them.
  const unit = exerciseOf(project.active) ? unitOf(project.active) : '';
  const name = prompt(
    it`Nome del nuovo file` + (unit ? it` di questo esercizio` : ''),
    it`nuovo.` + language.extensions[0],
  );
  if (!name) return;
  attempt(() => {
    keep();
    project.show(project.create(unitOf(name) ? name : unit + name.trim().replace(/^(?:\.\/+)+/, '')));
    showActive();
    area('code', 'editor');
  });
};
$('file-upload').onclick = () => $('file-picker').click();
async function upload(list) {
  const unit = unitOf(project.active);
  keep();
  let last = '';
  for (const file of list) {
    const path = unit + file.name.normalize('NFC');
    if (project.files.has(path) && !confirm(it`Sostituire ` + path + '?')) continue;
    try {
      if (file.size > 32 * 1048576) throw Error(file.name + it` supera 32 MiB.`);
      last = project.write(path, new Uint8Array(await file.arrayBuffer()));
    } catch (error) {
      say(message(error), true);
    }
  }
  if (last && isSource(last)) project.show(last);
  showActive();
  if (last) say(list.length === 1 ? it`Caricato: ` + last : it`File caricati nella cartella del programma.`);
}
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
    if (!project.files.size) throw Error(it`Il progetto non contiene file.`);
    download(makeZip([...project.files]), `ars-programmandi-${language.id}.zip`);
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
        it`Aprire il progetto? I ${project.files.size} file presenti verranno sostituiti da ${files.size} file. Nessun programma viene eseguito.`,
      )
    )
      return;
    project = new Project({
      files: [...files],
      open: [[...files.keys()].find(isSource) ?? [...files.keys()][0]].filter(Boolean),
    });
    state.shown = '';
    state.stops.clear();
    output.clear();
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
  saver.closed = true;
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
    saver.closed = false;
    say(it`Cancellazione non riuscita: ` + message(error), true);
  }
};

// ---- Execution
async function prepare() {
  await tracer?.idle?.();
  if (engine.started && state.ready) return;
  say(language.start + '…');
  state.phase = 'avvio';
  await engine
    .start({
      progress: ({ label, loaded, total }) =>
        say(
          total
            ? it`Primo avvio: scarico ${label || it`i file`}, ${Math.round((100 * loaded) / total)}%`
            : label
              ? label + '…'
              : language.start + '…',
        ),
    })
    .then(async () => {
      state.ready = true;
    });
}
// The program as it is now, with its files and the values prepared for it: what is opened or typed while
// the engine is getting ready does not change what runs.
const request = () => {
  keep();
  const unit = unitOf(project.active);
  return {
    unit,
    path: project.active,
    files: unitFiles(project.files, project.active),
    entry: project.active.slice(unit.length),
    input: readyInput(),
  };
};
const LONG = it` Se un ciclo non termina, premi Ferma.`;
let watch;
let late = false;
function progress({ label }) {
  if (label === 'steps') {
    say(
      it`In esecuzione, ` +
        tracer.machine.steps.toLocaleString(LOCALE) +
        it` istruzioni…` +
        (late ? LONG : ''),
    );
    return;
  }
  if (label) {
    state.phase = label;
    say(label + '…');
  }
}
function watchTime() {
  clearTimeout(watch);
  late = false;
  watch = setTimeout(() => {
    late = true;
    if (!state.running || output.answer || state.phase === 'avvio') return;
    say(
      /^Compilazione/.test(state.phase)
        ? it`La compilazione dura da più di dieci secondi: alcune parti della libreria richiedono più tempo. Puoi interromperla con Ferma.`
        : it`Il programma è in esecuzione da dieci secondi.` + LONG,
    );
  }, 10000);
}
function begin(path) {
  state.running = true;
  state.source = path;
  state.phase = '';
  state.focus = document.activeElement;
  output.clear();
  editor.marks.error.clear();
  editor.marks.current = 0;
  editor.drawMarks();
  show('tab-output');
  controls();
  if (matchMedia('(max-width:900px)').matches) area('result');
  watchTime();
}
// A button that is disabled or hidden loses the keyboard: at the end it goes back where it was.
function end() {
  state.running = false;
  clearTimeout(watch);
  controls();
  if (document.activeElement === document.body)
    [state.focus, $('run')]
      .find(item => item?.isConnected && !item.disabled && item.offsetParent)
      ?.focus({ preventScroll: true });
}
function forgetRun() {
  if (state.paused || tracer?.machine) {
    state.paused = false;
    tracer.machine = null;
    machineView?.show(null);
  }
}

async function run() {
  if (state.running || !isSource(project.active)) return;
  const { unit, path, ...program } = request();
  begin(path);
  try {
    await prepare();
    if (language.debug || (tracer && breakpoints().length)) {
      if (await debugLoad(program, true)) await debugGo(true);
    } else {
      forgetRun();
      say(it`In esecuzione…`);
      const result = await execute(engine, program, {
        output: (stream, text) => output.write(stream, text),
        image: png => output.image(png),
        progress,
        ask,
      });
      finish(result, unit);
    }
  } catch (error) {
    failed(error);
  } finally {
    end();
  }
}
const readyInput = () => {
  const text = $('input-field').value;
  return text && !text.endsWith('\n') ? text + '\n' : text;
};
async function ask() {
  show('tab-output');
  say(it`Il programma aspetta un valore.`);
  const answer = output.ask();
  controls();
  if (matchMedia('(max-width:900px)').matches) area('result');
  const line = await answer;
  if (line !== undefined) say(it`In esecuzione…`);
  return line;
}
function failed(error) {
  if (error instanceof Stopped) {
    finish({ status: 'stopped' }, '');
    return;
  }
  state.ready = engine.started && state.ready;
  output.line('err', message(error));
  say(message(error), true);
}
const seconds = value =>
  value >= 1000 ? (value / 1000).toFixed(1).replace('.', ',') + ' s' : Math.max(1, Math.round(value)) + ' ms';

function finish(result, unit) {
  if (result.status === 'stopped') {
    output.line('note', it`Programma fermato.`);
    say(it`Programma fermato.`);
    state.ready = engine.started;
    return;
  }
  // The explanation comes from the compiler and from the errors of the program, never from what it prints.
  const text = (result.messages ?? '') + '\n' + (result.errors ?? '') + '\n' + (result.error ?? '');
  const bad = ['compile', 'error', 'limit'].includes(result.status);
  if (result.messages) {
    output.line(result.status === 'compile' ? 'err' : 'warn', result.messages.trimEnd());
  }
  if (result.error) output.line('err', result.error);
  for (const notice of result.notices ?? []) output.line('warn', it`Riga ${notice.line}. ${notice.text}`);
  if (result.changed?.length || result.removed?.length) {
    const refused = received(unit, result);
    if (result.changed.length)
      output.line('note', it`File scritti: ` + result.changed.map(([path]) => path).join(', '));
    for (const problem of refused) output.line('warn', problem);
  }
  if (result.variables) machineView.outcome(variables(result.variables));
  describe(result, text, unit, bad);
  if (!bad && language.advice && project.files.has(state.source))
    for (const note of language.advice(
      decode(project.files.get(state.source)) ?? '',
      unitFiles(project.files, state.source),
      state.source,
    ))
      output.line('warn', note);
  if (
    !result.messages &&
    /warning:/.test(text) === false &&
    !bad &&
    !result.output &&
    !result.changed?.length
  )
    output.line('note', it`Il programma è terminato senza scrivere nulla.`);
  if (result.missing) offerPackage(result.missing);
  if (result.note) output.line('note', result.note);
  say(
    result.status === 'compile'
      ? it`Il programma non è stato eseguito: ci sono errori da correggere.`
      : result.status === 'limit'
        ? it`Programma fermato: troppa uscita.`
        : result.status === 'error'
          ? it`Il programma si è interrotto con un errore.`
          : it`Programma terminato${result.exit ? it` con codice ${result.exit}` : ''}${result.milliseconds !== undefined ? both(' in ', ' in ') + seconds(result.milliseconds) : ''}${result.steps ? it`, ${result.steps.toLocaleString(LOCALE)} istruzioni` : ''}.`,
    bad,
  );
}
// Files the program wrote or deleted. When the one in the editor is among them, the editor shows it as it is now.
function received(unit, result) {
  keep();
  const refused = project.apply(unit, result.changed, result.removed);
  if (project.active !== state.shown || result.changed.some(([path]) => unit + path === state.shown)) {
    // A deleted file leaves its place to another one of the same program.
    if (!project.files.has(state.shown)) {
      const next =
        [state.source, ...project.open, ...project.files.keys()].find(
          path => project.files.has(path) && unitOf(path) === unit,
        ) ?? [...project.files.keys()][0];
      if (next) project.show(next);
    }
    showActive();
  } else {
    renderFiles();
  }
  saver.schedule();
  return refused;
}
// The first error of the text, its explanation and its line; without errors, a warning that is worth one.
function describe(result, text, unit, bad) {
  const at = path => (path ? unit + path : state.source);
  const exists = place => place.line && project.files.has(at(place.path));
  const found = result.problems
    ? { text, places: result.problems.map(({ line }) => ({ path: '', line })) }
    : (language.diagnose?.(text) ?? { text, places: language.places(text) });
  if (!bad && !found.mild) return;
  const places = found.places.filter(exists);
  if (result.line && bad) places.unshift({ path: '', line: result.line });
  const mine = places.filter(place => at(place.path) === project.active);
  if (bad)
    for (const place of result.status === 'compile' ? mine : mine.slice(0, 1))
      editor.marks.error.add(place.line);
  editor.drawMarks();
  // A package that can be downloaded has its own box.
  const known = result.missing ? null : explanation(language, found.text);
  const place = places[0] && {
    line: places[0].line,
    path: at(places[0].path),
    other: at(places[0].path) === state.source ? '' : places[0].path,
  };
  if (!bad) {
    if (known) output.explain({ ...known, place, mild: true });
    return;
  }
  if (known) output.explain({ ...known, place });
  else if (place && !result.missing)
    output.explain({
      title:
        result.status === 'compile' ? it`Errore nel testo del programma` : it`Errore durante l’esecuzione`,
      text: it`Il messaggio indica il punto del programma da controllare.`,
      place,
    });
}
function offerPackage(name) {
  output.explain({
    title: it`Pacchetto da scaricare`,
    text: it`${name} non è incluso nel sito. Si può scaricare ${language.packages.from}.`,
    extra: [
      button(it`Scarica ` + name + it` ed esegui di nuovo`, async event => {
        event.target.disabled = true;
        state.running = true;
        state.phase = 'avvio';
        controls();
        try {
          await engine.install(
            { name },
            {
              progress: ({ label, loaded, total }) =>
                say(total ? `${label} ${Math.round((100 * loaded) / total)}%` : label),
            },
          );
          state.running = false;
          run();
        } catch (error) {
          failed(error);
          end();
        }
      }),
    ],
  });
}
function stop() {
  if (output.answer) {
    output.abandon();
    return;
  }
  if (state.watching) {
    state.watching = 'stop';
    machineView.hurry();
    return;
  }
  if (state.running) {
    (tracer ?? engine).stop();
    if (!language.debug) state.ready = false;
  } else if (state.paused) {
    forgetRun();
    editor.marks.current = 0;
    editor.drawMarks();
    controls();
    say(it`Esecuzione interrotta.`);
  }
}

// ---- Execution one step at a time
// The lines with a breakpoint, in every file of the program, with the names the program gives them.
function breakpoints() {
  const source = state.source || project.active;
  const unit = unitOf(source);
  const all = new Map([...state.stops, [state.shown, editor.marks.stop]]);
  return [...all]
    .filter(([path]) => project.files.has(path) && unitOf(path) === unit)
    .flatMap(([path, lines]) => [...lines].map(line => [path.slice(unit.length), line]));
}
function setStops() {
  const all = breakpoints();
  tracer.breakpoints = language.debug
    ? new Set(all.filter(([path]) => unitOf(state.source) + path === state.source).map(([, line]) => line))
    : all;
}
const pathOf = instruction => (instruction?.path ? unitOf(state.source) + instruction.path : state.source);
const placeOf = instruction => {
  const path = pathOf(instruction);
  return it`riga ` + instruction?.line + (path === state.source ? '' : it` di ` + label(path));
};
function mark() {
  const { machine } = tracer;
  const active =
    machine &&
    project.active === pathOf(machine.instruction) &&
    (machine.status === 'pronto' || machine.status === 'ingresso');
  editor.marks.current = active ? (machine.instruction?.line ?? 0) : 0;
  editor.drawMarks();
  if (editor.marks.current) editor.reveal(editor.marks.current, false);
}
function follow() {
  mark();
  machineView.show(tracer.machine, tracer.reached);
}
async function debugLoad(program, stops = false) {
  tracer.ended = false;
  setStops();
  const loaded = await tracer.load(
    program,
    { output: (stream, text) => output.write(stream, text), image: png => output.image(png), progress },
    { stops: stops ? tracer.breakpoints : [] },
  );
  if (loaded.status !== 'pronto') {
    finish(loaded, unitOf(state.source));
    return false;
  }
  return true;
}
async function debugGo(fresh = false) {
  state.paused = false;
  say(it`In esecuzione…`);
  for (; ; fresh = false) {
    setStops();
    const status = await tracer.resume({ record: true, stops: true, fresh });
    if (status === 'ingresso') {
      follow();
      const line = await ask();
      if (line === undefined) {
        finish({ status: 'stopped' }, '');
        forgetRun();
        return;
      }
      if (line === null) await tracer.closeInput();
      else await tracer.type(line + '\n');
      continue;
    }
    if (status === 'pausa') {
      state.paused = true;
      follow();
      showMachine();
      say(it`Fermo alla ` + placeOf(tracer.machine.instruction) + it`. Premi Passo o Riprendi.`);
      return;
    }
    follow();
    debugFinish(status);
    return;
  }
}
function debugFinish(status) {
  state.paused = false;
  // The same end, reached again after going back, has already been told.
  if (tracer.ended) {
    say(
      status === 'errore'
        ? it`Il programma si è interrotto con un errore.`
        : it`Programma terminato con codice ` + tracer.machine.exitCode + '.',
      status === 'errore',
    );
    return;
  }
  tracer.ended = true;
  const result = tracer.result(status);
  if (language.debug && result.status === 'ok' && !output.size)
    output.line('note', it`Il programma è terminato senza scrivere nulla: il risultato è nei registri.`);
  finish(language.debug ? { ...result, output: ' ' } : result, unitOf(state.source));
}
// Prepares the program of the editor, stopped before its first instruction.
async function debugOpen() {
  const { path, ...program } = request();
  state.source = path;
  output.clear();
  editor.marks.error.clear();
  if (!language.debug) {
    await prepare();
    say(it`Il laboratorio segue l’esecuzione del programma…`);
  }
  if (!(await debugLoad(program))) return false;
  state.paused = true;
  follow();
  showMachine();
  return true;
}
function showMachine() {
  show('tab-inspector');
  if (matchMedia('(max-width:900px)').matches) area('result');
}
// One step, with the question it may ask. Returns the state of the machine, or null if it was abandoned.
async function advance() {
  let status = await tracer.step();
  while (status === 'ingresso') {
    const running = state.running;
    state.running = true;
    const line = await ask();
    state.running = running;
    if (line === undefined || !tracer.machine) return null;
    if (line === null) await tracer.closeInput();
    else await tracer.type(line + '\n');
    status = await tracer.step();
    if (status !== 'ingresso') show('tab-inspector');
  }
  return status;
}
// What a command does while the engine may be working: the other commands wait, and Ferma can stop it.
async function working(action) {
  if (state.running || !isSource(project.active)) return;
  state.running = true;
  state.focus = document.activeElement;
  controls();
  if (!language.debug) watchTime();
  try {
    return await action();
  } catch (error) {
    tracer.machine = null;
    state.paused = false;
    failed(error);
  } finally {
    follow();
    end();
  }
}
const step = () =>
  working(async () => {
    if (!tracer.machine || !state.paused) {
      if (await debugOpen()) {
        say(it`Pronto. La riga evidenziata è la prossima istruzione.`);
        setTimeout(() => {
          if (tracer.machine && !state.running) machineView.open();
        });
      }
      return;
    }
    machineView.hurry();
    const status = await advance();
    if (status === null) {
      state.running = false;
      stop();
      return;
    }
    if (status !== 'pronto') {
      follow();
      debugFinish(status);
    } else {
      say(it`Fermo alla ` + placeOf(tracer.machine.instruction) + '.');
    }
    setTimeout(() => {
      if (tracer.machine && !state.running) machineView.play();
    });
  });
// Slow motion: the steps follow one another, each with the drawing of its phases, up to the end, to a
// breakpoint or to the pause.
async function slowly() {
  if (state.watching) {
    state.watching = false;
    machineView.hurry();
    return;
  }
  if (state.running || !isSource(project.active)) return;
  const fresh = !tracer.machine || !state.paused;
  state.running = true;
  state.focus = document.activeElement;
  controls();
  try {
    if (fresh) {
      if (!language.debug) watchTime();
      if (!(await debugOpen())) {
        end();
        return;
      }
    }
  } catch (error) {
    failed(error);
    end();
    return;
  }
  clearTimeout(watch);
  showMachine();
  const panel = $('panel-inspector');
  const narrow = matchMedia('(max-width:900px)').matches;
  if (!narrow && !state.sized && (panel.clientWidth < 700 || panel.clientHeight < 600)) widen(true);
  // Where the drawing does not fit, the text of the phases goes to the top of the panel. The strip above the
  // drawing takes its height only once it is on the page.
  await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
  const { bottom } = document.querySelector('.sight > .machine-scene').getBoundingClientRect();
  const edge = narrow ? $('near-steps').getBoundingClientRect().bottom : panel.getBoundingClientRect().top;
  if (bottom > panel.getBoundingClientRect().bottom)
    panel.scrollBy({ top: document.querySelector('.step-text').getBoundingClientRect().top - edge - 4 });
  state.watching = true;
  controls();
  say(it`In esecuzione al rallentatore.`);
  let status = 'pronto';
  try {
    setStops();
    if (fresh && !tracer.machine.steps) await machineView.open();
    for (let first = !fresh; state.watching === true; first = false) {
      const at = tracer.machine.instruction;
      if (!first && tracer.stopped()) {
        say(it`Fermo al punto di arresto della ` + placeOf(at) + '.');
        break;
      }
      mark();
      status = await advance();
      if (status === null) {
        state.watching = 'stop';
        break;
      }
      machineView.show(tracer.machine, tracer.reached);
      await machineView.play(0, undefined, false);
      if (status !== 'pronto') break;
    }
  } catch (error) {
    tracer.machine = null;
    state.paused = false;
    failed(error);
  } finally {
    const stopped = state.watching === 'stop';
    const paused = !state.watching;
    state.watching = state.running = false;
    if (stopped) {
      state.paused = true;
      stop();
    } else if (!tracer.machine) {
      follow();
    } else if (status !== 'pronto') {
      debugFinish(status);
    } else if (paused) {
      say(it`In pausa alla ` + placeOf(tracer.machine.instruction) + '.');
    }
    if (tracer.machine) follow();
    end();
  }
}
// The bar of the time: any step already executed, forwards or backwards.
function seek(n) {
  if (state.running || !tracer.machine) return;
  const status = tracer.seek(n);
  state.paused = status === 'pronto' || status === 'ingresso';
  follow();
  controls();
  if (state.paused)
    say(
      cap(placeOf(tracer.machine.instruction)) +
        it`, prima ` +
        (language.debug ? it`dell’istruzione ` : it`del passaggio `) +
        (n + 1) +
        '.',
    );
  else debugFinish(status);
}
const cap = text => text[0].toUpperCase() + text.slice(1);
// The lesson that explains what a view of the drawing shows.
async function lesson(file) {
  show('tab-path');
  area('study');
  if ($('lab').dataset.wide === 'true') widen(false);
  await study.open(file.includes('/') ? file : 'calcolatore/' + file);
}
// The drawing needs room: the lessons can leave theirs.
function widen(wide) {
  $('lab').dataset.wide = String(wide);
  $('widen').textContent = wide ? it`Mostra lezioni ed esempi` : it`Allarga il disegno`;
}

// ---- Exercises and examples
// The folders have the names of the language of the page, because the programs in them are not the same.
const FOLDERS = both(
  { lessons: 'lezioni', examples: 'esempi', exercises: 'esercizi' },
  { lessons: 'lessons', examples: 'examples', exercises: 'exercises' },
);
// In English they come from the titles: the files of the lessons have the same names in the two languages.
const slug = text =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const lessonName = both(
  ({ id }) => id,
  ({ id, title }) =>
    id.replace(/^(sic-)?(.*?\d\d-).*$/, (_, mark, number) => (mark ? 'sec-' : '') + number + slug(title)),
);
const exerciseName = both(
  ({ id }) => id,
  ({ title }) => slug(title),
);
const folder = (kind, lesson, name) => `${FOLDERS[kind]}/${lessonName(lesson)}-${name}/`;
const exerciseFolder = (lesson, exercise) => folder('exercises', lesson, exerciseName(exercise));
function exerciseOf(path) {
  return state.exercises.get(unitOf(path ?? '')) ?? null;
}
// An exercise of an earlier visit is found again from the name of its folder.
async function recognise(path) {
  const unit = unitOf(path ?? '');
  const number = unit.startsWith(FOLDERS.exercises + '/') && /\/(\d\d-)/.exec(unit)?.[1];
  if (!number || state.exercises.has(unit) || !study) return state.exercises.has(unit);
  try {
    const file = (await study.list('')).find(item => item.file.startsWith(number)).file;
    const lesson = await study.lesson(file);
    const exercise = lesson.exercises.find(item => exerciseFolder(lesson, item) === unit);
    if (exercise) {
      state.exercises.set(unit, { lesson, exercise });
      renderFiles();
    }
  } catch {
    /* the lesson no longer exists: the file stays */
  }
  controls();
  return state.exercises.has(unit);
}
const plain = text => fit(text, language.grammar, 1e6).replace(/\s+(?:#|\/\/|;)?\s*/g, ' ');
const untouched = () =>
  project.files.size === 1 &&
  project.files.has(language.file) &&
  plain(decode(project.files.get(language.file)) ?? '') === plain(language.template);
function place(unit, files, replace) {
  keep();
  for (const [name, text] of Object.entries(files))
    if (replace || !project.files.has(unit + name)) project.write(unit + name, encode(text));
  project.show(unit + Object.keys(files)[0]);
  showActive();
  area('code');
}
// The comments are as wide as the editor: on a phone nobody has to scroll sideways to read them.
function fitted(code) {
  return fit(code, language.grammar, Math.max(30, Math.min(96, editor.columns)));
}
function openExample(lesson, number, example) {
  keep();
  const unit = lesson.collection
    ? `${FOLDERS.examples}/${lesson.id.slice(0, 2)}-${example.id}/`
    : folder('lessons', lesson, both('esempio-', 'example-') + number);
  const path = unit + language.file;
  const old = project.files.get(path);
  const written = old && decode(old);
  const code = fitted(example.code);
  if (
    old &&
    written !== code &&
    plain(written) !== plain(example.code) &&
    !confirm(it`Hai modificato questo esempio. Sostituirlo con il testo originale?`)
  ) {
    project.show(path);
    showActive();
    area('code');
    return;
  }
  for (const open of [...project.open])
    if (/^(?:lezioni|esempi|lessons|examples)\//.test(open) && !open.startsWith(unit)) project.close(open);
  place(unit, { [language.file]: code, ...example.files }, true);
  $('input-field').value = project.input = example.input;
  say(
    it`Esempio aperto. Premi Esegui.` +
      (example.input ? it` I valori che legge sono già nella scheda Ingresso.` : ''),
  );
}
// An example followed at once: the view of the machine that the lesson talks about is already open.
async function followExample(lesson, number, example) {
  if (state.running) return;
  openExample(lesson, number, example);
  if (example.attributes.vista) machineView.lens.choose(example.attributes.vista);
  await slowly();
}
function openExercise(lesson, exercise, restart) {
  const unit = exerciseFolder(lesson, exercise);
  if (
    restart &&
    project.files.has(unit + language.file) &&
    !confirm(it`Ricominciare l’esercizio? Il codice scritto finora verrà sostituito.`)
  )
    return;
  state.exercises.set(unit, { lesson, exercise });
  place(unit, { [language.file]: exercise.start, ...exercise.files }, restart);
  $('input-field').value = project.input = '';
  say(it`Esercizio aperto. Quando sei pronto premi Verifica esercizio.`);
  controls();
  editor.area.focus({ preventScroll: true });
}
async function check(lesson, exercise, progressOf = () => {}) {
  if (state.running) return null;
  const unit = exerciseFolder(lesson, exercise);
  const path = unit + language.file;
  if (!project.files.has(path)) {
    openExercise(lesson, exercise, false);
    return null;
  }
  keep();
  state.running = true;
  forgetRun();
  output.clear();
  editor.marks.error.clear();
  editor.drawMarks();
  state.source = '';
  state.focus = document.activeElement;
  controls();
  watchTime();
  try {
    await prepare();
    state.phase = '';
    const report = await evaluate({
      exercise,
      files: unitFiles(project.files, path),
      entry: language.file,
      grammar: language.grammar,
      progress: progressOf,
      run: item => execute(engine, item),
    });
    if (!report.passed && (report.kind === 'error' || report.kind === 'compile'))
      report.explanation = explanation(
        language,
        (
          language.diagnose?.((report.messages ?? '') + '\n' + (report.errors ?? '')) ?? {
            text: (report.messages ?? '') + '\n' + (report.errors ?? ''),
          }
        ).text,
      );
    say(report.passed ? it`Esercizio risolto.` : report.message, !report.passed);
    return report;
  } catch (error) {
    if (error instanceof Stopped) {
      state.ready = false;
      say(it`Verifica interrotta.`);
      return { passed: false, kind: 'stopped', message: it`Verifica interrotta.` };
    }
    say(message(error), true);
    return { passed: false, kind: 'engine', message: message(error) };
  } finally {
    forgetRun();
    end();
  }
}
$('check').onclick = async () => {
  const current = exerciseOf(project.active);
  if (!current) return;
  show('tab-path');
  area('study');
  if (study.current !== current.lesson) await study.open(current.lesson.id + '.md', false);
  current.exercise.view.scrollIntoView({ block: 'center' });
  study.verify(current.lesson, current.exercise);
};

// ---- Console
const history = [];
let past = 0;
$('console').onsubmit = async event => {
  event.preventDefault();
  const code = $('console-field').value;
  if (!code.trim() || state.running) return;
  history.push(code);
  past = history.length;
  $('console-field').value = '';
  state.running = true;
  controls();
  output.write('in', '>>> ' + code + '\n');
  output.last = null;
  try {
    const { unit, files } = project.active ? request() : { unit: '', files: [] };
    await prepare();
    const consoleEngine = { run: (item, handlers) => engine.evaluate({ ...item, code }, handlers) };
    const result = await execute(
      consoleEngine,
      { files },
      {
        output: (stream, text) => output.write(stream, text),
        image: png => output.image(png),
        progress,
        ask,
      },
    );
    if (result.error) output.line('err', result.error);
    if (result.variables) {
      forgetRun();
      machineView.outcome(variables(result.variables));
    }
    if (result.changed?.length || result.removed?.length)
      for (const problem of received(unit, result)) output.line('warn', problem);
    if (result.missing) offerPackage(result.missing);
    say(
      result.status === 'error' ? it`Il comando ha prodotto un errore.` : it`Pronto.`,
      result.status === 'error',
    );
  } catch (error) {
    failed(error);
  } finally {
    state.running = false;
    controls();
    // The field was hidden: it takes the keyboard back, unless the user has gone elsewhere in the meantime.
    if (document.activeElement === document.body) $('console-field').focus({ preventScroll: true });
  }
};
$('console-field').onkeydown = event => {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  event.preventDefault();
  past = Math.max(0, Math.min(history.length, past + (event.key === 'ArrowUp' ? -1 : 1)));
  $('console-field').value = history[past] ?? '';
};

// ---- Guide
// Another page for the same language, where there is one.
const beside = () =>
  language.aside
    ? [
        el('h3', {}, language.aside.title),
        el('p', {}, language.aside.text),
        el('a', { class: 'button', href: language.aside.href }, language.aside.link),
      ]
    : [];
function renderGuide() {
  const list = el('div', {});
  const search = el('input', {
    type: 'search',
    id: 'guide-search',
    autocomplete: 'off',
    oninput: () => fill(search.value),
  });
  const code = text => study.code(text);
  const fill = query => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const fits = text => words.every(word => text.toLowerCase().includes(word));
    const cards = [language.guide[0], ...BESIDE, ...language.guide.slice(1)]
      .filter(item => fits(item.join(' ')))
      .map(([title, sample, text]) =>
        el('article', { class: 'entry' }, el('h3', {}, title), code(sample), el('p', {}, text)),
      );
    const tables = (language.reference ?? [])
      .map(([group, rows]) => [group, rows.filter(([name, text]) => fits(name + ' ' + text))])
      .filter(([, rows]) => rows.length)
      .map(([group, rows]) =>
        el(
          'table',
          { class: 'data reference' },
          el('caption', {}, group),
          el(
            'tbody',
            {},
            ...rows.map(([name, text]) => el('tr', {}, el('th', { scope: 'row' }, name), el('td', {}, text))),
          ),
        ),
      );
    list.replaceChildren(
      ...(cards.length || tables.length
        ? [...cards, ...tables]
        : [el('p', { class: 'empty' }, it`Nessuna voce corrisponde alla ricerca.`)]),
    );
  };
  fill('');
  scrollable($('panel-guide'));
  $('panel-guide').replaceChildren(
    el('p', { class: 'eyebrow' }, it`Guida`),
    el('h2', {}, it`In breve: ` + language.name),
    el('label', { for: 'guide-search' }, it`Cerca nella guida`),
    search,
    list,
    el('h3', {}, it`Limiti del laboratorio`),
    el('p', {}, language.limits),
    ...beside(),
    el(
      'p',
      { class: 'about' },
      it`Ars Programmandi, di Marzio De Corato, 2026. `,
      el('a', { href: both('crediti.html', 'credits.html') }, it`Licenza e crediti`),
      '.',
    ),
  );
}

// ---- Start
$('run').onclick = run;
$('stop').onclick = $('stop-here').onclick = stop;
$('step').onclick = step;
$('watch').onclick = slowly;
$('widen').onclick = () => {
  state.sized = true;
  widen($('lab').dataset.wide !== 'true');
};
$('back').onclick = () => {
  machineView.hurry();
  if (tracer.back()) {
    state.paused = true;
    follow();
    say(it`Tornato alla ` + placeOf(tracer.machine.instruction) + '.');
    controls();
  }
};
$('resume').onclick = () => {
  if (state.paused) working(() => debugGo());
};
$('clear').onclick = () => output.clear();
$('input-field').oninput = () => {
  project.input = $('input-field').value;
  saver.schedule();
};
const toggleStop = line => {
  const { stop: lines } = editor.marks;
  if (lines.has(line)) lines.delete(line);
  else lines.add(line);
  editor.drawMarks();
  say(
    lines.has(line)
      ? it`Punto di arresto alla riga ${line}.`
      : it`Tolto il punto di arresto dalla riga ${line}.`,
  );
};
$('breakpoint').onclick = () => {
  toggleStop(editor.position().line);
  editor.area.focus();
};
$('save-here').onclick = async () => {
  if (freed) {
    saver.closed = true;
    location.reload();
    return;
  }
  if (
    !confirm(
      it`Salvare da questa scheda? La pagina si ricarica con l’ultima copia salvata: le modifiche fatte qui andranno perse. Scarica prima il progetto se vuoi conservarle.`,
    )
  )
    return;
  if (await saver.takeOver()) {
    saver.closed = true;
    location.reload();
  } else {
    say(it`L’altra scheda non risponde. Chiudila e riprova.`, true);
  }
};
// The other tab has been closed. Without changes on its side saving goes on from here; otherwise two copies
// exist and the user chooses one.
let freed = false;
async function myTurn() {
  const last = await read(info.id).catch(() => null);
  if (last && last.stamp !== saver.stamp) {
    freed = true;
    $('elsewhere-text').textContent =
      it`L’altra scheda è stata chiusa dopo aver salvato modifiche che qui non ci sono.`;
    $('save-here').textContent = it`Apri l’ultima copia salvata`;
    $('keep-here').hidden = false;
    return;
  }
  $('elsewhere').hidden = true;
  saver.resume();
  say(it`L’altra scheda è stata chiusa: il salvataggio riprende da qui.`);
}
$('keep-here').onclick = () => {
  freed = false;
  $('elsewhere').hidden = true;
  keep();
  saver.resume();
  say(it`È stata conservata la copia di questa scheda.`);
};
document.addEventListener('keydown', event => {
  if (event.key === 'F10' && tracer) {
    event.preventDefault();
    step();
  }
  if (event.key === 'F9' && tracer) {
    event.preventDefault();
    $('breakpoint').click();
  }
});

output = new OutputView({
  host: $('output'),
  scroller: $('panel-output'),
  notes: $('notes'),
  form: $('answer'),
  field: $('answer-field'),
  end: $('answer-end'),
  reveal: place => {
    if (place.path !== project.active && project.files.has(place.path)) openFile(place.path);
    area('code');
    editor.reveal(place.line);
  },
});
editor = new Editor($('editor-host'), {
  language,
  change: () => {
    if (tracer?.machine && !state.running) forgetRun();
    changed();
    controls();
  },
  run: () => run(),
  moved: ({ line, column }) => {
    $('cursor').textContent = it`Riga ${line}, colonna ${column}`;
  },
  toggle: tracer ? toggleStop : null,
});
$('symbols').append(
  ...language.symbols.map(symbol =>
    button(symbol, () => editor.type(symbol), {
      'aria-label': it`Inserisci ` + symbol,
      onpointerdown: event => event.preventDefault(),
    }),
  ),
);
if (tracer) {
  $('tab-inspector').hidden = $('debug-tools').hidden = $('near-steps').hidden = $('widen').hidden = false;
  // On a phone the editor and the drawing are not visible together: the commands are in both places.
  $('near-steps').append(
    ...['watch', 'step', 'back', 'resume'].map(id =>
      button($(id).textContent, () => $(id).click(), { data: { for: id } }),
    ),
  );
  machineView = language.debug
    ? new MachineView($('inspector'), {
        language: info.id,
        processor: language.processor,
        describe: language.describe,
        seek,
        lesson,
      })
    : new TraceView($('inspector'), {
        language: info.id,
        translate: recording => language.translate?.(recording, tracer) ?? tracer.translate(),
        lesson,
        voice: language.voice ?? VOICES[language.trace],
        seek,
        title: path => (pathOf({ path }) === state.source ? '' : path),
      });
  machineView.show(null);
}
if (language.console) $('console-field').placeholder = language.console;

// What is saved says when it is still the program of the first visit, in the language of the page.
const first = () => {
  keep();
  return untouched() ? { template: LANG } : {};
};
saver = new Saver(info.id, {
  state: () => {
    const mark = first();
    return { ...project.saved(), ...mark };
  },
  draft: () => ({ path: state.binary ? '' : state.shown, text: editor.value, ...first() }),
  changed: event => {
    if (event.erased) {
      location.replace('./');
      return;
    }
    if (event.free) {
      myTurn();
      return;
    }
    if (event.elsewhere) $('elsewhere').hidden = false;
    $('saved').textContent = saver.elsewhere
      ? it`Salvataggio sospeso`
      : event.error
        ? it`Non salvato: scarica il progetto`
        : it`Salvato nel browser`;
    $('saved').dataset.error = String(Boolean(event.error));
    if (event.error)
      say(
        it`Il browser non ha salvato le modifiche: ` +
          message(event.error) +
          it` Scarica il progetto per conservarle.`,
        true,
      );
  },
});
const mine = await saver.claim();
if (!mine) $('elsewhere').hidden = false;
let stored;
try {
  stored = await read(info.id);
  saver.stamp = stored?.stamp;
} catch {
  say(it`Archivio del browser non disponibile: scarica il progetto prima di chiudere.`, true);
}
// It gives way to the one of this page.
if (stored?.template && stored.template !== LANG && !stored.inputs?.length) stored = undefined;
try {
  project = new Project(stored);
} catch {
  project = new Project();
  say(it`La copia salvata non era leggibile ed è stata lasciata da parte.`, true);
}
// The last changes of a page closed too soon, kept apart by the saver.
const draft = mine ? takeDraft(info.id) : null;
if (draft?.path && (!draft.template || draft.template === LANG))
  try {
    project.show(project.write(draft.path, encode(draft.text)));
  } catch {
    /* the file can no longer have that name */
  }
if (!project.files.size) {
  project.write(language.file, encode(fitted(language.template)));
  project.show(language.file);
}
if (!project.active) project.show([...project.files.keys()][0]);
{
  const shared = { language, openExample, follow: tracer ? followExample : null };
  study = new Study({ host: $('panel-path'), ...shared, openExercise, check, stop });
  gallery = new Gallery({ host: $('panel-examples'), ...shared });
}
$('file-list').after(...beside());
showActive();
renderGuide();
await study.index();
// The address can ask for a lesson, as the R workbench does.
const wanted = /^(?:calcolatore\/|sicurezza\/)?[\w-]+\.md$/.exec(
  asked.get('lesson') ?? asked.get('lezione') ?? '',
)?.[0];
if (wanted) await study.open(wanted, false);
else if (await recognise(project.active))
  await study.open(exerciseOf(project.active).lesson.id + '.md', false);
if (!$('status').dataset.error || $('status').dataset.error === 'false')
  say(it`Pronto. Il motore di ${language.name} si carica alla prima esecuzione (${info.size}).`);
offline({ keep: true }).catch(() => {});
