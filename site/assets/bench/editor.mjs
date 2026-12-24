// The editor of the scripts: text, line numbers, keys, symbols.
import { both, it } from '../common/i18n.mjs';
import { MAX_SCRIPT } from '../common/limits.mjs';
import { scriptName } from '../common/paths.mjs';
import { indentLines, tokenize } from '../common/r-code.mjs';
import { checkScript } from './checks.mjs';
import { notebookActive, selectSource } from './documents.mjs';
import { button } from './elements.mjs';
import { EXAMPLES } from './examples.mjs';
import { status } from './messages.mjs';
import { runSelected } from './run.mjs';
import { scheduleSave, snapshotState, writeEmergency } from './saving.mjs';
import { openTab } from './scripts.mjs';
import { placeStepLine } from './slow-motion.mjs';
import { $, bench, editor, nameField } from './state.mjs';

export function syncScroll() {
  placeStepLine();
  $('highlight').scrollTop = editor.scrollTop;
  $('highlight').scrollLeft = editor.scrollLeft;
  $('line-numbers').scrollTop = editor.scrollTop;
}
export function cursor() {
  const s = editor.value.slice(0, editor.selectionStart);
  const lines = s.split('\n');
  $('cursor').textContent = it`Riga ${lines.length}, colonna ${lines.at(-1).length + 1}`;
}
export function renderEditor() {
  placeStepLine();
  const pre = $('highlight');
  const parts = document.createDocumentFragment();
  const code = editor.value;
  for (const [cls, t] of code.length > 50000 ? [['', code]] : tokenize(code)) {
    if (cls) {
      const span = document.createElement('span');
      span.className = 'r-' + cls;
      span.textContent = t;
      parts.append(span);
    } else {
      parts.append(document.createTextNode(t));
    }
  }
  parts.append(document.createTextNode('\n'));
  pre.replaceChildren(parts);
  $('line-numbers').textContent =
    editor.value
      .split('\n')
      .map((_, i) => String(i + 1).padStart(2, '0'))
      .join('\n') + '\n';
  syncScroll();
  cursor();
}
export function setEditor(code, filename) {
  if (bench.purging) return;
  if (notebookActive) selectSource(false);
  editor.value = checkScript(code);
  nameField.value = scriptName(filename);
  editor.setSelectionRange(0, 0);
  renderEditor();
  scheduleSave();
}
export function replaceEditor(code, filename) {
  openTab(code, filename);
}
export function insert(s) {
  if (bench.purging) return;
  if (notebookActive) selectSource(false);
  const a = editor.selectionStart;
  const b = editor.selectionEnd;
  if (editor.value.length - (b - a) + s.length > MAX_SCRIPT) {
    status(it`Limite dello script: 200.000 caratteri.`, true);
    return;
  }
  typeText(s);
}
// Text typed through the browser stays in its undo history; setRangeText() would clear it.
export function typeText(s) {
  editor.focus();
  if (document.execCommand(s ? 'insertText' : 'delete', false, s)) return;
  editor.setRangeText(s, editor.selectionStart, editor.selectionEnd, 'end');
  renderEditor();
  scheduleSave();
}
function shiftLines(outdent) {
  if (bench.purging) return;
  const change = indentLines(editor.value, editor.selectionStart, editor.selectionEnd, outdent);
  if (!change) return;
  if (editor.value.length - (change.to - change.from) + change.text.length > MAX_SCRIPT) {
    status(it`Limite dello script: 200.000 caratteri.`, true);
    return;
  }
  editor.setSelectionRange(change.from, change.to);
  typeText(change.text);
  editor.setSelectionRange(change.start, change.end);
  cursor();
}
// Tab indents; after Esc, the next Tab or Shift+Tab moves to another control as everywhere else.
let leaveEditor = false;

export function connect() {
  editor.addEventListener('input', () => {
    if (editor.value.length > MAX_SCRIPT) editor.value = editor.value.slice(0, MAX_SCRIPT);
    renderEditor();
    scheduleSave();
    try {
      writeEmergency(snapshotState());
    } catch {}
  });
  editor.addEventListener('scroll', syncScroll);
  for (const ev of ['click', 'keyup', 'select', 'focus']) editor.addEventListener(ev, cursor);
  nameField.addEventListener('input', scheduleSave);
  for (const s of [
    '<-',
    '|>',
    '%>%',
    '$',
    '~',
    '#',
    '(',
    ')',
    '[',
    ']',
    '{',
    '}',
    '==',
    '!=',
    '&',
    '|',
    '^',
    '_',
    '"',
    "'",
    '\\',
    ',',
    ';',
    '  ',
  ]) {
    const b = button(s === '  ' ? 'Tab' : s, () => insert(s), false);
    b.setAttribute('aria-label', s === '  ' ? it`Tab: inserisci due spazi` : it`Inserisci ` + s);
    b.addEventListener('pointerdown', e => e.preventDefault());
    $('symbols').append(b);
  }
  for (const [title, code] of Object.entries(EXAMPLES))
    $('examples').append(button(title, () => replaceEditor(code, both('esempio.R', 'example.R')), false));
  editor.addEventListener('keydown', e => {
    if (e.key === 'Shift') return;
    const leaving = leaveEditor;
    leaveEditor = e.key === 'Escape';
    if (e.key === 'Tab' && !leaving && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      if (e.shiftKey) shiftLines(true);
      else if (editor.value.slice(editor.selectionStart, editor.selectionEnd).includes('\n'))
        shiftLines(false);
      else insert('  ');
    }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (!e.repeat) runSelected();
    }
  });
  editor.addEventListener('blur', () => {
    leaveEditor = false;
  });
}
