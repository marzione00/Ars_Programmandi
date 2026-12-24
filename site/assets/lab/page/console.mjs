// The console of the languages that have one: one line at a time in the same session.
import { $ } from '../../common/dom.mjs';
import { it } from '../../common/i18n.mjs';
import { variables } from '../drawing/inspector.mjs';
import { execute } from '../engines/session.mjs';
import { controls } from './layout.mjs';
import { ask, failed, forgetRun, offerPackage, prepare, progress, received, request } from './run.mjs';
import { engine, lab, language, say, state } from './state.mjs';

const history = [];
let past = 0;

export function connect() {
  $('console').onsubmit = async event => {
    event.preventDefault();
    const code = $('console-field').value;
    if (!code.trim() || state.running) return;
    history.push(code);
    past = history.length;
    $('console-field').value = '';
    state.running = true;
    controls();
    lab.output.write('in', '>>> ' + code + '\n');
    lab.output.last = null;
    try {
      const { unit, files } = lab.project.active ? request() : { unit: '', files: [] };
      await prepare();
      const consoleEngine = { run: (item, handlers) => engine.evaluate({ ...item, code }, handlers) };
      const result = await execute(
        consoleEngine,
        { files },
        {
          output: (stream, text) => lab.output.write(stream, text),
          image: png => lab.output.image(png),
          progress,
          ask,
        },
      );
      if (result.error) lab.output.line('err', result.error);
      if (result.variables) {
        forgetRun();
        lab.machineView.outcome(variables(result.variables));
      }
      if (result.changed?.length || result.removed?.length)
        for (const problem of received(unit, result)) lab.output.line('warn', problem);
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
  if (language.console) $('console-field').placeholder = language.console;
}
