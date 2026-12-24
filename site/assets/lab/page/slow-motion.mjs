// A run one step at a time: the processor or the recorder moves, the editor and the drawing follow.
import { $, button } from '../../common/dom.mjs';
import { it } from '../../common/i18n.mjs';
import { MachineView } from '../drawing/inspector.mjs';
import { unitOf } from '../project/project.mjs';
import { TraceView } from '../trace/view.mjs';
import { VOICES } from '../trace/voice.mjs';
import { lesson } from './exercises.mjs';
import { isSource, label } from './files.mjs';
import { area, controls, show, widen } from './layout.mjs';
import {
  ask,
  end,
  failed,
  finish,
  forgetRun,
  prepare,
  progress,
  request,
  stop,
  watch,
  watchTime,
} from './run.mjs';
import { info, lab, language, say, state, tracer } from './state.mjs';

// The lines with a breakpoint, in every file of the program, with the names the program gives them.
export function breakpoints() {
  const source = state.source || lab.project.active;
  const unit = unitOf(source);
  const all = new Map([...state.stops, [state.shown, lab.editor.marks.stop]]);
  return [...all]
    .filter(([path]) => lab.project.files.has(path) && unitOf(path) === unit)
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
    lab.project.active === pathOf(machine.instruction) &&
    (machine.status === 'pronto' || machine.status === 'ingresso');
  lab.editor.marks.current = active ? (machine.instruction?.line ?? 0) : 0;
  lab.editor.drawMarks();
  if (lab.editor.marks.current) lab.editor.reveal(lab.editor.marks.current, false);
}
function follow() {
  mark();
  lab.machineView.show(tracer.machine, tracer.reached);
}
export async function debugLoad(program, stops = false) {
  tracer.ended = false;
  setStops();
  const loaded = await tracer.load(
    program,
    {
      output: (stream, text) => lab.output.write(stream, text),
      image: png => lab.output.image(png),
      progress,
    },
    { stops: stops ? tracer.breakpoints : [] },
  );
  if (loaded.status !== 'pronto') {
    finish(loaded, unitOf(state.source));
    return false;
  }
  return true;
}
export async function debugGo(fresh = false) {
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
  if (language.debug && result.status === 'ok' && !lab.output.size)
    lab.output.line('note', it`Il programma è terminato senza scrivere nulla: il risultato è nei registri.`);
  finish(language.debug ? { ...result, output: ' ' } : result, unitOf(state.source));
}
// Prepares the program of the editor, stopped before its first instruction.
async function debugOpen() {
  const { path, ...program } = request();
  state.source = path;
  lab.output.clear();
  lab.editor.marks.error.clear();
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
  if (state.running || !isSource(lab.project.active)) return;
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
          if (tracer.machine && !state.running) lab.machineView.open();
        });
      }
      return;
    }
    lab.machineView.hurry();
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
      if (tracer.machine && !state.running) lab.machineView.play();
    });
  });
// The drawing takes the width it needs, unless the user has chosen another. Where it does not fit in height, the
// text of the phases goes to the top of the panel.
async function makeRoom() {
  const panel = $('panel-inspector');
  const narrow = matchMedia('(max-width:900px)').matches;
  if (!narrow && !state.sized && (panel.clientWidth < 700 || panel.clientHeight < 600)) widen(true);
  // The strip above the drawing takes its height only once it is on the page.
  await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
  const { bottom } = document.querySelector('.sight > .machine-scene').getBoundingClientRect();
  const edge = narrow ? $('near-steps').getBoundingClientRect().bottom : panel.getBoundingClientRect().top;
  if (bottom > panel.getBoundingClientRect().bottom)
    panel.scrollBy({ top: document.querySelector('.step-text').getBoundingClientRect().top - edge - 4 });
}
// Slow motion: the steps follow one another, each with the drawing of its phases, up to the end, to a
// breakpoint or to the pause.
export async function slowly() {
  if (state.watching) {
    state.watching = false;
    lab.machineView.hurry();
    return;
  }
  if (state.running || !isSource(lab.project.active)) return;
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
  await makeRoom();
  state.watching = true;
  controls();
  say(it`In esecuzione al rallentatore.`);
  let status = 'pronto';
  try {
    setStops();
    if (fresh && !tracer.machine.steps) await lab.machineView.open();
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
      lab.machineView.show(tracer.machine, tracer.reached);
      await lab.machineView.play(0, undefined, false);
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
export const toggleStop = line => {
  const { stop: lines } = lab.editor.marks;
  if (lines.has(line)) lines.delete(line);
  else lines.add(line);
  lab.editor.drawMarks();
  say(
    lines.has(line)
      ? it`Punto di arresto alla riga ${line}.`
      : it`Tolto il punto di arresto dalla riga ${line}.`,
  );
};

export function connect() {
  $('step').onclick = step;
  $('watch').onclick = slowly;
  $('back').onclick = () => {
    lab.machineView.hurry();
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
  $('breakpoint').onclick = () => {
    toggleStop(lab.editor.position().line);
    lab.editor.area.focus();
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
  if (tracer) {
    $('tab-inspector').hidden = $('debug-tools').hidden = $('near-steps').hidden = $('widen').hidden = false;
    // On a phone the editor and the drawing are not visible together: the commands are in both places.
    $('near-steps').append(
      ...['watch', 'step', 'back', 'resume'].map(id =>
        button($(id).textContent, () => $(id).click(), { data: { for: id } }),
      ),
    );
    lab.machineView = language.debug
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
    lab.machineView.show(null);
  }
}
