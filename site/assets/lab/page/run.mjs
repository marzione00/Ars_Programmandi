// An ordinary run: the engine gets ready, the program runs, its end is told and explained.
import { $, button } from '../../common/dom.mjs';
import { LOCALE, both, it } from '../../common/i18n.mjs';
import { variables } from '../drawing/inspector.mjs';
import { execute } from '../engines/session.mjs';
import { Stopped } from '../engines/worker-engine.mjs';
import { decode, unitFiles, unitOf } from '../project/project.mjs';
import { isSource, keep, renderFiles, showActive } from './files.mjs';
import { area, controls, show } from './layout.mjs';
import { explanation } from './output.mjs';
import { breakpoints, debugGo, debugLoad } from './slow-motion.mjs';
import { engine, lab, language, message, say, state, tracer } from './state.mjs';

export async function prepare() {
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
export const request = () => {
  keep();
  const unit = unitOf(lab.project.active);
  return {
    unit,
    path: lab.project.active,
    files: unitFiles(lab.project.files, lab.project.active),
    entry: lab.project.active.slice(unit.length),
    input: readyInput(),
  };
};
const LONG = it` Se un ciclo non termina, premi Ferma.`;
export let watch;
let late = false;
export function progress({ label }) {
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
export function watchTime() {
  clearTimeout(watch);
  late = false;
  watch = setTimeout(() => {
    late = true;
    if (!state.running || lab.output.answer || state.phase === 'avvio') return;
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
  lab.output.clear();
  lab.editor.marks.error.clear();
  lab.editor.marks.current = 0;
  lab.editor.drawMarks();
  show('tab-output');
  controls();
  if (matchMedia('(max-width:900px)').matches) area('result');
  watchTime();
}
// A button that is disabled or hidden loses the keyboard: at the end it goes back where it was.
export function end() {
  state.running = false;
  clearTimeout(watch);
  controls();
  if (document.activeElement === document.body)
    [state.focus, $('run')]
      .find(item => item?.isConnected && !item.disabled && item.offsetParent)
      ?.focus({ preventScroll: true });
}
export function forgetRun() {
  if (state.paused || tracer?.machine) {
    state.paused = false;
    tracer.machine = null;
    lab.machineView?.show(null);
  }
}

export async function run() {
  if (state.running || !isSource(lab.project.active)) return;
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
        output: (stream, text) => lab.output.write(stream, text),
        image: png => lab.output.image(png),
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
export async function ask() {
  show('tab-output');
  say(it`Il programma aspetta un valore.`);
  const answer = lab.output.ask();
  controls();
  if (matchMedia('(max-width:900px)').matches) area('result');
  const line = await answer;
  if (line !== undefined) say(it`In esecuzione…`);
  return line;
}
export function failed(error) {
  if (error instanceof Stopped) {
    finish({ status: 'stopped' }, '');
    return;
  }
  state.ready = engine.started && state.ready;
  lab.output.line('err', message(error));
  say(message(error), true);
}
const seconds = value =>
  value >= 1000 ? (value / 1000).toFixed(1).replace('.', ',') + ' s' : Math.max(1, Math.round(value)) + ' ms';

export function finish(result, unit) {
  if (result.status === 'stopped') {
    lab.output.line('note', it`Programma fermato.`);
    say(it`Programma fermato.`);
    state.ready = engine.started;
    return;
  }
  // The explanation comes from the compiler and from the errors of the program, never from what it prints.
  const text = (result.messages ?? '') + '\n' + (result.errors ?? '') + '\n' + (result.error ?? '');
  const bad = ['compile', 'error', 'limit'].includes(result.status);
  if (result.messages) {
    lab.output.line(result.status === 'compile' ? 'err' : 'warn', result.messages.trimEnd());
  }
  if (result.error) lab.output.line('err', result.error);
  for (const notice of result.notices ?? []) lab.output.line('warn', it`Riga ${notice.line}. ${notice.text}`);
  if (result.changed?.length || result.removed?.length) {
    const refused = received(unit, result);
    if (result.changed.length)
      lab.output.line('note', it`File scritti: ` + result.changed.map(([path]) => path).join(', '));
    for (const problem of refused) lab.output.line('warn', problem);
  }
  if (result.variables) lab.machineView.outcome(variables(result.variables));
  describe(result, text, unit, bad);
  if (!bad && language.advice && lab.project.files.has(state.source))
    for (const note of language.advice(
      decode(lab.project.files.get(state.source)) ?? '',
      unitFiles(lab.project.files, state.source),
      state.source,
    ))
      lab.output.line('warn', note);
  if (
    !result.messages &&
    /warning:/.test(text) === false &&
    !bad &&
    !result.output &&
    !result.changed?.length
  )
    lab.output.line('note', it`Il programma è terminato senza scrivere nulla.`);
  if (result.missing) offerPackage(result.missing);
  if (result.note) lab.output.line('note', result.note);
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
export function received(unit, result) {
  keep();
  const refused = lab.project.apply(unit, result.changed, result.removed);
  if (lab.project.active !== state.shown || result.changed.some(([path]) => unit + path === state.shown)) {
    // A deleted file leaves its place to another one of the same program.
    if (!lab.project.files.has(state.shown)) {
      const next =
        [state.source, ...lab.project.open, ...lab.project.files.keys()].find(
          path => lab.project.files.has(path) && unitOf(path) === unit,
        ) ?? [...lab.project.files.keys()][0];
      if (next) lab.project.show(next);
    }
    showActive();
  } else {
    renderFiles();
  }
  lab.saver.schedule();
  return refused;
}
// The first error of the text, its explanation and its line; without errors, a warning that is worth one.
function describe(result, text, unit, bad) {
  const at = path => (path ? unit + path : state.source);
  const exists = place => place.line && lab.project.files.has(at(place.path));
  const found = result.problems
    ? { text, places: result.problems.map(({ line }) => ({ path: '', line })) }
    : (language.diagnose?.(text) ?? { text, places: language.places(text) });
  if (!bad && !found.mild) return;
  const places = found.places.filter(exists);
  if (result.line && bad) places.unshift({ path: '', line: result.line });
  const mine = places.filter(place => at(place.path) === lab.project.active);
  if (bad)
    for (const place of result.status === 'compile' ? mine : mine.slice(0, 1))
      lab.editor.marks.error.add(place.line);
  lab.editor.drawMarks();
  // A package that can be downloaded has its own box.
  const known = result.missing ? null : explanation(language, found.text);
  const place = places[0] && {
    line: places[0].line,
    path: at(places[0].path),
    other: at(places[0].path) === state.source ? '' : places[0].path,
  };
  if (!bad) {
    if (known) lab.output.explain({ ...known, place, mild: true });
    return;
  }
  if (known) lab.output.explain({ ...known, place });
  else if (place && !result.missing)
    lab.output.explain({
      title:
        result.status === 'compile' ? it`Errore nel testo del programma` : it`Errore durante l’esecuzione`,
      text: it`Il messaggio indica il punto del programma da controllare.`,
      place,
    });
}
export function offerPackage(name) {
  lab.output.explain({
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
export function stop() {
  if (lab.output.answer) {
    lab.output.abandon();
    return;
  }
  if (state.watching) {
    state.watching = 'stop';
    lab.machineView.hurry();
    return;
  }
  if (state.running) {
    (tracer ?? engine).stop();
    if (!language.debug) state.ready = false;
  } else if (state.paused) {
    forgetRun();
    lab.editor.marks.current = 0;
    lab.editor.drawMarks();
    controls();
    say(it`Esecuzione interrotta.`);
  }
}

export function connect() {
  $('run').onclick = run;
  $('stop').onclick = $('stop-here').onclick = stop;
  $('clear').onclick = () => lab.output.clear();
  $('input-field').oninput = () => {
    lab.project.input = $('input-field').value;
    lab.saver.schedule();
  };
}
