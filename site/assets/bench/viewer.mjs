// Variables of the workspace and pages of a table.
import { both, it } from '../common/i18n.mjs';
import { checkedSize } from '../common/paths.mjs';
import { rQuote } from '../common/webr.mjs';
import { exclusive } from './controls.mjs';
import { csvExport, dataExportExpression, dataPageExpression, parseDataPage } from './data-pages.mjs';
import { button, download, empty, resource } from './elements.mjs';
import { inner, raw } from './engine.mjs';
import { execute } from './execution.mjs';
import { showTab } from './layout.mjs';
import { notebookRunning } from './notebook-run.mjs';
import { $, bench } from './state.mjs';

export async function refreshEnv() {
  const el = $('env-list');
  el.replaceChildren();
  const rows = await raw(
    `local({
      about <- function(name) {
        x <- get(name, envir=.GlobalEnv)
        size <- if (is.null(dim(x))) paste0('length = ', length(x)) else paste(dim(x), collapse=' × ')
        table <- is.data.frame(x) || is.matrix(x) || is.atomic(x)
        c(name, paste(class(x), collapse='/'), size, if (table) 'TRUE' else 'FALSE')
      }
      n <- utils::head(base::ls(envir=.GlobalEnv, all.names=FALSE), 500L)
      if (length(n)) unlist(lapply(n, about), use.names=FALSE) else character()
    })`,
  );
  if (!Array.isArray(rows) || rows.length > 2000 || rows.length % 4)
    throw new Error(it`Elenco oggetti non valido.`);
  if (!rows.length) {
    empty(el, it`Nessun oggetto in .GlobalEnv. Esegui uno script.`);
    return;
  }
  for (let i = 0; i < rows.length; i += 4) {
    const n = rows[i];
    const actions =
      rows[i + 3] === 'TRUE'
        ? [
            button(it`Visualizza`, () =>
              exclusive(it`Anteprima oggetto…`, async () => {
                await viewObject(n);
              }),
            ),
          ]
        : [];
    resource(el, n, rows[i + 1] + ' · ' + rows[i + 2], actions);
  }
}

async function viewObject(n) {
  const previousName = bench.viewerName;
  const previousOptions = viewerOptions;
  bench.viewerName = n;
  viewerOptions = { page: 0, columnPage: 0, sort: 0, ascending: true, query: '' };
  try {
    await loadDataPage();
  } catch (e) {
    bench.viewerName = previousName;
    viewerOptions = previousOptions;
    throw e;
  }
  $('viewer-filter').value = '';
  $('data-viewer').hidden = false;
  showTab('env');
}
export async function loadDataPage() {
  const page = parseDataPage(await raw(dataPageExpression(bench.viewerName, viewerOptions)));
  bench.viewerData = page;
  viewerOptions.page = page.page;
  viewerOptions.columnPage = page.columnPage;
  bench.viewerRows = page.rows;
  bench.viewerHead = page.head;
  $('viewer-title').textContent = bench.viewerName;
  drawViewer();
}
let viewerOptions = { page: 0, columnPage: 0, sort: 0, ascending: true, query: '' };
function queryViewer(changes) {
  if (!bench.ready || bench.busy || notebookRunning) return;
  const previous = { ...viewerOptions };
  exclusive(it`Lettura dati…`, async () => {
    viewerOptions = { ...viewerOptions, ...changes };
    try {
      await loadDataPage();
    } catch (e) {
      viewerOptions = previous;
      throw e;
    }
  });
}
function drawViewer() {
  if (!bench.viewerData) return;
  const table = document.createElement('table');
  const header = table.createTHead().insertRow();
  bench.viewerHead.forEach((label, i) => {
    const th = document.createElement('th');
    const column = bench.viewerData.columnPage * 30 + i + 1;
    th.scope = 'col';
    if (column === viewerOptions.sort)
      th.setAttribute('aria-sort', viewerOptions.ascending ? 'ascending' : 'descending');
    const sort = button(label, () =>
      queryViewer({
        sort: column,
        ascending: column === viewerOptions.sort ? !viewerOptions.ascending : true,
        page: 0,
      }),
    );
    sort.dataset.focusKey = 'sort-' + column;
    th.append(sort);
    const info = document.createElement('small');
    info.textContent = bench.viewerData.types[i] + ' · NA ' + bench.viewerData.missing[i];
    th.append(info);
    header.append(th);
  });
  const body = table.createTBody();
  for (const row of bench.viewerRows) {
    const tr = body.insertRow();
    for (const cell of row) tr.insertCell().textContent = cell;
  }
  $('viewer-content').replaceChildren(table);
  const { total, columns, filtered, page, columnPage } = bench.viewerData;
  $('viewer-info').textContent =
    it`${filtered} / ${total} righe · pagina ${page + 1} / ${Math.max(1, Math.ceil(filtered / 100))} · colonne ${columns ? columnPage * 30 + 1 : 0}–${columnPage * 30 + bench.viewerHead.length} / ${columns}. Filtri e ordinamento sull’intero oggetto; celle visualizzate fino a 500 caratteri. NA calcolati prima del filtro.`;
  for (const [id, unavailable] of [
    ['viewer-prev', page === 0],
    ['viewer-next', (page + 1) * 100 >= filtered],
    ['viewer-columns-prev', columnPage === 0],
    ['viewer-columns-next', (columnPage + 1) * 30 >= columns],
  ]) {
    $(id).dataset.unavailable = String(unavailable);
    $(id).disabled = unavailable || bench.busy || !bench.ready;
  }
}

export function connect() {
  $('close-viewer').onclick = () => ($('data-viewer').hidden = true);
  $('refresh-env').onclick = () => exclusive(it`Aggiornamento oggetti…`, refreshEnv);
  $('viewer-apply').onclick = () => queryViewer({ query: $('viewer-filter').value, page: 0 });
  $('viewer-filter').onkeydown = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('viewer-apply').click();
    }
  };
  $('viewer-prev').onclick = () => queryViewer({ page: Math.max(0, viewerOptions.page - 1) });
  $('viewer-next').onclick = () => queryViewer({ page: viewerOptions.page + 1 });
  $('viewer-columns-prev').onclick = () =>
    queryViewer({ columnPage: Math.max(0, viewerOptions.columnPage - 1) });
  $('viewer-columns-next').onclick = () => queryViewer({ columnPage: viewerOptions.columnPage + 1 });
  $('viewer-csv').onclick = () =>
    download(csvExport([bench.viewerHead, ...bench.viewerRows]), it`pagina.csv`, 'text/csv;charset=utf-8');
  $('viewer-stats').onclick = () =>
    execute(`summary(base::get(${rQuote(bench.viewerName)},envir=.GlobalEnv))`);
  $('viewer-export').onclick = () =>
    exclusive(it`Esportazione dati filtrati…`, async () => {
      const file = await bench.webR.evalRString("base::tempfile(fileext='.csv')");
      try {
        await bench.webR.evalRVoid(inner(dataExportExpression(bench.viewerName, viewerOptions, file)));
        checkedSize(
          await bench.webR.evalRNumber('base::as.numeric(base::file.info(' + rQuote(file) + ')$size)'),
        );
        download(
          new Uint8Array(await bench.webR.FS.readFile(file)),
          both('dati.csv', 'data.csv'),
          'text/csv;charset=utf-8',
        );
      } finally {
        await bench.webR.evalRVoid('base::unlink(' + rQuote(file) + ')');
      }
    });
}
