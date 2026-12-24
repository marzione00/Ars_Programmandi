// What the page says: the line of the status, the console, the notice of an operation that lasts too long.
import { it } from '../common/i18n.mjs';
import { MAX_LOG_ROWS, MAX_OUTPUT, WARN_MS } from '../common/limits.mjs';
import { boundedText } from '../common/text.mjs';
import { starting } from './engine.mjs';
import { saveFailures } from './saving.mjs';
import { $, bench } from './state.mjs';

let watchTimer = null;
let logChars = 0;
export const errText = e => (e instanceof Error ? e.message : String(e));
export function status(s, error = false) {
  if (!error && !bench.purging && saveFailures.size) {
    s = it`Modifiche non salvate nel browser: esporta il progetto. ` + s;
    error = true;
  }
  $('status').textContent = boundedText(s, 4000);
  $('status').dataset.error = String(error);
}
// The kind of message is written, not only coloured.
export const LOG_MARK = { error: it`Errore: `, warning: it`Avviso: ` };
export function log(text, type = 'stdout') {
  if (bench.purging) return;
  const out = $('console-output');
  const p = document.createElement('div');
  const kind = ['stdout', 'stderr', 'error', 'warning', 'message', 'info', 'command'].includes(type)
    ? type
    : 'stdout';
  p.className = 'log-line log-' + kind;
  p.textContent = (LOG_MARK[kind] ?? '') + boundedText(text);
  out.append(p);
  logChars += p.textContent.length;
  while (out.children.length > MAX_LOG_ROWS || logChars > MAX_OUTPUT) {
    logChars -= out.firstChild.textContent.length;
    out.firstChild.remove();
  }
  out.scrollTop = out.scrollHeight;
}
export function startWatch(label) {
  clearTimeout(watchTimer);
  $('watchdog').hidden = true;
  watchTimer = setTimeout(() => {
    if (!bench.purging && (bench.busy || starting)) {
      $('watchdog').textContent =
        label +
        it` dura da oltre 60 secondi. Attendi oppure usa Reset sessione per terminare il runtime ricaricando la pagina. Gli oggetti non esportati andranno persi.`;
      $('watchdog').hidden = false;
    }
  }, WARN_MS);
}
export function stopWatch() {
  clearTimeout(watchTimer);
  $('watchdog').hidden = true;
}

export function connect() {
  $('clear-console').onclick = () => {
    $('console-output').replaceChildren();
    logChars = 0;
  };
}
