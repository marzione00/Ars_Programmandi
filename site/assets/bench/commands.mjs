// The palette of the commands, with the keyboard shortcuts.
import { it } from '../common/i18n.mjs';
import { searchScripts } from './completion.mjs';
import { notebookActive } from './documents.mjs';
import { scrollEditorLine } from './editor-tools.mjs';
import { cursor } from './editor.mjs';
import { button, empty, resource } from './elements.mjs';
import { errText } from './messages.mjs';
import { activateScript, rememberTab } from './scripts.mjs';
import { $, bench, editor } from './state.mjs';

// Workspace navigation and presentation; all user text stays in textContent.
let commandMode = 'commands';
let commandReturn = null;
const commands = [
  [it`Avvia R`, 'retry'],
  [it`Esegui script`, 'run-all'],
  [it`Esegui istruzione o selezione`, 'run-selection'],
  [it`Segui lo script al rallentatore`, 'run-slow'],
  [it`Nuovo script`, 'new-script'],
  [it`Apri script`, 'open-script'],
  [it`Apri notebook R Markdown (.Rmd o .qmd)`, 'open-rmd'],
  [it`Scarica script`, 'save-script'],
  [it`Carica file e dati`, 'import-files'],
  [it`Backup progetto ZIP`, 'project-backup'],
  [it`Verifica sintassi`, 'syntax-check'],
  [it`Completa codice`, 'complete-code'],
  [it`Vai a riga`, 'go-line'],
  [it`Cerca negli script`, 'search-scripts'],
  [it`Crea checkpoint`, 'checkpoint'],
  [it`Editor a schermo intero`, 'focus-editor'],
  [it`Risultati a schermo intero`, 'focus-results'],
  [it`Dati e oggetti`, 'tab-env'],
  [it`Grafici`, 'tab-plots'],
  [it`Esecuzione passo passo`, 'tab-trace'],
  ['File', 'tab-files'],
  ['Notebook', 'tab-notebook'],
  [it`Pacchetti`, 'tab-packages'],
  [it`Riproducibilità`, 'tab-repro'],
  [it`Documentazione R`, 'tab-help'],
];
function openCommands(mode = 'commands') {
  if (bench.purging) return;
  commandMode = mode;
  commandReturn = document.activeElement;
  $('command-title').textContent = mode === 'scripts' ? it`Cerca negli script aperti` : it`Comandi`;
  $('command-query').placeholder = mode === 'scripts' ? it`Testo da cercare…` : it`Cerca un comando…`;
  $('command-query').value = '';
  $('command-dialog').showModal();
  renderCommands();
  $('command-query').focus();
}
function closeCommands() {
  $('command-dialog').close();
  commandReturn?.focus?.();
}
function renderCommands() {
  const host = $('command-results');
  const q = $('command-query').value;
  host.replaceChildren();
  if (commandMode === 'scripts') {
    try {
      rememberTab();
    } catch (e) {
      empty(host, errText(e));
      return;
    }
    const results = searchScripts(bench.ide.tabs, q);
    for (const result of results) {
      resource(host, `${result.name}:${result.line}`, result.text, [
        button(
          it`Apri`,
          () => {
            closeCommands();
            activateScript(result.name);
            $('quick-editor').click();
            editor.setSelectionRange(result.start, result.end);
            scrollEditorLine(result.line);
            cursor();
          },
          false,
        ),
      ]);
    }
    if (!results.length)
      empty(
        host,
        q
          ? it`Nessuna corrispondenza negli script aperti.`
          : it`Cerca nelle bozze di tutti gli script aperti.`,
      );
  } else {
    for (const [label, id] of commands.filter(([label]) =>
      label.toLocaleLowerCase().includes(q.toLocaleLowerCase()),
    )) {
      if (
        notebookActive &&
        [
          'run-selection',
          'run-slow',
          'syntax-check',
          'complete-code',
          'go-line',
          'checkpoint',
          'save-script',
        ].includes(id)
      )
        continue;
      if ($(id).hidden) continue;
      const target = $(id);
      const control = button(
        notebookActive && id === 'run-all' ? it`Esegui notebook` : label,
        () => {
          closeCommands();
          target.click();
        },
        false,
      );
      control.disabled = target.disabled;
      host.append(control);
    }
    if (!host.children.length) empty(host, it`Nessun comando corrispondente.`);
  }
}

export function connect() {
  document.addEventListener('click', e => {
    for (const menu of document.querySelectorAll('details.tool-menu[open]')) {
      if (!menu.contains(e.target) || e.target.closest('button')) menu.open = false;
    }
  });
  $('command-open').onclick = () => openCommands();
  $('search-scripts').onclick = () => openCommands('scripts');
  $('command-close').onclick = closeCommands;
  $('command-query').oninput = renderCommands;
  $('command-query').onkeydown = e => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      $('command-results').querySelector('button:not(:disabled)')?.focus();
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      $('command-results').querySelector('button:not(:disabled)')?.click();
    }
  };
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (!$('command-dialog').open) openCommands();
    }
  });
}
