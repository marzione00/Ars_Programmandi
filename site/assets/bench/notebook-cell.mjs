// One cell of a notebook on the page: its commands, the editor, the preview of the text, the results of R.
import { el, markup } from '../common/dom.mjs';
import { it } from '../common/i18n.mjs';
import { notebookStructureLocked } from './controls.mjs';
import { button } from './elements.mjs';
import { execute } from './execution.mjs';
import { showTab, toggleFocus } from './layout.mjs';
import { errText, status } from './messages.mjs';
import { runCell, runNotebook, withNotebookR } from './notebook-run.mjs';
import { addCell, renderDocumentTitle, renderNotebook } from './notebook.mjs';
import { MAX_RMD_CELL, cellHead, chunkHead, chunkInfo, headInner } from './rmd.mjs';
import { runStatement } from './run.mjs';
import { saveIde } from './scripts.mjs';
import { $, bench } from './state.mjs';

const STALE = it`Risultati da aggiornare: codice o celle precedenti modificati.`;
// Figures left out of a cell because the document would become too large.
export const omittedFigures = new WeakMap();
export function fillResults(article, cell, i) {
  const omitted = cell.stale ? 0 : (omittedFigures.get(cell) ?? 0);
  article.querySelector('.cell-stale').textContent = [
    cell.stale ? STALE : '',
    omitted
      ? it`${omitted === 1 ? it`Una figura non è stata conservata` : omitted + it` figure non sono state conservate`} nel notebook per la dimensione. ${omitted === 1 ? it`Si trova` : it`Le ultime si trovano`} nella scheda Grafici.`
      : '',
  ]
    .filter(Boolean)
    .join(' ');
  article.querySelector('.cell-output').textContent =
    cell.output || (cell.ran ? it`Eseguita senza output testuale.` : it`Non eseguita`);
  const host = article.querySelector('.cell-figures');
  const images = cell.images ?? [];
  if (
    host.children.length === images.length &&
    images.every((src, j) => host.children[j].firstChild.src === src)
  )
    return;
  host.replaceChildren(
    ...images.map((src, j) => {
      const figure = document.createElement('figure');
      const image = document.createElement('img');
      const caption = document.createElement('figcaption');
      image.src = src;
      image.alt = it`Figura ` + (i + 1) + '.' + (j + 1);
      caption.textContent = image.alt;
      figure.append(image, caption);
      return figure;
    }),
  );
}

/** The article of a cell. i: its place in the notebook. */
export function cellArticle(cell, i) {
  const article = el('article', { class: 'notebook-cell', data: { type: cell.type } });
  if (cell.yaml) article.dataset.yaml = 'true';
  const source = sourceArea(cell, i, article);
  article.append(cellHeader(cell, i, source));
  if (cell.type === 'r') article.append(chunkOptions(cell, i));
  article.append(source);
  if (cell.type === 'r') article.append(...codeParts(cell, source));
  else if (!cell.yaml) article.append(textPreview(cell, source));
  if (cell.type === 'r') fillResults(article, cell, i);
  return article;
}

// ---- Commands of the cell
function editButton(label, action, accessibleName) {
  const control = button(label, action, false);
  control.dataset.notebookEdit = '';
  control.disabled = notebookStructureLocked();
  control.setAttribute('aria-label', accessibleName);
  return control;
}
function cellTitle(cell, i) {
  const number = String(i + 1).padStart(2, '0') + ' / ';
  if (cell.yaml) return number + it`Intestazione YAML`;
  if (cell.type !== 'r') return number + it`Testo / Markdown e LaTeX`;
  const { label } = chunkInfo(cell);
  return number + it`Codice R` + (label ? ' · ' + label : '');
}
function cellHeader(cell, i, source) {
  const header = el('div', { class: 'cell-head' }, el('strong', {}, cellTitle(cell, i)));
  if (cell.type === 'r') header.append(...runButtons(i));
  // The YAML header stays first: it is not moved and nothing moves above it.
  if (!cell.yaml)
    header.append(
      editButton('↑', () => moveCell(i, i - 1), it`Sposta cella in alto`),
      editButton('↓', () => moveCell(i, i + 1), it`Sposta cella in basso`),
    );
  header.append(editButton(it`Elimina`, () => removeCell(i), it`Elimina cella`));
  if (bench.ide.doc && cell.type === 'text') header.append(proseButton(cell, i, source));
  return header;
}
function runButtons(i) {
  const run = button(it`▶ Esegui`, () => withNotebookR(() => runCell(i)));
  run.dataset.runCell = '';
  run.title = it`Esegui il blocco R (Ctrl/⌘ + Maiusc + Invio)`;
  const above = button(it`⤒ Precedenti`, () => withNotebookR(() => runNotebook(i)));
  above.setAttribute('aria-label', it`Esegui i chunk precedenti`);
  return [run, above];
}
// In a document the text of a cell is read as a preview: this button shows its source.
function proseButton(cell, i, source) {
  source.hidden = true;
  const label = cell.yaml ? it`Modifica YAML` : it`Modifica testo`;
  const edit = editButton(
    label,
    () => {
      source.hidden = !source.hidden;
      edit.setAttribute('aria-expanded', String(!source.hidden));
      edit.textContent = source.hidden ? label : it`Chiudi modifica`;
      if (!source.hidden) source.focus();
    },
    label + ' · ' + (i + 1),
  );
  edit.setAttribute('aria-expanded', 'false');
  return edit;
}
const makeStale = cells => {
  for (const cell of cells) if (cell.type === 'r') cell.stale = true;
};
function moveCell(from, to) {
  const { cells } = bench.ide;
  if (notebookStructureLocked() || to < 0 || to >= cells.length || cells[to].yaml) return;
  [cells[from], cells[to]] = [cells[to], cells[from]];
  makeStale(cells);
  renderNotebook();
  saveIde();
}
function removeCell(i) {
  if (notebookStructureLocked() || !confirm(it`Eliminare la cella?`)) return;
  bench.ide.cells.splice(i, 1);
  makeStale(bench.ide.cells.slice(i));
  renderNotebook();
  saveIde();
}

