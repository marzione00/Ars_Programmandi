// The plots: those kept, the one that grows, export.
import { both, it } from '../common/i18n.mjs';
import { MAX_PLOTS } from '../common/limits.mjs';
import { rQuote } from '../common/webr.mjs';
import { plotAllowed } from './checks.mjs';
import { fileOperation } from './controls.mjs';
import { download, empty } from './elements.mjs';
import { raw } from './engine.mjs';
import { putLocalFile, refreshFiles } from './files.mjs';
import { log } from './messages.mjs';
import { persistFiles } from './saving.mjs';
import { $, bench, profile } from './state.mjs';

export function renderPlot() {
  const el = $('plot-container');
  if (bench.plotIndex < 0 || !bench.plots.length) {
    empty(el, it`Nessun grafico. Prova hist(rnorm(100)).`);
  } else {
    el.replaceChildren(bench.plots[bench.plotIndex]);
  }
  $('plot-count').textContent = `${bench.plotIndex + 1} / ${bench.plots.length}`;
  $('prev-plot').disabled = bench.plotIndex <= 0;
  $('next-plot').disabled = bench.plotIndex >= bench.plots.length - 1;
  $('save-plot').disabled = bench.plotIndex < 0;
  $('expand-plot').disabled = bench.plotIndex < 0;
}
// After «Svuota» the next statement starts from an empty page.
function plotsCleared() {
  if (bench.ready && !bench.busy)
    bench.webR.evalRVoid('base::getOption("lab.grafici")$dimentica()').catch(() => {});
}
export const parses = async code =>
  (
    await raw(`as.character(!inherits(tryCatch(parse(text=${rQuote(code)}),error=function(e) e),'error'))`)
  )[0] === 'TRUE';
function drawn(img) {
  const c = document.createElement('canvas');
  const scale = Math.min(1, profile().width / Math.max(img.width, img.height));
  c.width = Math.max(1, Math.round(img.width * scale));
  c.height = Math.max(1, Math.round(img.height * scale));
  c.setAttribute('aria-label', it`Grafico prodotto da R`);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}
// The first image is the last plot drawn again, with what the statement added: it takes its place.
export function continuePlot([first, ...others]) {
  if (!bench.openPlot || !plotAllowed(first.width, first.height)) {
    first.close?.();
    return others;
  }
  const next = drawn(first);
  const pixels = canvas =>
    new Uint32Array(canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.buffer);
  first.close?.();
  const a = pixels(next);
  const b =
    next.width === bench.openPlot.width && next.height === bench.openPlot.height
      ? pixels(bench.openPlot)
      : null;
  if (b && a.every((value, i) => value === b[i])) return others;
  const at = bench.plots.indexOf(bench.openPlot);
  bench.plotPixels += next.width * next.height - bench.openPlot.width * bench.openPlot.height;
  bench.openPlot.width = bench.openPlot.height = 0;
  bench.plots[at] = bench.openPlot = next;
  bench.plotIndex = at;
  renderPlot();
  log(it`Grafico aggiornato: si trova nella scheda Grafici.`, 'info');
  return others;
}
// A figure of a notebook is stored with the document: a smaller copy, enough for the width of the page.
function figureData(c) {
  const small = document.createElement('canvas');
  const scale = Math.min(1, 760 / c.width);
  small.width = Math.round(c.width * scale);
  small.height = Math.round(c.height * scale);
  const pen = small.getContext('2d');
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(c, 0, 0, small.width, small.height);
  return small.toDataURL('image/png');
}
/** Leaves out the oldest plots beyond the limits of the profile, and shows the last one. */
export function trimPlots() {
  while (bench.plots.length > profile().plots || bench.plotPixels > profile().pixels) {
    const old = bench.plots.shift();
    bench.plotPixels -= old.width * old.height;
    old.width = old.height = 0;
  }
  bench.plotIndex = bench.plots.length - 1;
}
/** Empties the gallery; a canvas without pixels gives its memory back at once. */
export function discardPlots() {
  for (const canvas of bench.plots) canvas.width = canvas.height = 0;
  bench.plots = [];
  bench.plotPixels = 0;
  bench.plotIndex = -1;
  bench.openPlot = null;
}
export function addPlots(images, keepFigures = false) {
  const figures = [];
  if (bench.purging) {
    for (const img of images ?? []) img.close?.();
    return;
  }
  let count = 0;
  for (const img of images ?? []) {
    try {
      if (count >= MAX_PLOTS || !plotAllowed(img.width, img.height)) continue;
      const c = drawn(img);
      if (keepFigures) figures.push(figureData(c));
      bench.plots.push(c);
      bench.plotPixels += c.width * c.height;
      count++;
      trimPlots();
    } finally {
      img.close?.();
    }
  }
  if (count) {
    renderPlot();
    const kept = Math.min(count, bench.plots.length);
    log(
      count === 1
        ? it`Un grafico: si trova nella scheda Grafici.`
        : kept === count
          ? it`${count} grafici: si trovano nella scheda Grafici.`
          : it`${count} grafici: la scheda Grafici conserva gli ultimi ${kept}. Il profilo Avanzato, nelle preferenze, ne conserva di più.`,
      'info',
    );
  }
  if ((images?.length ?? 0) > count) log(it`Alcuni grafici superano i limiti di visualizzazione.`, 'warning');
  return figures;
}

export function connect() {
  $('prev-plot').onclick = () => {
    bench.plotIndex = Math.max(0, bench.plotIndex - 1);
    renderPlot();
  };
  $('next-plot').onclick = () => {
    bench.plotIndex = Math.min(bench.plots.length - 1, bench.plotIndex + 1);
    renderPlot();
  };
  $('clear-plots').onclick = () => {
    discardPlots();
    plotsCleared();
    renderPlot();
  };
  $('save-plot').onclick = () =>
    bench.plots[bench.plotIndex]?.toBlob(blob => {
      if (blob) download(blob, `${both('grafico', 'plot')}-${bench.plotIndex + 1}.png`);
    }, 'image/png');
  $('plot-to-file').onclick = () =>
    fileOperation(it`Salvataggio grafico PNG…`, async () => {
      const canvas = bench.plots[bench.plotIndex];
      if (!canvas) throw Error(it`Nessun grafico selezionato.`);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw Error(it`Esportazione grafico non riuscita.`);
      const path = `${both('grafico', 'plot')}-${Date.now()}.png`;
      await putLocalFile(path, new Uint8Array(await blob.arrayBuffer()));
      await persistFiles();
      await refreshFiles();
    });
  $('expand-plot').onclick = () => {
    const canvas = bench.plots[bench.plotIndex];
    if (!canvas) return;
    const img = document.createElement('img');
    img.src = canvas.toDataURL('image/png');
    img.alt = it`Grafico R ` + (bench.plotIndex + 1);
    $('plot-large').replaceChildren(img);
    $('plot-size').textContent =
      it`${canvas.width} × ${canvas.height} pixel · dimensioni originali disponibili nel PNG`;
    $('plot-dialog').showModal();
  };
  $('plot-dialog-close').onclick = () => $('plot-dialog').close();
  $('plot-dialog').addEventListener('close', () => {
    $('plot-large').replaceChildren();
  });
}
