// Beside the editor: search and replace, completion, check of the syntax, go to a line.
import { it } from '../common/i18n.mjs';
import { closeBrace, tokenize } from '../common/r-code.mjs';
import { rQuote } from '../common/webr.mjs';
import { checkScript } from './checks.mjs';
import { COMPLETIONS, completionContext, completionExpression, completionText } from './completion.mjs';
import { exclusive } from './controls.mjs';
import { cursor, insert, syncScroll, typeText } from './editor.mjs';
import { button } from './elements.mjs';
import { raw } from './engine.mjs';
import { showTab } from './layout.mjs';
import { errText, log, status } from './messages.mjs';
import { notebookRunning } from './notebook-run.mjs';
import { $, bench, editor } from './state.mjs';

async function complete() {
  const source = editor.value;
  const position = editor.selectionStart;
  const context = completionContext(source, position);
  let candidates = [
    ...COMPLETIONS,
    ...Array.from($('env-list').querySelectorAll('strong'), e => e.textContent),
  ];
  if (bench.ready && !bench.busy && !notebookRunning) {
    await exclusive(it`Completamento R…`, async () => {
      try {
        const values = await raw(completionExpression(context));
        if (Array.isArray(values))
          candidates =
            context.kind === 'word'
              ? [...candidates, ...values]
              : context.kind === 'argument'
                ? [...values, ...candidates]
                : values;
      } catch {
        if (context.kind === 'column' || context.kind === 'namespace') candidates = [];
      }
    });
  } else if (context.kind === 'column' || context.kind === 'namespace') {
    candidates = [];
  }
  if (editor.value !== source || editor.selectionStart !== position) return;
  const el = $('completion-list');
  el.replaceChildren();
  const words = [...new Set(candidates)]
    .filter(
      s =>
        typeof s === 'string' && s.length <= 200 && s.toLowerCase().startsWith(context.prefix.toLowerCase()),
    )
    .slice(0, 30);
  for (const word of words) {
    const b = button(
      word,
      () => {
        if (editor.value !== source) {
          el.hidden = true;
          return;
        }
        editor.setSelectionRange(context.start, position);
        insert(completionText(word, context.kind));
        el.hidden = true;
      },
      false,
    );
    b.addEventListener('pointerdown', e => e.preventDefault());
    el.append(b);
  }
  el.hidden = !words.length;
  if (!words.length) status(it`Nessun completamento disponibile per questo contesto.`);
}
export function scrollEditorLine(line) {
  editor.scrollTop = Math.max(0, (line - 4) * (parseFloat(getComputedStyle(editor).lineHeight) || 24));
  syncScroll();
}
function selectEditorLine(line) {
  const lines = editor.value.split('\n');
  const n = Math.max(1, Math.min(lines.length, line));
  const start = lines.slice(0, n - 1).reduce((sum, text) => sum + text.length + 1, 0);
  editor.focus();
  editor.setSelectionRange(start, start + lines[n - 1].length);
  scrollEditorLine(n);
  cursor();
}

// ---- Search
function findNext() {
  const q = $('find-text').value;
  if (!q) return;
  let n = editor.value.indexOf(q, editor.selectionEnd);
  if (n < 0) n = editor.value.indexOf(q);
  if (n < 0) {
    status(it`Testo non trovato.`);
    return;
  }
  editor.focus();
  editor.setSelectionRange(n, n + q.length);
  cursor();
}
function replaceAll() {
  const q = $('find-text').value;
  if (!q) return;
  const v = editor.value.split(q).join($('replace-text').value);
  try {
    checkScript(v);
    editor.select();
    typeText(v);
  } catch (e) {
    status(errText(e), true);
  }
}

