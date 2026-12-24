// A script told one step at a time, with the same drawings of the laboratories.
import { both, it } from '../common/i18n.mjs';
import { tokenize } from '../common/r-code.mjs';
import { rQuote } from '../common/webr.mjs';
import { readyToRun, ui } from './controls.mjs';
import { notebookActive } from './documents.mjs';
import { syncScroll } from './editor.mjs';
import { raw } from './engine.mjs';
import { execute } from './execution.mjs';
import { showTab, toggleFocus } from './layout.mjs';
import { errText, status } from './messages.mjs';
import { $, bench, editor } from './state.mjs';

// The script told one step at a time, and the line of the editor that it has reached.
export let replay = null;
let stepLine = 0;
let stepText = '';
// The same script, told one step at a time in its own tab. A part of it when it is selected: the lines before
// it stay empty, so that the numbers are those of the editor.
export async function runSlow() {
  if (notebookActive || !(await readyToRun())) return;
  const { value, selectionStart: from, selectionEnd: to } = editor;
  const part = value.slice(from, to).trim();
  const code = part ? value.slice(0, from).replace(/[^\n]/g, '') + value.slice(from, to) : value;
  // Comments alone have no steps to show.
  if (!tokenize(code).some(([kind, text]) => kind !== 'comment' && text.trim())) {
    status(
      it`Lo script contiene soltanto commenti: scrivi almeno un’istruzione, oppure apri un esempio.`,
      true,
    );
    return;
  }
  try {
    const { Replay } = await import('../lab/trace/replay.mjs');
    replay ??= new Replay(
      line => {
        stepLine = line;
        stepText = editor.value;
        placeStepLine(true);
      },
      { ask: instructionsOf, lesson: lessonPage },
    );
  } catch (e) {
    status(errText(e), true);
    return;
  }
  replay.clear();
  let recorded = false;
  await execute(code, {
    follow: text => {
      replay.load(JSON.parse(text), code);
      recorded = true;
    },
  });
  if (!recorded) {
    if (bench.ready) showTab('console');
    return;
  }
  if (document.body.dataset.focus === 'editor') toggleFocus('editor');
  $('panel-trace').scrollIntoView({ block: 'start' });
  replay.play();
}
// The instructions of R for each statement of a script, asked by the view that shows them.
async function instructionsOf(texts) {
  while (bench.busy && bench.ready && !bench.purging) await new Promise(resolve => setTimeout(resolve, 150));
  if (!bench.ready || bench.purging) throw Error(it`R non è in funzione.`);
  bench.busy = true;
  ui();
  try {
    if ((await raw('base::as.character(base::is.null(base::getOption("lab.codice")))'))[0] === 'TRUE') {
      const { translator } = await import('../lab/trace/r.mjs');
      await bench.webR.evalRVoid(await translator());
    }
    return JSON.parse(
      (await raw(`base::getOption("lab.codice")(base::c(${texts.map(rQuote).join(',')}))`))[0],
    );
  } finally {
    bench.busy = false;
    ui();
  }
}
// The lesson that explains what a view of the drawing shows: it is in the laboratory of R.
const lessonPage = path =>
  window.open(
    both('lab.html?linguaggio=r&lezione=', 'lab.html?language=r&lesson=') +
      encodeURIComponent(path.includes('/') ? path : 'calcolatore/' + path),
    '_blank',
    'noopener',
  );
export async function loadRecorder() {
  if ((await raw('base::as.character(!base::is.null(base::getOption("lab.passi")))'))[0] === 'TRUE') return;
  const { recorder } = await import('../lab/trace/r.mjs');
  await bench.webR.evalRVoid(await recorder());
}
// The line about to run, in the editor. follow: brings it into view.
export function placeStepLine(follow = false) {
  // Another script, or a change in this one, no longer has that line.
  if (stepLine && editor.value !== stepText) {
    stepLine = 0;
    replay.pause();
  }
  const mark = $('step-line');
  mark.hidden = !stepLine;
  if (!stepLine) return;
  const style = getComputedStyle(editor);
  const height = parseFloat(style.lineHeight) || 24;
  const top = parseFloat(style.paddingTop) + (stepLine - 1) * height;
  if (follow && (top < editor.scrollTop || top + 2 * height > editor.scrollTop + editor.clientHeight)) {
    editor.scrollTop = Math.max(0, top - 3 * height);
    return syncScroll();
  }
  mark.style.height = height + 'px';
  mark.style.transform = `translateY(${top - editor.scrollTop}px)`;
}
