// The page of a language. It connects the parts, opens the project that was saved and the lesson that was asked for.
import { $, button } from '../../common/dom.mjs';
import { LANG, it } from '../../common/i18n.mjs';
import { offline } from '../../common/offline.mjs';
import { admitted } from '../../common/portal.mjs';
import { Gallery } from '../lessons/gallery.mjs';
import { Study } from '../lessons/study.mjs';
import { Project, encode } from '../project/project.mjs';
import { read, takeDraft } from '../project/store.mjs';
import { connect as connectConsole } from './console.mjs';
import { Editor } from './editor.mjs';
import {
  check,
  connect as connectExercises,
  exerciseOf,
  fitted,
  followExample,
  openExample,
  openExercise,
  recognise,
} from './exercises.mjs';
import { changed, connect as connectFiles, openFile, showActive } from './files.mjs';
import { beside, renderGuide } from './guide.mjs';
import { area, connect as connectLayout, controls, show } from './layout.mjs';
import { OutputView } from './output.mjs';
import { connect as connectRun, forgetRun, run, stop } from './run.mjs';
import { connect as connectSaving } from './saving.mjs';
import { connect as connectSlowMotion, toggleStop } from './slow-motion.mjs';
import { asked, info, lab, language, loadPageLanguage, say, state, tracer } from './state.mjs';

/** The output and the editor, with what they tell to the rest of the page. */
function createParts() {
  lab.output = new OutputView({
    host: $('output'),
    scroller: $('panel-output'),
    notes: $('notes'),
    form: $('answer'),
    field: $('answer-field'),
    end: $('answer-end'),
    reveal: place => {
      if (place.path !== lab.project.active && lab.project.files.has(place.path)) openFile(place.path);
      area('code');
      lab.editor.reveal(place.line);
    },
  });
  lab.editor = new Editor($('editor-host'), {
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
      button(symbol, () => lab.editor.type(symbol), {
        'aria-label': it`Inserisci ` + symbol,
        onpointerdown: event => event.preventDefault(),
      }),
    ),
  );
}

/** The project as it was left in this browser, or a new one with the program of the first visit. */
async function openProject() {
  const mine = await lab.saver.claim();
  if (!mine) $('elsewhere').hidden = false;
  let stored;
  try {
    stored = await read(info.id);
    lab.saver.stamp = stored?.stamp;
  } catch {
    say(it`Archivio del browser non disponibile: scarica il progetto prima di chiudere.`, true);
  }
  // It gives way to the one of this page.
  if (stored?.template && stored.template !== LANG && !stored.inputs?.length) stored = undefined;
  try {
    lab.project = new Project(stored);
  } catch {
    lab.project = new Project();
    say(it`La copia salvata non era leggibile ed è stata lasciata da parte.`, true);
  }
  // The last changes of a page closed too soon, kept apart by the saver.
  const draft = mine ? takeDraft(info.id) : null;
  if (draft?.path && (!draft.template || draft.template === LANG))
    try {
      lab.project.show(lab.project.write(draft.path, encode(draft.text)));
    } catch {
      /* the file can no longer have that name */
    }
  if (!lab.project.files.size) {
    lab.project.write(language.file, encode(fitted(language.template)));
    lab.project.show(language.file);
  }
  if (!lab.project.active) lab.project.show([...lab.project.files.keys()][0]);
}

/** The panels beside the editor. */
async function openPanels() {
  const shared = { language, openExample, follow: tracer ? followExample : null };
  lab.study = new Study({ host: $('panel-path'), ...shared, openExercise, check, stop });
  lab.gallery = new Gallery({ host: $('panel-examples'), ...shared });
  $('file-list').after(...beside());
  showActive();
  renderGuide();
  await lab.study.index();
}

/**
 * The place that the address asks for: a lesson, as in the bench of R, or a section, as in the entry page, which is one
 * of the common paths or the examples. Without it, the lesson of the exercise in the editor.
 */
async function openPlace() {
  const section = asked.get('section') ?? asked.get('sezione');
  const wanted = /^(?:calcolatore\/|sicurezza\/)?[\w-]+\.md$/.exec(
    asked.get('lesson') ?? asked.get('lezione') ?? '',
  )?.[0];
  if (wanted) await lab.study.open(wanted, false);
  else if (section === 'esempi') show('tab-examples');
  else if (section && lab.study.reach(section, false)) return;
  else if (await recognise(lab.project.active))
    await lab.study.open(exerciseOf(lab.project.active).lesson.id + '.md', false);
}

async function start() {
  await loadPageLanguage();
  // The order counts where two parts listen to the same key.
  for (const connect of [
    connectLayout,
    connectFiles,
    connectRun,
    connectSlowMotion,
    connectExercises,
    connectConsole,
    connectSaving,
  ])
    connect();
  createParts();
  await openProject();
  await openPanels();
  await openPlace();
  if (!$('status').dataset.error || $('status').dataset.error === 'false')
    say(it`Pronto. Il motore di ${language.name} si carica alla prima esecuzione (${info.size}).`);
  offline({ keep: true }).catch(() => {});
}

if (!(await admitted())) {
  document.body.replaceChildren(it`Apri il laboratorio in una scheda propria.`);
  throw Error(it`Il laboratorio non si apre dentro un’altra pagina.`);
}
// Without a language there is nothing to open: the entry page lets the user choose.
if (info) await start();
else location.replace('./');
