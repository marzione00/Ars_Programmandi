// One run of some code of R: what is asked before, what is shown after.
import { it } from '../common/i18n.mjs';
import { MAX_LOG_ROWS, MAX_OUTPUT } from '../common/limits.mjs';
import { inputCalls } from '../common/r-code.mjs';
import { bidiControls, boundedText } from '../common/text.mjs';
import { ROOT, rQuote } from '../common/webr.mjs';
import { refreshAfterRun } from './after-run.mjs';
import { checkScript } from './checks.mjs';
import { offerSites, refusedSites } from './confinement.mjs';
import { exclusive } from './controls.mjs';
import { raw } from './engine.mjs';
import { absPath, assertNoLinks } from './files.mjs';
import { showTab } from './layout.mjs';
import { LOG_MARK, errText, log, status } from './messages.mjs';
import { notebookRunning } from './notebook-run.mjs';
import { renderResults } from './notebook.mjs';
import { addPlots, continuePlot, parses } from './plots.mjs';
import { loadRecorder } from './slow-motion.mjs';
import { $, bench } from './state.mjs';

/**
 * Runs some code of R, if nothing else is running, and shows what it does in the console and among the plots.
 * @param {string} code
 * @param {object} [opts]
 * @param {boolean} [opts.statement] a statement of the console or of the editor: it can go on with the last plot
 * @param {(recording) => void} [opts.follow] receives the recording of the run, made one step at a time
 * @param {(text: string, ok: boolean, figures: string[]) => void} [opts.onResult] receives the result of a cell
 * @param {boolean} [opts.notebook] a cell of the notebook that is running
 * @param {{name?: string}} [opts.document] the document of the cell: the code runs in its folder
 * @param {boolean} [opts.stay] the panel on the screen does not change
 * @returns false after an error
 */
export async function execute(code, opts = {}) {
  if (bench.purging || bench.projectChanging || (notebookRunning && !opts.notebook) || !code.trim()) return;
  if (!accepted(code, opts) || (!opts.onResult && opensHelp(code))) return;
  if (!opts.stay) showTab(opts.follow ? 'trace' : 'console');
  if (!opts.onResult) {
    for (const cell of bench.ide.cells) if (cell.type === 'r') cell.stale = true;
    renderResults();
  }
  return exclusive(it`R / esecuzione in corso…`, () => evaluate(code, opts));
}

