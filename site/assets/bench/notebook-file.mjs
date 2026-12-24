// A notebook as a file: open, save, export.
import { it } from '../common/i18n.mjs';
import { userPath } from '../common/paths.mjs';
import { fileOperation } from './controls.mjs';
import { displayNotebook, hasNotebook, showDocument } from './documents.mjs';
import { download } from './elements.mjs';
import { fileEntries, putLocalFile, refreshFiles } from './files.mjs';
import { errText, log, status } from './messages.mjs';
import { notebookHTML } from './notebook-report.mjs';
import { headerCell, renderNotebook } from './notebook.mjs';
import { IDE_FILE, cleanIde, switchNotebook } from './record.mjs';
import { cellsFromRmd, chunkInfo, rmdFromCells, rmdName } from './rmd.mjs';
import { persistFiles } from './saving.mjs';
import { saveIde } from './scripts.mjs';
import { $, bench, enc } from './state.mjs';

// R Markdown and Quarto documents: the text is the source, outputs stay in the project.
function notebookName() {
  return (
    bench.ide.doc?.name ??
    (bench.ide.title
      .normalize('NFKD')
      .replace(/[^A-Za-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'notebook') + '.Rmd'
  );
}
// Cells as they are written to a file: a notebook that was never a document gets the default header,
// a document is written as it is.
function documentCells(file) {
  const cells = cleanIde({ cells: bench.ide.cells, doc: bench.ide.doc }).cells;
  return bench.ide.doc || cells.some(cell => cell.yaml) ? cells : [headerCell(file), ...cells];
}
// Opening never runs code: cells are filled and left unexecuted.
export function openNotebook(text, path) {
  const file = rmdName(path);
  if (!userPath(file)) throw Error(it`Percorso del notebook non valido.`);
  const { cells, eol } = cellsFromRmd(text);
  if (
    hasNotebook(file) &&
    !confirm(
      it`Rileggere ` + file + it` dal file? Le modifiche e i risultati della scheda saranno sostituiti.`,
    )
  ) {
    if (bench.ide.doc?.name !== file) bench.ide = switchNotebook(bench.ide, file);
  } else {
    bench.ide = switchNotebook(bench.ide, file, { cells, eol });
  }
  displayNotebook();
  log(
    it`Notebook aperto: ` +
      file +
      ' · ' +
      cells.filter(cell => cell.type === 'r').length +
      it` chunk R. Nessun codice è stato eseguito.`,
    'info',
  );
}

export function connect() {
  $('save-notebook').onclick = () =>
    fileOperation(it`Salvataggio notebook…`, async () => {
      if (
        (await fileEntries()).some(([path]) => path === IDE_FILE) &&
        !confirm(it`Sovrascrivere ` + IDE_FILE + it` con il notebook?`)
      )
        return;
      await putLocalFile(IDE_FILE, enc.encode(JSON.stringify(cleanIde(bench.ide))));
      await persistFiles();
      await refreshFiles();
    });
  $('notebook-html').onclick = () =>
    download(notebookHTML(bench.ide.title, bench.ide.cells), 'notebook.html', 'text/html;charset=utf-8');
  // A chunk with eval=FALSE is commented out, as knitr::purl() does: the script runs what «Esegui tutte» runs.
  $('notebook-r').onclick = () =>
    download(
      bench.ide.cells
        .filter(c => c.type === 'r')
        .map(c => (chunkInfo(c).eval ? c.source : c.source.replace(/^/gm, '## ')))
        .join('\n\n'),
      'notebook.R',
      'text/plain;charset=utf-8',
    );
  $('print-notebook').onclick = () => {
    showDocument();
    window.print();
  };
  $('open-rmd').onclick = () => $('rmd-picker').click();
  $('save-rmd').onclick = () =>
    fileOperation(it`Salvataggio notebook…`, async () => {
      const answer = prompt(it`Nome del notebook nel progetto (.Rmd o .qmd)`, notebookName());
      if (answer === null) return;
      const file = rmdName(answer);
      if (!userPath(file)) throw Error(it`Percorso del notebook non valido.`);
      if (bench.ide.doc?.name !== file && hasNotebook(file))
        throw Error(it`Questo notebook è aperto in un’altra scheda. Scegli un nome diverso.`);
      if ((await fileEntries()).some(([path]) => path === file) && !confirm(it`Sovrascrivere ` + file + '?'))
        return;
      // The header written to the file also appears in the notebook, so both stay the same document.
      const cells = documentCells(file);
      const eol = bench.ide.doc?.eol ?? '\n';
      if (cells.length !== bench.ide.cells.length) {
        bench.ide = cleanIde({ ...bench.ide, cells });
        renderNotebook();
      }
      await putLocalFile(file, enc.encode(rmdFromCells(cells, { eol })));
      bench.ide.doc = { name: file, eol };
      await persistFiles();
      await refreshFiles();
      renderNotebook();
      saveIde();
      log(
        it`Notebook salvato nel progetto: ` + file + it`. Gli output restano nel progetto, fuori dal file.`,
        'info',
      );
    });
  $('download-rmd').onclick = () => {
    try {
      const file = notebookName();
      download(
        rmdFromCells(documentCells(file), { eol: bench.ide.doc?.eol }),
        file.split('/').at(-1),
        'text/markdown;charset=utf-8',
      );
    } catch (e) {
      status(errText(e), true);
    }
  };
}
