// The comments of a program beside the lines they explain. A comment on its own line speaks of the code that follows
// it, up to the next comment; what comes before the first empty line speaks of the whole program.
import { highlight } from '../page/highlight.mjs';

const MARK = /^(\s*)(#+|\/\/+|;+)[ \t]?(.*)$/;
const kept = new Map();
// The program one line at a time, each with its coloured pieces. note: the text of a line that is only a comment.
export function rows(code, grammar) {
  const key = grammar + '\n' + code;
  if (kept.has(key)) return kept.get(key);
  const out = [[]];
  for (const [kind, text] of highlight(code, grammar))
    text.split('\n').forEach((part, i) => {
      if (i) out.push([]);
      if (part) out.at(-1).push([kind, part]);
    });
  const made = out.map(pieces => {
    const text = pieces.map(([, part]) => part).join('');
    const alone =
      pieces.some(([kind]) => kind === 'comment') &&
      pieces.every(([kind, part]) => kind === 'comment' || !part.trim());
    const found = alone ? MARK.exec(text) : null;
    return { pieces, text, note: found ? found[3].trim() : null };
  });
  if (kept.size > 20) kept.clear();
  kept.set(key, made);
  return made;
}
// The program in parts, each with what the author says about it: {notes:[…],code:[…rows]}.
export function explained(code, grammar) {
  const out = [];
  let part = null;
  const open = () => {
    part = { notes: [], code: [] };
    out.push(part);
  };
  for (const row of rows(code, grammar)) {
    if (row.note !== null) {
      if (!part || part.code.length) open();
      part.notes.push(row.note);
      continue;
    }
    if (!row.text.trim()) {
      if (part?.notes.length && !part.code.length) part = null;
      else if (part) part.code.push(row);
      continue;
    }
    if (!part) open();
    part.code.push(row);
  }
  for (const { code: lines } of out) while (lines.length && !lines.at(-1).text.trim()) lines.pop();
  return out;
}
// What the author says about a line: the comment right above it, or the one at its end.
export function noteAt(code, grammar, line) {
  const all = rows(code, grammar);
  const said = [];
  for (let k = line - 2; k >= 0 && all[k]?.note !== null && all[k]?.note !== undefined; k--)
    said.unshift(all[k].note);
  const own = all[line - 1]?.pieces.at(-1);
  if (!said.length && own?.[0] === 'comment')
    said.push(own[1].replace(/^(?:#+|\/\/+|;+|\/\*)\s?|\*\/$/g, '').trim());
  return said.join(' ');
}
// Every comment that can stand beside a line, to know how much room the longest needs.
export const everyNote = (code, grammar) =>
  explained(code, grammar)
    .filter(({ code: lines }) => lines.length)
    .map(({ notes }) => notes.join(' '))
    .filter(Boolean);
// The same program for an editor that shows so many columns: long comments go on to the next line.
export function fit(code, grammar, columns) {
  return rows(code, grammar)
    .flatMap(({ text, note }) => {
      if (note === null || text.length <= columns) return [text];
      const [, space, mark] = MARK.exec(text);
      const room = Math.max(18, columns - space.length - mark.length - 1);
      const lines = [''];
      for (const word of note.split(' ')) {
        if (lines.at(-1) && lines.at(-1).length + 1 + word.length > room) lines.push(word);
        else lines[lines.length - 1] += (lines.at(-1) ? ' ' : '') + word;
      }
      return lines.map(line => `${space}${mark} ${line}`);
    })
    .join('\n');
}
