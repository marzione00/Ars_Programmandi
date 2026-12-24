// Which commands can be used now, and one operation at a time: every command that touches R or the files of the
// project goes through exclusive() or fileOperation().
import { it } from '../common/i18n.mjs';
import { boundedText } from '../common/text.mjs';
import { startR, starting } from './engine.mjs';
import { errText, log, startWatch, status, stopWatch } from './messages.mjs';
import { notebookRunning } from './notebook-run.mjs';
import { $, bench } from './state.mjs';

export function notebookStructureLocked() {
  return bench.purging || bench.busy || starting || bench.projectChanging || notebookRunning;
}
// On an origin shared with other sites R starts only when the user asks: any command that runs code does it.
const canStart = () =>
  !bench.ready && !starting && !bench.purging && bench.initialized && !$('origin-warning').hidden;
export async function readyToRun() {
  if (canStart()) await startR();
  return bench.ready;
}
export function ui() {
  const locked = notebookStructureLocked();
  document
    .querySelectorAll('[data-ready]')
    .forEach(x => (x.disabled = locked || !bench.ready || x.dataset.unavailable === 'true'));
  if (canStart()) {
    $('run-all').disabled =
      $('run-selection').disabled =
      $('run-slow').disabled =
      $('quick-slow').disabled =
        locked;
  }
  $('run-all').textContent = starting
    ? it`Avvio di R…`
    : canStart()
      ? it`▶ Avvia R ed esegui`
      : it`▶ Esegui tutto`;
  document.querySelectorAll('[data-file]').forEach(x => (x.disabled = locked || !bench.filesReady));
  document.querySelectorAll('[data-notebook-edit]').forEach(x => (x.disabled = locked));
  for (const id of [
    'add-text-cell',
    'add-r-cell',
    'project-select',
    'project-new',
    'project-duplicate',
    'project-rename',
    'project-delete',
  ])
    $(id).disabled = locked;
  $('engine').textContent = bench.purging
    ? it`SESSIONE CHIUSA`
    : starting
      ? it`AVVIO WEBR`
      : bench.busy || notebookRunning
        ? it`R / IN ESECUZIONE`
        : bench.ready
          ? it`● R / ATTIVO`
          : it`R / NON ATTIVO`;
  $('retry').hidden = bench.purging || bench.ready || starting;
  $('notebook-start').hidden = bench.purging || bench.ready;
  $('notebook-start').disabled = locked || !bench.initialized;
  $('notebook-start').textContent = starting ? it`Avvio R…` : it`Avvia R`;
  $('notebook-close').disabled = locked;
  if ($('panel-notebook').hidden === false) {
    $('quick-run').textContent = starting
      ? it`Avvio di R…`
      : canStart()
        ? it`▶ Avvia R ed esegui`
        : it`▶ Esegui notebook`;
    $('quick-run').disabled = locked || (!bench.ready && !canStart());
    if (canStart())
      for (const control of document.querySelectorAll('[data-run-cell]')) control.disabled = locked;
  } else {
    $('quick-run').textContent = starting
      ? it`Avvio di R…`
      : canStart()
        ? it`▶ Avvia R ed esegui`
        : it`▶ Esegui`;
    $('quick-run').disabled = locked || (!bench.ready && !canStart());
  }

  $('reinstall-packages').disabled = locked || !bench.ready || !bench.restoredPackages.length;
  $('purge-data').disabled = !bench.initialized || bench.purging;
  $('session-only').disabled =
    !bench.initialized || bench.purging || bench.projectChanging || bench.savedElsewhere;
  $('save-elsewhere').hidden = !bench.savedElsewhere || bench.purging;
  $('reset').disabled = bench.purging;
}
// A disabled button loses the focus. Give it back, or to the control that replaced it.
export function keepFocus() {
  const from = document.activeElement;
  const key = from?.dataset?.focusKey;
  return () => {
    if (bench.purging || (document.activeElement !== document.body && document.activeElement !== from))
      return;
    const target = from?.isConnected
      ? from
      : key && document.querySelector('[data-focus-key="' + CSS.escape(key) + '"]');
    if (target && target !== document.body && !target.disabled) target.focus({ preventScroll: true });
  };
}
export async function exclusive(label, fn) {
  const restore = keepFocus();
  if (bench.purging || !bench.ready || bench.busy || starting || bench.projectChanging) {
    status(
      bench.ready
        ? it`Attendi la conclusione del calcolo o usa Reset sessione.`
        : it`Il motore R non è pronto.`,
      true,
    );
    return;
  }
  bench.busy = true;
  status(label);
  ui();
  startWatch(label);
  try {
    const result = await fn();
    if (!bench.purging && result !== false) status(it`Sessione R pronta.`);
    return result;
  } catch (e) {
    log(errText(e), 'error');
    if (!bench.purging) status(boundedText(errText(e)), true);
    return false;
  } finally {
    stopWatch();
    bench.busy = false;
    ui();
    restore();
  }
}
export async function fileOperation(label, fn) {
  if (
    bench.purging ||
    !bench.filesReady ||
    bench.busy ||
    starting ||
    bench.projectChanging ||
    notebookRunning
  )
    return;
  const restore = keepFocus();
  bench.busy = true;
  status(label);
  ui();
  startWatch(label);
  try {
    await fn();
    if (!bench.purging)
      status(bench.ready ? it`Sessione R pronta.` : it`File locali disponibili. R non è ancora attivo.`);
  } catch (e) {
    log(errText(e), 'error');
    if (!bench.purging) status(boundedText(errText(e)), true);
  } finally {
    stopWatch();
    bench.busy = false;
    ui();
    restore();
  }
}