// ---- Editor of the cell
// Header of a chunk as in R Markdown: engine, label and options between the braces.
function chunkOptions(cell, i) {
  const options = el('input', {
    type: 'text',
    value: headInner(cellHead(cell)),
    maxLength: 500,
    spellcheck: false,
    autocomplete: 'off',
    'aria-label': it`Opzioni del chunk ${i + 1}`,
    data: { notebookEdit: '' },
    disabled: notebookStructureLocked(),
  });
  options.onchange = () => {
    try {
      const head = chunkHead(options.value, cellHead(cell));
      if (head === cellHead(cell)) return;
      cell.head = head;
      renderNotebook();
      saveIde();
    } catch (error) {
      options.value = headInner(cellHead(cell));
      status(errText(error), true);
    }
  };
  return el('label', { class: 'chunk-options' }, el('span', {}, '```{'), options, el('span', {}, '}'));
}
function sourceArea(cell, i, article) {
  const code = cell.type === 'r';
  const area = el('textarea', {
    value: cell.source,
    rows: Math.max(code ? 5 : 4, Math.min(18, cell.source.split('\n').length + 1)),
    maxLength: MAX_RMD_CELL,
    spellcheck: !code && !cell.yaml,
    'aria-label': it`Cella ${i + 1}`,
  });
  if (cell.yaml) {
    area.className = 'yaml-source';
    area.addEventListener('input', renderDocumentTitle);
  }
  // Only code changes make results stale; prose can be edited freely.
  area.oninput = () => {
    cell.source = area.value;
    if (code) {
      makeStale(bench.ide.cells.slice(i));
      showStale(article);
    }
    saveIde();
  };
  area.addEventListener('keydown', event => cellKey(event, cell, i, area));
  return area;
}
function showStale(article) {
  const own = article.querySelector('.cell-stale');
  if (own) own.textContent = STALE;
  [...$('notebook-cells').children].forEach((row, j) => {
    const note = row.querySelector('.cell-stale');
    if (note && bench.ide.cells[j]?.stale) note.textContent = STALE;
  });
}
// The keys of RStudio: Ctrl/⌘+Shift+Enter runs the chunk, Ctrl/⌘+Enter a statement, Ctrl/⌘+Alt+I inserts a chunk below.
function cellKey(event, cell, i, area) {
  if (event.isComposing || !(event.ctrlKey || event.metaKey)) return;
  if (cell.type === 'r' && event.key === 'Enter') {
    event.preventDefault();
    withNotebookR(() => (event.shiftKey ? runCell(i) : runStatementOf(cell, area)));
  } else if (event.code === 'KeyI' && event.altKey) {
    event.preventDefault();
    addCell('r', i + 1);
  }
}
// A single statement of a chunk goes to the console, as in RStudio: its result does not belong to the cell.
const runStatementOf = (cell, area) =>
  runStatement(area, part => {
    if (document.body.dataset.focus === 'editor') toggleFocus('editor');
    showTab('console');
    if (matchMedia('(max-width:799px)').matches) $('quick-results').click();
    return execute(part, {
      document: bench.ide.doc,
      stay: true,
      onResult: () => {
        cell.stale = true;
        saveIde();
      },
    });
  });

// ---- Under the editor
function textPreview(cell, source) {
  const preview = el('div', { class: 'notebook-preview' }, markup(cell.source));
  source.addEventListener('input', () => preview.replaceChildren(markup(source.value)));
  return preview;
}
// printed: the code on paper, where a text area would show only a part of it.
function codeParts(cell, source) {
  const printed = el('pre', { class: 'print-code' }, cell.source);
  source.addEventListener('input', () => (printed.textContent = source.value));
  return [
    printed,
    el('p', { class: 'cell-stale' }),
    el('pre', { class: 'cell-output' }),
    ...(chunkInfo(cell).eval
      ? []
      : [
          el(
            'p',
            { class: 'cell-note' },
            it`eval = FALSE: il chunk si esegue solo con il proprio pulsante; «Esegui tutte» e «Precedenti» lo saltano.`,
          ),
        ]),
    el('div', { class: 'cell-figures' }),
  ];
}
