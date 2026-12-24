// Exercises and examples: their files in the project, the check of a solution, the lesson of a drawing.
import { $ } from '../../common/dom.mjs';
import { both, it } from '../../common/i18n.mjs';
import { execute } from '../engines/session.mjs';
import { Stopped } from '../engines/worker-engine.mjs';
import { evaluate } from '../lessons/checks.mjs';
import { fit } from '../lessons/notes.mjs';
import { decode, encode, unitFiles, unitOf } from '../project/project.mjs';
import { keep, renderFiles, showActive } from './files.mjs';
import { area, controls, show, widen } from './layout.mjs';
import { explanation } from './output.mjs';
import { end, forgetRun, prepare, watchTime } from './run.mjs';
import { slowly } from './slow-motion.mjs';
import { engine, lab, language, message, say, state } from './state.mjs';

// The lesson that explains what a view of the drawing shows.
export async function lesson(file) {
  show('tab-path');
  area('study');
  if ($('lab').dataset.wide === 'true') widen(false);
  await lab.study.open(file.includes('/') ? file : 'calcolatore/' + file);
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
export function exerciseOf(path) {
  return state.exercises.get(unitOf(path ?? '')) ?? null;
}
// An exercise of an earlier visit is found again from the name of its folder.
export async function recognise(path) {
  const unit = unitOf(path ?? '');
  const number = unit.startsWith(FOLDERS.exercises + '/') && /\/(\d\d-)/.exec(unit)?.[1];
  if (!number || state.exercises.has(unit) || !lab.study) return state.exercises.has(unit);
  try {
    const file = (await lab.study.list('')).find(item => item.file.startsWith(number)).file;
    const lesson = await lab.study.lesson(file);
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
export const untouched = () =>
  lab.project.files.size === 1 &&
  lab.project.files.has(language.file) &&
  plain(decode(lab.project.files.get(language.file)) ?? '') === plain(language.template);
function place(unit, files, replace) {
  keep();
  for (const [name, text] of Object.entries(files))
    if (replace || !lab.project.files.has(unit + name)) lab.project.write(unit + name, encode(text));
  lab.project.show(unit + Object.keys(files)[0]);
  showActive();
  area('code');
}
// The comments are as wide as the editor: on a phone nobody has to scroll sideways to read them.
export function fitted(code) {
  return fit(code, language.grammar, Math.max(30, Math.min(96, lab.editor.columns)));
}
export function openExample(lesson, number, example) {
  keep();
  const unit = lesson.collection
    ? `${FOLDERS.examples}/${lesson.id.slice(0, 2)}-${example.id}/`
    : folder('lessons', lesson, both('esempio-', 'example-') + number);
  const path = unit + language.file;
  const old = lab.project.files.get(path);
  const written = old && decode(old);
  const code = fitted(example.code);
  if (
    old &&
    written !== code &&
    plain(written) !== plain(example.code) &&
    !confirm(it`Hai modificato questo esempio. Sostituirlo con il testo originale?`)
  ) {
    lab.project.show(path);
    showActive();
    area('code');
    return;
  }
  for (const open of [...lab.project.open])
    if (/^(?:lezioni|esempi|lessons|examples)\//.test(open) && !open.startsWith(unit))
      lab.project.close(open);
  place(unit, { [language.file]: code, ...example.files }, true);
  $('input-field').value = lab.project.input = example.input;
  say(
    it`Esempio aperto. Premi Esegui.` +
      (example.input ? it` I valori che legge sono già nella scheda Ingresso.` : ''),
  );
}
// An example followed at once: the view of the machine that the lesson talks about is already open.
export async function followExample(lesson, number, example) {
  if (state.running) return;
  openExample(lesson, number, example);
  if (example.attributes.vista) lab.machineView.lens.choose(example.attributes.vista);
  await slowly();
}
export function openExercise(lesson, exercise, restart) {
  const unit = exerciseFolder(lesson, exercise);
  if (
    restart &&
    lab.project.files.has(unit + language.file) &&
    !confirm(it`Ricominciare l’esercizio? Il codice scritto finora verrà sostituito.`)
  )
    return;
  state.exercises.set(unit, { lesson, exercise });
  place(unit, { [language.file]: exercise.start, ...exercise.files }, restart);
  $('input-field').value = lab.project.input = '';
  say(it`Esercizio aperto. Quando sei pronto premi Verifica esercizio.`);
  controls();
  lab.editor.area.focus({ preventScroll: true });
}
export async function check(lesson, exercise, progressOf = () => {}) {
  if (state.running) return null;
  const unit = exerciseFolder(lesson, exercise);
  const path = unit + language.file;
  if (!lab.project.files.has(path)) {
    openExercise(lesson, exercise, false);
    return null;
  }
  keep();
  state.running = true;
  forgetRun();
  lab.output.clear();
  lab.editor.marks.error.clear();
  lab.editor.drawMarks();
  state.source = '';
  state.focus = document.activeElement;
  controls();
  watchTime();
  try {
    await prepare();
    state.phase = '';
    const report = await evaluate({
      exercise,
      files: unitFiles(lab.project.files, path),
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

export function connect() {
  $('check').onclick = async () => {
    const current = exerciseOf(lab.project.active);
    if (!current) return;
    show('tab-path');
    area('study');
    if (lab.study.current !== current.lesson) await lab.study.open(current.lesson.id + '.md', false);
    current.exercise.view.scrollIntoView({ block: 'center' });
    lab.study.verify(current.lesson, current.exercise);
  };
}
