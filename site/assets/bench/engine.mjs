// The life of the R engine: start, preparation of the session, end.
import { it } from '../common/i18n.mjs';
import { BASE, ROOT, VERSION, rQuote } from '../common/webr.mjs';
import { notebookStructureLocked, ui } from './controls.mjs';
import { refreshFiles, writeFile } from './files.mjs';
import { errText, log, startWatch, status, stopWatch } from './messages.mjs';
import { refreshPackages } from './packages.mjs';
import { snapshotState, writeEmergency } from './saving.mjs';
import { $, bench } from './state.mjs';
import { refreshEnv } from './viewer.mjs';

export let starting = false;
export let basePackages = new Set();
// Code of the laboratory finds the functions of R even when the user has defined others with the same
// names, such as paste <- function(...): the enclosure of baseenv() is the empty environment.
export const inner = code => `base::local({${code}\n},envir=base::new.env(parent=base::baseenv()))`;
export const raw = code => bench.webR.evalRRaw(inner(code), 'string[]');
export function closeRuntime() {
  const engine = bench.webR;
  bench.webR = null;
  if (engine)
    try {
      Promise.resolve(engine.close()).catch(() => {});
    } catch {}
}
let runtimeAttempt = 0;
// The last plot of the console, kept with its display list so that the next statement can add to it. With no
// plot yet, the parameters set with par() are kept instead. A file opened with pdf() receives the plots of the
// following statements until dev.off().
const PLOTS = `base::options(lab.grafici=base::local({
  plot <- NULL; setting <- NULL; device <- NULL; other <- NULL; resumed <- FALSE; drawn <- FALSE
  list(
    inizia=function(resume) {
      device <<- grDevices::dev.cur(); resumed <<- FALSE; drawn <<- FALSE
      grDevices::dev.control(displaylist='enable')
      if (!resume) { plot <<- NULL; setting <<- NULL; other <<- NULL }
      else if (!is.null(plot)) resumed <<- !inherits(try(grDevices::replayPlot(plot),silent=TRUE),'try-error')
      else if (!is.null(setting)) try(graphics::par(setting),silent=TRUE)
      if (length(other) && other %in% grDevices::dev.list()) grDevices::dev.set(other)
      invisible(NULL)
    },
    conserva=function() {
      current <- grDevices::dev.cur()
      other <<- if (current != device && !identical(names(current),'canvas') && current != 2L) current
      if (device %in% grDevices::dev.list()) {
        grDevices::dev.set(device)
        now <- tryCatch(grDevices::recordPlot(),error=function(e) NULL)
        if (length(now) && length(now[[1]])) { plot <<- now; setting <<- NULL; drawn <<- TRUE }
        else { all <- graphics::par(no.readonly=TRUE); setting <<- all[c('mfrow','mar','oma','mgp','las','cex','pch','lwd','lty','col','bg','fg','family','xpd','pty')] }
        grDevices::dev.set(current)
      } else { plot <<- NULL; setting <<- NULL }
      invisible(NULL)
    },
    stato=function() as.character(c(resumed,drawn)),
    dimentica=function() { plot <<- NULL; setting <<- NULL; invisible(NULL) }
  )
},envir=base::new.env(parent=base::baseenv())))`;
// The functions of webR look for a missing package in its repository. When it is not there either, they
// return without a word and the program goes on: here the answer is the one of R.
const LIBRARY = `base::local({
  shims <- as.environment('webr_shims'); fetch <- shims$library
  for (kind in c('library','require')) base::local({
    kind <- kind; found <- function(name) length(find.package(name,quiet=TRUE)) > 0
    assign(kind,function(package,...,character.only=FALSE) {
      original <- get(kind,envir=baseenv())
      if (missing(package)) return(original(...))
      name <- if (character.only) package else as.character(substitute(package))
      if (!found(name)) try(do.call(fetch,list(as.name(name),...)),silent=TRUE)
      original(name,character.only=TRUE,...)
    },envir=shims)
  })
},envir=base::new.env(parent=base::baseenv()))`;
export async function boot() {
  if (bench.purging || starting || bench.ready || bench.busy) return;
  starting = true;
  ui();
  startWatch(it`Avvio R`);
  status(it`Caricamento del motore R incluso nel laboratorio…`);
  log(it`Avvio del motore R sul dispositivo.`, 'info');
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(it`Il motore non ha completato l’avvio entro due minuti.`)),
      120000,
    );
  });
  try {
    const entrypoint = new URL('webr.mjs', BASE);
    if (runtimeAttempt > 0) entrypoint.searchParams.set('tentativo', String(runtimeAttempt));
    runtimeAttempt++;
    const { WebR, ChannelType } = await Promise.race([import(entrypoint.href), deadline]);
    if (bench.purging) return;
    bench.webR = new WebR({ baseUrl: BASE, channelType: ChannelType.PostMessage });
    await Promise.race([bench.webR.init(), deadline]);
    if (bench.purging) return;
    // webR reselects the previous graphics device after each capture; with none open, R would start its
    // default device and leave Rplots.pdf among the project files. A device without a file avoids that.
    await bench.webR.evalRVoid(
      `dir.create(${rQuote(ROOT)}, recursive=TRUE, showWarnings=FALSE)
      setwd(${rQuote(ROOT)})
      webr::shim_install()
      options(webr.show_menu=FALSE, device=function(...) grDevices::pdf(NULL))`,
    );
    await bench.webR.evalRVoid(PLOTS);
    await bench.webR.evalRVoid(LIBRARY);
    // q() would stop the engine under the page, which could not start another in its place.
    await bench.webR.evalRVoid(`base::local({
      base <- baseenv(); close <- function(...) stop('${it`Per chiudere la sessione di R usa «Reset sessione».`}',call.=FALSE)
      for (name in c('q','quit')) {unlockBinding(name,base); assign(name,close,envir=base); lockBinding(name,base)}
    })`);
    const version = await bench.webR.evalRString('R.version.string');
    $('version').textContent = version + ' / WebR ' + VERSION;
    basePackages = new Set(await raw('as.character(utils::installed.packages()[,"Package"])'));
    for (const [path, bytes] of bench.localFiles) {
      await writeFile(path, new Uint8Array(bytes));
    }
    if (bench.purging) return;
    bench.ready = true;
    await refreshFiles();
    await refreshEnv();
    await refreshPackages();
    log(version + it` — pronto.`, 'info');
    status(it`Sessione R pronta. Scrivi ed esegui il tuo codice.`);
  } catch (error) {
    bench.ready = false;
    if (bench.purging) return;
    closeRuntime();
    log(it`Avvio R non riuscito: ` + errText(error), 'error');
    status(
      it`Motore R non disponibile. Verifica i file del laboratorio e riprova. Editor e file locali sono disponibili.`,
      true,
    );
    await refreshFiles();
  } finally {
    clearTimeout(timer);
    stopWatch();
    starting = false;
    ui();
  }
}
export async function startR() {
  if (bench.ready || notebookStructureLocked()) return;
  if (
    !$('origin-warning').hidden &&
    !confirm(
      it`Questa origine può essere condivisa con altri siti. Avvia R solo con codice e dati non sensibili e fidati. Continuare?`,
    )
  )
    return;
  await boot();
}

export function connect() {
  $('reset').onclick = () => {
    if (
      bench.purging ||
      !confirm(
        it`Ricaricare la sessione? Gli oggetti R e i file generati non esportati possono andare persi. Lo script verrà conservato se il salvataggio è attivo e disponibile.`,
      )
    )
      return;
    try {
      writeEmergency(snapshotState());
    } catch {}
    location.reload();
  };
  $('retry').onclick = startR;
}