// ---- Before the run
// Code too long is refused; the characters that make it look different from what it does need an answer.
function accepted(code, { onResult }) {
  try {
    checkScript(code);
  } catch (e) {
    status(errText(e), true);
    return false;
  }
  const hidden = bidiControls(code);
  if (
    !hidden.length ||
    confirm(
      it`Il codice contiene caratteri invisibili di direzione del testo (${hidden.join(', ')}), che possono farlo apparire diverso da ciò che viene eseguito. Eseguirlo comunque?`,
    )
  )
    return true;
  const note = it`Esecuzione annullata: il codice contiene caratteri di direzione del testo (${hidden.join(', ')}).`;
  status(note, true);
  onResult?.(note, false, []);
  return false;
}
// ?mean and help(mean) open the documentation panel: R would send the page to a pager it does not have here.
const HELP_CALL = /^\s*(?:\?\s*|help\(\s*)["'`]?([A-Za-z.][\w.]*)["'`]?\s*\)?\s*$/;
function opensHelp(code) {
  const topic = HELP_CALL.exec(code)?.[1];
  if (!topic || !bench.ready || bench.busy) return false;
  log('> ' + code.trim(), 'command');
  $('help-topic').value = topic;
  showTab('help');
  $('help-form').requestSubmit();
  return true;
}
function warnOfQuestions(code) {
  const asked = inputCalls(code);
  if (asked.length)
    log(
      asked.join(', ') +
        it`: il laboratorio non può attendere una risposta dalla tastiera e la funzione prosegue senza. Assegna il valore nel codice, per esempio n <- 5.`,
      'warning',
    );
}

// ---- The run
async function evaluate(code, opts) {
  refusedSites.clear();
  log('> ' + code, 'command');
  warnOfQuestions(code);
  // The lines of the output, for the cell of a notebook.
  const lines = [];
  let error = null;
  let figures = [];
  let shelter;
  let previousDirectory;
  try {
    if (opts.document) previousDirectory = await enterFolderOf(opts.document);
    const framed = !opts.onResult && (await parses(code));
    const follow = framed && opts.follow;
    // The console and the single statements go on with the last plot, as in RStudio: lines() after plot().
    const resume =
      framed && Boolean(opts.statement) && (!bench.openPlot || bench.plots.includes(bench.openPlot));
    if (framed && !resume) bench.openPlot = null;
    if (follow) await loadRecorder();
    shelter = await new bench.webR.Shelter();
    const { output = [], images = [] } = await shelter.captureR(
      framed ? withPlots(code, { resume, follow }) : code,
      {
        withAutoprint: true,
        captureConditions: true,
        captureStreams: true,
        captureGraphics: true,
        throwJsException: false,
      },
    );
    const failure = output.find(item => item.type === 'error');
    if (failure) error = boundedText(await conditionMessage(failure.data)) || it`Errore R`;
    await showOutput(
      output.filter(item => item !== failure),
      lines,
    );
    // The error is always reported, even beyond the display limit.
    if (failure) log(error, 'error');
    // What has been recorded is shown after the results: the script has run once, as in an ordinary run.
    if (follow) opts.follow((await raw('base::getOption("lab.passi")$dati()'))[0]);
    figures = framed ? await keepPlots(images, Boolean(failure)) : (addPlots(images, true) ?? []);
  } catch (e) {
    error = errText(e);
    log(error, 'error');
  } finally {
    await shelter?.purge().catch(() => {});
    if (previousDirectory && bench.webR) await returnTo(previousDirectory);
  }
  await refreshAfterRun();
  opts.onResult?.(resultText(lines, error), error === null, figures);
  offerSites();
  if (error !== null) {
    status(LOG_MARK.error + error, true);
    return false;
  }
}
// The code between the functions of session.R that keep the plot open from a statement to the next one.
const withPlots = (code, { resume, follow }) =>
  [
    `base::getOption("lab.grafici")$inizia(${resume ? 'TRUE' : 'FALSE'})`,
    follow ? `base::getOption("lab.passi")$esegui(${rQuote(code)})` : code,
    'base::getOption("lab.grafici")$conserva()',
  ].join('\n');
async function enterFolderOf({ name }) {
  const directory = name?.split('/').slice(0, -1).join('/') || '';
  if (directory) await assertNoLinks(directory);
  return bench.webR.evalRString('base::setwd(' + rQuote(directory ? absPath(directory) : ROOT) + ')');
}
async function returnTo(directory) {
  try {
    await bench.webR.evalRVoid('base::setwd(' + rQuote(directory) + ')');
  } catch (e) {
    log(it`Ripristino della cartella di lavoro non riuscito. ` + errText(e), 'warning');
  }
}

// ---- What the run has produced
async function conditionMessage(data) {
  if (typeof data === 'string') return data;
  try {
    const m = await data.get('message');
    const js = await m.toJs();
    return (js.values ?? []).join(' ');
  } catch {
    return String(data);
  }
}
// A long output keeps its beginning and its end, where the results usually are.
async function showOutput(items, lines) {
  const tail = items.length > MAX_LOG_ROWS - 20 ? 100 : 0;
  const shown = tail ? [...items.slice(0, MAX_LOG_ROWS - 20 - tail), null, ...items.slice(-tail)] : items;
  let emitted = 0;
  for (const [i, item] of shown.entries()) {
    const late = i >= shown.length - tail;
    if (!item || (!late && emitted >= MAX_OUTPUT * (tail ? 0.7 : 1))) {
      if (item && tail) continue;
      const note = tail
        ? it`[${items.length - shown.length + 1} o più righe intermedie omesse: per vederle tutte, scrivile in un file]`
        : it`Output aggiuntivo omesso dal visualizzatore.`;
      log(note, 'warning');
      lines.push(note);
      if (!item) continue;
      break;
    }
    const message = boundedText(await conditionMessage(item.data));
    log(message, item.type);
    emitted += message.length;
    lines.push(message);
  }
}
// Adds the plots of the run to the gallery, and decides whether the next statement can go on with the last one.
async function keepPlots(images, failed) {
  const [resumed, drawn] = await raw('base::getOption("lab.grafici")$stato()');
  // Without a plot in the gallery R has drawn again only the parameters of par(): every image is new.
  const fresh = resumed === 'TRUE' && bench.openPlot && images.length ? continuePlot(images) : images;
  const last = bench.plots.at(-1);
  const figures = addPlots(fresh) ?? [];
  const added = bench.plots.at(-1) !== last;
  if (!failed) {
    if (added) bench.openPlot = bench.plots.at(-1);
    else if (drawn !== 'TRUE') bench.openPlot = null;
  } else if (added) {
    // After an error the last plot is still open only if the statement did not begin another one.
    bench.openPlot = null;
    await bench.webR.evalRVoid('base::getOption("lab.grafici")$dimentica()');
  }
  return figures;
}
// Text of a cell after a run: the output first and the error last, as in the console; the error is never cut.
function resultText(captured, error, limit = 12000) {
  // Beyond the limit the middle is left out: the end holds the results.
  const cut = (text, max) => {
    const end = Math.min(3000, max >> 1);
    const mark = '\n[…]\n';
    return text.length <= max
      ? text
      : text.slice(0, Math.max(0, max - end - mark.length)) + mark + text.slice(-end);
  };
  if (error === null) return cut(captured.join('\n'), limit);
  const last = LOG_MARK.error + error;
  const before = cut(captured.join('\n'), Math.max(20, limit - last.length - 1));
  return before ? before + '\n' + last : last;
}
