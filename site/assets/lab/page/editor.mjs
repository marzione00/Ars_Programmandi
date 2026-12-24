// The code editor: an ordinary text area, readable by every assistive tool, with a coloured copy behind it.
import { el } from '../../common/dom.mjs';
import { it } from '../../common/i18n.mjs';
import { closeBrace, indentLines } from '../../common/r-code.mjs';
import { MAX_TEXT } from '../project/project.mjs';
import { highlight } from './highlight.mjs';

const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
export class Editor {
  // options: language, change(), run(), toggle(line) for the breakpoints
  constructor(host, options) {
    Object.assign(this, options);
    this.leaving = this.busy = false;
    this.rows = [''];
    this.marks = { error: new Set(), stop: new Set(), current: 0 };
    this.numbers = el('pre', { class: 'numbers', 'aria-hidden': 'true' });
    this.layer = el('div', { class: 'marks', 'aria-hidden': 'true' });
    this.paint = el('pre', { class: 'paint', 'aria-hidden': 'true' });
    this.area = el('textarea', {
      id: 'editor',
      class: 'typed',
      spellcheck: false,
      autocapitalize: 'off',
      autocomplete: 'off',
      autocorrect: 'off',
      wrap: 'off',
      maxLength: MAX_TEXT,
      'aria-label': it`Codice`,
      'aria-describedby': 'editor-keys',
    });
    host.replaceChildren(this.numbers, el('div', { class: 'stack' }, this.layer, this.paint, this.area));
    this.area.addEventListener('input', () => {
      if (!this.busy) this.#edited();
    });
    this.area.addEventListener('scroll', () => this.follow());
    this.area.addEventListener('keydown', event => this.key(event));
    this.area.addEventListener('blur', () => {
      this.leaving = false;
    });
    for (const type of ['keyup', 'click', 'select', 'focus'])
      this.area.addEventListener(type, () => this.moved?.(this.position()));
    if (this.toggle)
      this.numbers.addEventListener('click', event => {
        const line =
          Math.floor(
            (event.clientY -
              this.numbers.getBoundingClientRect().top +
              this.numbers.scrollTop -
              this.padding) /
              this.lineHeight,
          ) + 1;
        if (line >= 1 && line <= this.lines) this.toggle(line);
      });
  }
  get value() {
    return this.area.value;
  }
  get lines() {
    return this.value.split('\n').length;
  }
  get lineHeight() {
    return parseFloat(getComputedStyle(this.area).lineHeight) || 24;
  }
  // How many characters of a line are visible, also while the editor itself is not on the screen.
  get columns() {
    const style = getComputedStyle(this.area);
    const pen = (this.pen ??= document.createElement('canvas').getContext('2d'));
    pen.font = `${style.fontSize} ${style.fontFamily}`;
    const wide = this.area.clientWidth || Math.min(document.documentElement.clientWidth, 900) - 52;
    const letter = pen.measureText('m'.repeat(50)).width / 50 || 9;
    return Math.floor((wide - 2 * (parseFloat(style.paddingLeft) || 12)) / letter);
  }
  get padding() {
    return parseFloat(getComputedStyle(this.area).paddingTop) || 0;
  }
  open(text, grammar, label, stops = new Set()) {
    this.grammar = grammar;
    this.area.value = text;
    this.area.setAttribute('aria-label', it`Codice · ` + label);
    this.area.setSelectionRange(0, 0);
    this.area.scrollTop = this.area.scrollLeft = 0;
    this.rows = text.split('\n');
    this.marks = { error: new Set(), stop: stops, current: 0 };
    this.draw();
  }
  position() {
    const before = this.value.slice(0, this.area.selectionStart).split('\n');
    return { line: before.length, column: before.at(-1).length + 1 };
  }
  #edited() {
    this.marks.error.clear();
    this.#moveStops();
    this.draw();
    this.change();
  }
  // A breakpoint stays with its line when lines are added or removed above it, and goes away with its line.
  #moveStops() {
    const before = this.rows;
    const after = this.value.split('\n');
    this.rows = after;
    if (!this.marks.stop.size || before.length === after.length) return;
    let same = 0;
    while (same < Math.min(before.length, after.length) && before[same] === after[same]) same++;
    let end = 0;
    while (end < Math.min(before.length, after.length) - same && before.at(-1 - end) === after.at(-1 - end))
      end++;
    const changed = before.length - end - same;
    this.marks.stop = new Set(
      [...this.marks.stop]
        .filter(line => line <= same || line > before.length - end || changed === 1)
        .map(line => (line > before.length - end ? line + after.length - before.length : line)),
    );
  }
  draw() {
    const pieces = this.value.length > 60000 ? [['', this.value]] : highlight(this.value, this.grammar);
    this.paint.replaceChildren(
      ...pieces.map(([kind, text]) => (kind ? el('span', { class: 'k-' + kind }, text) : text)),
      '\n',
    );
    this.numbers.textContent = Array.from({ length: this.lines }, (_, i) => i + 1).join('\n') + '\n';
    this.drawMarks();
  }
  drawMarks() {
    const rows = [];
    for (const line of this.marks.stop) rows.push(['stop', line]);
    for (const line of this.marks.error) rows.push(['error', line]);
    if (this.marks.current) rows.push(['current', this.marks.current]);
    this.layer.replaceChildren(
      ...rows
        .filter(([, line]) => line <= this.lines)
        .map(([kind, line]) => {
          const row = el('div', { class: 'mark ' + kind });
          row.style.top = this.padding + (line - 1) * this.lineHeight + 'px';
          return row;
        }),
    );
    this.follow();
  }
  follow() {
    this.paint.scrollTop = this.area.scrollTop;
    this.paint.scrollLeft = this.area.scrollLeft;
    this.numbers.scrollTop = this.area.scrollTop;
    this.layer.style.transform = `translateY(${-this.area.scrollTop}px)`;
  }
  // Changes made by the editor stay in the undo history of the browser.
  type(text) {
    this.area.focus();
    if (this.value.length - (this.area.selectionEnd - this.area.selectionStart) + text.length > MAX_TEXT)
      return;
    // The browser announces a block of text one line at a time: the page is drawn once, at the end.
    this.busy = true;
    try {
      if (!document.execCommand(text ? 'insertText' : 'delete', false, text))
        this.area.setRangeText(text, this.area.selectionStart, this.area.selectionEnd, 'end');
    } finally {
      this.busy = false;
    }
    this.#edited();
  }
  replaceAll(text) {
    this.area.focus();
    this.area.select();
    this.type(text);
  }
  reveal(line, focus = true) {
    const start = this.value
      .split('\n')
      .slice(0, line - 1)
      .reduce((n, row) => n + row.length + 1, 0);
    const end = this.value.indexOf('\n', start);
    if (focus) {
      this.area.focus({ preventScroll: true });
      this.area.setSelectionRange(start, end < 0 ? this.value.length : end);
    }
    const top = (line - 1) * this.lineHeight;
    if (top < this.area.scrollTop || top + 3 * this.lineHeight > this.area.scrollTop + this.area.clientHeight)
      this.area.scrollTop = Math.max(0, top - 3 * this.lineHeight);
    this.follow();
  }
  shift(outdent) {
    const { area } = this;
    const change = indentLines(
      area.value,
      area.selectionStart,
      area.selectionEnd,
      outdent,
      this.language.indent,
    );
    if (!change) return;
    area.setSelectionRange(change.from, change.to);
    this.type(change.text);
    area.setSelectionRange(change.start, change.end);
  }
  comment() {
    const { area } = this;
    const mark = this.language.comment;
    const from = area.value.lastIndexOf('\n', area.selectionStart - 1) + 1;
    const end = area.value.indexOf(
      '\n',
      Math.max(from, area.selectionEnd - (area.selectionEnd > area.selectionStart ? 1 : 0)),
    );
    const to = end < 0 ? area.value.length : end;
    const rows = area.value.slice(from, to).split('\n');
    const filled = rows.filter(row => row.trim());
    const all = filled.length > 0 && filled.every(row => row.trimStart().startsWith(mark.trim()));
    const text = rows
      .map(row =>
        !row.trim()
          ? row
          : all
            ? row.replace(new RegExp('^(\\s*)' + mark.trim().replace(/[/]/g, '\\/') + ' ?'), '$1')
            : row.replace(/^(\s*)/, '$1' + mark),
      )
      .join('\n');
    area.setSelectionRange(from, to);
    this.type(text);
    area.setSelectionRange(from, from + text.length);
  }
  key(event) {
    if (event.isComposing || event.key === 'Shift') return;
    const { area, language } = this;
    const leaving = this.leaving;
    const command = event.ctrlKey || event.metaKey;
    this.leaving = event.key === 'Escape';
    if (event.key === 'Tab' && !leaving && !command && !event.altKey) {
      event.preventDefault();
      if (event.shiftKey) this.shift(true);
      else if (area.value.slice(area.selectionStart, area.selectionEnd).includes('\n')) this.shift(false);
      else this.type(language.indent);
      return;
    }
    if (command && event.key === 'Enter') {
      event.preventDefault();
      this.run(event.shiftKey);
      return;
    }
    if (command && event.key === '/') {
      event.preventDefault();
      this.comment();
      return;
    }
    if (command || event.altKey) return;
    const { selectionStart: start, selectionEnd: end, value } = area;
    const line = value.slice(value.lastIndexOf('\n', start - 1) + 1, start);
    if (event.key === 'Enter') {
      event.preventDefault();
      let space = /^\s*/.exec(line)[0];
      const opens = language.opens.test(line);
      if (!opens && language.closes?.test(line))
        space = space.slice(0, Math.max(0, space.length - language.indent.length));
      if (opens && language.braces && value[end] === '}') {
        this.type('\n' + space + language.indent + '\n' + space);
        area.setSelectionRange(
          area.selectionStart - space.length - 1,
          area.selectionStart - space.length - 1,
        );
      } else {
        this.type('\n' + space + (opens ? language.indent : ''));
      }
      return;
    }
    if (event.key === 'Backspace' && start === end && line && !line.trim() && !line.includes('\t')) {
      const width = line.length % language.indent.length || language.indent.length;
      if (width > 1) {
        event.preventDefault();
        area.setSelectionRange(start - width, start);
        this.type('');
      }
      return;
    }
    const brace =
      event.key === '}' && language.braces && start === end && value[start] !== '}'
        ? closeBrace(value, start)
        : null;
    if (brace) {
      event.preventDefault();
      area.setSelectionRange(brace.from, brace.to);
      this.type(brace.text);
      area.setSelectionRange(brace.cursor, brace.cursor);
      return;
    }
    const closing = Object.values(PAIRS).includes(event.key);
    if (!Object.hasOwn(PAIRS, event.key) && !closing) return;
    if (start === end) {
      // A mark after the text says whether the cursor is inside a string or a comment.
      const inside =
        value.length > 60000 ? '' : highlight(value.slice(0, start) + '\u0001', this.grammar).at(-1)[0];
      if (closing && value[start] === event.key && inside !== 'comment') {
        event.preventDefault();
        area.setSelectionRange(start + 1, start + 1);
        return;
      }
      if (
        inside === 'string' ||
        inside === 'comment' ||
        !Object.hasOwn(PAIRS, event.key) ||
        /[\w"']/.test(value[start] ?? '') ||
        ((event.key === '"' || event.key === "'") && /\w/.test(value[start - 1] ?? ''))
      )
        return;
    }
    if (!Object.hasOwn(PAIRS, event.key)) return;
    event.preventDefault();
    this.type(event.key + value.slice(start, end) + PAIRS[event.key]);
    area.setSelectionRange(start + 1, end + 1);
  }
}
