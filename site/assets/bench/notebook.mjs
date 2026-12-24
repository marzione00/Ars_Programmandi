// The notebook on the page: its title, its cells, the ones that are added.
import { it } from '../common/i18n.mjs';
import { notebookStructureLocked, ui } from './controls.mjs';
import { editProse, extraTools, syncDocumentView } from './documents.mjs';
import { errText, status } from './messages.mjs';
import { cellArticle, fillResults } from './notebook-cell.mjs';
import { checkNotebookData } from './notebook-data.mjs';
import { cleanIde } from './record.mjs';
import { defaultYaml, yamlTitle } from './rmd.mjs';
import { saveIde } from './scripts.mjs';
import { $, bench } from './state.mjs';

export function renderDocumentTitle() {
  syncDocumentView();
  $('rmd-title').hidden = !bench.ide.doc;
  $('rmd-title').textContent = bench.ide.doc
    ? yamlTitle(bench.ide.cells) || bench.ide.doc.name.split('/').at(-1)
    : '';
  $('rmd-files').value = bench.ide.doc?.name || '';
  $('notebook-intro').hidden = !!bench.ide.doc || !!bench.ide.cells.length;
  $('notebook-edit').hidden = !bench.ide.doc;
  $('panel-notebook').dataset.bound = String(!!bench.ide.doc);
  $('download-rmd').textContent = bench.ide.doc?.name.toLowerCase().endsWith('.qmd')
    ? it`Scarica .qmd`
    : it`Scarica .Rmd`;
  if (!bench.ide.doc) extraTools(true);
}
// After a run only the results change. Rebuilding the cells would interrupt whoever is typing in one of them.
export function renderResults() {
  const articles = $('notebook-cells').children;
  if (articles.length !== bench.ide.cells.length) return renderNotebook();
  bench.ide.cells.forEach((cell, i) => {
    if (cell.type === 'r') fillResults(articles[i], cell, i);
  });
  checkNotebookData();
  ui();
}
export function renderNotebook() {
  renderDocumentTitle();
  $('notebook-doc').textContent = bench.ide.doc
    ? it`Documento: ` + bench.ide.doc.name
    : it`Notebook del progetto: non ancora salvato come .Rmd o .qmd.`;
  $('notebook-cells').replaceChildren(...bench.ide.cells.map(cellArticle));
  checkNotebookData();
  ui();
}
// Header of a notebook that becomes a document; `file` decides between R Markdown and Quarto.
export function headerCell(file) {
  return { type: 'text', yaml: true, source: defaultYaml(bench.ide.title, /\.qmd$/i.test(file ?? '')) };
}
export function addCell(type, at = bench.ide.cells.length) {
  if (notebookStructureLocked()) return;
  if (bench.ide.doc && type !== 'r') editProse(true);
  try {
    const cell =
      type === 'yaml'
        ? headerCell(bench.ide.doc?.name)
        : { type, source: type === 'r' ? it`# Scrivi codice R\n` : '# Titolo\n', output: '' };
    const cells = bench.ide.cells.slice();
    cells.splice(type === 'yaml' ? 0 : Math.max(at, bench.ide.cells[0]?.yaml ? 1 : 0), 0, cell);
    bench.ide = cleanIde({ ...bench.ide, cells });
    renderNotebook();
    saveIde();
  } catch (e) {
    status(errText(e), true);
  }
}

export function connect() {
  $('add-text-cell').onclick = () => addCell('text');
  $('add-r-cell').onclick = () => addCell('r');
  $('add-yaml-cell').onclick = () => {
    if (bench.ide.cells.some(cell => cell.yaml)) {
      status(it`Il notebook ha già un’intestazione YAML.`);
      return;
    }
    addCell('yaml');
  };
}
