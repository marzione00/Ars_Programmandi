// The commands that run the code: the whole script, the statement at the cursor, the console.
import { it } from '../common/i18n.mjs';
import { MAX_SCRIPT } from '../common/limits.mjs';
import { parseStatement, selectedCode, statementExpression } from '../common/r-code.mjs';
import { notebookStructureLocked, readyToRun } from './controls.mjs';
import { notebookActive } from './documents.mjs';
import { cursor, syncScroll } from './editor.mjs';
import { raw } from './engine.mjs';
import { execute } from './execution.mjs';
import { status } from './messages.mjs';
import { runNotebook, withNotebookR } from './notebook-run.mjs';
import { runSlow } from './slow-motion.mjs';
import { $, bench, consoleInput, editor } from './state.mjs';

// The code to run at the cursor: the selection or the whole statement, however many lines it takes, and
// the line of the next one. When the parser cannot answer, the single line is run.
async function statementAt(area) {
  const { value, selectionStart: start, selectionEnd: end } = area;
  const plain = { code: selectedCode(value, start, end) };
  if (start !== end || !bench.ready || notebookStructureLocked()) return plain;
  try {
    const at = parseStatement(
      await raw(statementExpression(value, value.slice(0, start).split('\n').length)),
    );
    if (area.value !== value || at.state === 'end') return { code: '' };
    return {
      code: value
        .split('\n')
        .slice(at.from - 1, at.to)
        .join('\n'),
      next: at.state === 'error' ? 0 : at.next,
    };
  } catch {
    return plain;
  }
}
function moveToLine(area, line) {
  const start = area.value
    .split('\n')
    .slice(0, line - 1)
    .reduce((n, text) => n + text.length + 1, 0);
  area.setSelectionRange(start, start);
  const height = parseFloat(getComputedStyle(area).lineHeight) || 24;
  const top = (line - 1) * height;
  if (top < area.scrollTop || top + 2 * height > area.scrollTop + area.clientHeight)
    area.scrollTop = Math.max(0, top - 3 * height);
  if (area === editor) {
    syncScroll();
    cursor();
  }
}
// Runs the statement at the cursor and moves to the next one, like RStudio.
let locating = false;
export async function runStatement(area, run) {
  if (locating) return;
  locating = true;
  let found;
  try {
    found = await statementAt(area);
  } finally {
    locating = false;
  }
  const { code, next } = found;
  if (!code.trim()) {
    status(it`Nessuna istruzione da eseguire da questa riga in poi.`);
    return false;
  }
  if (next) moveToLine(area, next);
  return run(code);
}
// The command given again while a statement is running asks for one more statement when it ends, as in
// RStudio. An error leaves out those still waiting.
let stepping = false;
let waiting = 0;
export async function runSelected() {
  if (notebookActive) return;
  if (stepping) {
    waiting = Math.min(waiting + 1, 50);
    return;
  }
  stepping = true;
  try {
    if (!(await readyToRun())) return;
    do {
      if (bench.busy) {
        status(it`Attendi la conclusione del calcolo o usa Reset sessione.`, true);
        return;
      }
      if ((await runStatement(editor, code => execute(code, { statement: true }))) === false) return;
      showConsole();
    } while (waiting-- > 0 && bench.ready && !bench.purging && !notebookActive);
  } finally {
    stepping = false;
    waiting = 0;
  }
}
export async function runAll() {
  if (notebookActive) return bench.ready ? runNotebook() : withNotebookR(() => runNotebook());
  if (!(await readyToRun())) return;
  await execute(editor.value);
  // On a phone the results are below the editor, out of sight.
  if (matchMedia('(max-width:900px)').matches) $('quick-results').click();
  else showConsole();
}
// The page scrolls to the commands above the editor when the last lines of the console would stay hidden.
function showConsole() {
  if (matchMedia('(max-width:900px)').matches || $('panel-console').hidden) return;
  const { bottom } = $('console-output').getBoundingClientRect();
  if (bottom > innerHeight) document.querySelector('.quick-nav').scrollIntoView({ block: 'start' });
}

export function connect() {
  $('run-all').onclick = runAll;
  $('run-slow').onclick = $('quick-slow').onclick = () => runSlow();
  $('run-selection').onclick = runSelected;
  $('console-form').onsubmit = async e => {
    e.preventDefault();
    if (bench.busy || !consoleInput.value.trim() || !(await readyToRun())) return;
    const code = consoleInput.value;
    if (code.length <= MAX_SCRIPT) {
      bench.history.push(code);
      while (bench.history.length > 100 || bench.history.reduce((s, x) => s + x.length, 0) > 500000)
        bench.history.shift();
    }
    bench.historyIndex = bench.history.length;
    consoleInput.value = '';
    execute(code, { statement: true });
  };
  consoleInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      $('console-form').requestSubmit();
    } else if (e.key === 'ArrowUp' && !consoleInput.value.includes('\n')) {
      e.preventDefault();
      bench.historyIndex = Math.max(0, bench.historyIndex - 1);
      consoleInput.value = bench.history[bench.historyIndex] ?? '';
    } else if (e.key === 'ArrowDown' && !consoleInput.value.includes('\n')) {
      e.preventDefault();
      bench.historyIndex = Math.min(bench.history.length, bench.historyIndex + 1);
      consoleInput.value = bench.history[bench.historyIndex] ?? '';
    }
  });
}