// ---- Keys. The help while writing is light on purpose: no editor written by others, nothing evaluated.
const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
function editorKey(e) {
  if (e.ctrlKey && e.code === 'Space') {
    e.preventDefault();
    complete();
  }
  if (e.key === 'Escape') $('completion-list').hidden = true;
  if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    newLine();
  }
  if (!e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey) pairKey(e);
}
// The new line keeps the indentation, and a block that has just been opened has two spaces more.
function newLine() {
  const line = editor.value.slice(0, editor.selectionStart).split('\n').at(-1);
  const space = line.match(/^\s*/)?.[0] ?? '';
  // Between the braces of a new block the closing one goes on its own line.
  if (/\{\s*$/.test(line) && editor.value[editor.selectionEnd] === '}') {
    insert('\n' + space + '  \n' + space);
    const at = editor.selectionStart - space.length - 1;
    editor.setSelectionRange(at, at);
    cursor();
  } else {
    insert('\n' + space + (/[({]\s*$/.test(line) ? '  ' : ''));
  }
}
// Brackets and quotes: the second one is written with the first, and passed over when it is typed.
function pairKey(e) {
  if (!Object.hasOwn(PAIRS, e.key) && !Object.values(PAIRS).includes(e.key)) return;
  const start = editor.selectionStart;
  const end = editor.selectionEnd;
  const brace =
    e.key === '}' && start === end && editor.value[start] !== '}' ? closeBrace(editor.value, start) : null;
  if (brace) {
    e.preventDefault();
    editor.setSelectionRange(brace.from, brace.to);
    typeText(brace.text);
    editor.setSelectionRange(brace.cursor, brace.cursor);
    cursor();
    return;
  }
  if (start === end) {
    // A sentinel after the prefix is tokenised along with an open string/comment.
    const prefix = editor.value.slice(0, start);
    const [kind, token] = tokenize(prefix + '\u0001').at(-1);
    if (kind === 'comment') return;
    const inString = kind === 'string';
    const escaped = inString && (prefix.match(/\\+$/)?.[0].length ?? 0) % 2 === 1;
    if (
      editor.value[start] === e.key &&
      Object.values(PAIRS).includes(e.key) &&
      (!inString || (e.key === token[0] && !escaped))
    ) {
      e.preventDefault();
      editor.setSelectionRange(start + 1, start + 1);
      cursor();
      return;
    }
    if (inString) return;
  }
  if (Object.hasOwn(PAIRS, e.key)) {
    e.preventDefault();
    insert(e.key + editor.value.slice(start, end) + PAIRS[e.key]);
    editor.setSelectionRange(start + 1, end + 1);
  }
}

// ---- Commands
function checkSyntax() {
  return exclusive(it`Controllo sintattico…`, async () => {
    const code = checkScript(editor.value);
    const result = await bench.webR.evalRString(
      `base::tryCatch({base::parse(text=${rQuote(code)}); '${it`Sintassi R valida`}'}, error=function(e) base::conditionMessage(e))`,
    );
    log(result, 'info');
    $('syntax-message').hidden = false;
    $('syntax-message').textContent = result;
    if (result !== it`Sintassi R valida`) {
      const line = result.match(/:(\d+):(\d+):/);
      if (line) selectEditorLine(Number(line[1]));
      status(result, true);
      return false;
    }
    status(result);
  });
}
function helpAtCursor() {
  const topic = editor.value.slice(0, editor.selectionStart).match(/[A-Za-z.][A-Za-z0-9._]*$/)?.[0] ?? '';
  $('help-topic').value = topic;
  showTab('help');
  if (topic && bench.ready && !bench.busy) $('help-form').requestSubmit();
}

export function connect() {
  $('find-toggle').onclick = () => {
    const panel = $('find-panel');
    panel.hidden = !panel.hidden;
    $('find-toggle').setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) $('find-text').focus();
  };
  $('find-next').onclick = findNext;
  $('replace-all').onclick = replaceAll;
  $('complete-code').onclick = complete;
  editor.addEventListener('keydown', editorKey);
  $('syntax-check').onclick = checkSyntax;
  $('editor-help').onclick = helpAtCursor;
  $('go-line').onclick = () => {
    const value = prompt(it`Numero di riga`);
    if (value !== null && /^\d+$/.test(value.trim())) selectEditorLine(Number(value));
  };
}
