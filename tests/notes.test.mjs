// The comments of the examples: every program says what it does and explains each of its lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { explained, everyNote, fit, noteAt, rows } from '../site/assets/lab/notes.mjs';
import { highlight } from '../site/assets/lab/highlight.mjs';
import { forLanguage } from '../site/assets/lab/lesson.mjs';

import { read } from './files.mjs';
const LANGUAGES = { r: 'r', python: 'python', cpp: 'cpp', java: 'java', assembly: 'assembly', arm: 'arm' };
const PROGRAM =
  '# Somma due numeri.\n# Poi la scrive.\n\n# Il primo.\na <- 1\nb <- 2  # il secondo\n# Li somma\n# e scrive.\na + b\n';

test('a comment speaks of the code that follows it, up to the next one', () => {
  const parts = explained(PROGRAM, 'r');
  assert.deepEqual(
    parts.map(({ notes }) => notes),
    [['Somma due numeri.', 'Poi la scrive.'], ['Il primo.'], ['Li somma', 'e scrive.']],
  );
  assert.deepEqual(
    parts.map(({ code }) => code.map(({ text }) => text)),
    [[], ['a <- 1', 'b <- 2  # il secondo'], ['a + b']],
  );
  assert.deepEqual(everyNote(PROGRAM, 'r'), ['Il primo.', 'Li somma e scrive.']);
});
test('the comment of a line is the one above it, or the one at its end', () => {
  assert.equal(noteAt(PROGRAM, 'r', 5), 'Il primo.');
  assert.equal(noteAt(PROGRAM, 'r', 6), 'il secondo');
  assert.equal(noteAt(PROGRAM, 'r', 9), 'Li somma e scrive.');
  assert.equal(noteAt(PROGRAM, 'r', 99), '');
  assert.equal(
    noteAt('#include <iostream>\nint main() {}\n', 'cpp', 2),
    '',
    'a directive of the preprocessor is not a comment',
  );
  assert.equal(noteAt('x = "# no"\ny = 2\n', 'python', 2), '');
  assert.equal(noteAt('t = """\n# no\n"""\n', 'python', 3), '', 'nor is a line inside a text');
});
test('long comments follow the width of the editor and the code does not change', () => {
  const long =
    '    # Una spiegazione abbastanza lunga da non stare in una riga sola dello schermo di un telefono.\n    x = 1  # resta qui anche se questa riga è più lunga della misura richiesta\n';
  const narrow = fit(long, 'python', 40);
  const lines = narrow.split('\n');
  assert.ok(
    lines.slice(0, -2).every(line => line.length <= 40 && line.startsWith('    # ')),
    narrow,
  );
  assert.equal(lines.at(-2), long.split('\n')[1]);
  assert.equal(fit(long, 'python', 400), long);
  assert.equal(noteAt(narrow, 'python', lines.length - 1), noteAt(long, 'python', 2));
});

// A line needs no words of its own when it only closes, when it goes on with the statement above, or when it is a branch
// whose condition has just been explained.
const CLOSES =
  /^[\s})\];,]*$|^\s*(?:else:?|\} else) ?\{?\s*$|^\s*(?:try:|do \{|try \{|public:|private:|protected:)\s*$/;
const depth = (text, grammar) =>
  highlight(text, grammar)
    .filter(([kind]) => kind !== 'comment' && kind !== 'string')
    .reduce(
      (sum, [, part]) => sum + (part.match(/[([]/g) ?? []).length - (part.match(/[)\]]/g) ?? []).length,
      0,
    );
export function unexplained(code, grammar) {
  const all = rows(code, grammar);
  const out = [];
  let open = 0;
  let text = false;
  all.forEach(({ text: line, note }, i) => {
    if (note !== null) return;
    if (grammar === 'python' && (line.match(/"""/g) ?? []).length === 1) {
      const starts = !text;
      text = !text;
      if (!starts) return;
    } else if (text) {
      return;
    }
    const inside = open > 0;
    open = Math.max(0, open + depth(line, grammar));
    if (inside || CLOSES.test(line) || (all[i - 1]?.note !== null && all[i - 1]?.note !== undefined)) return;
    out.push(i + 1 + ': ' + line.trim());
  });
  return out;
}
for (const [language, grammar] of Object.entries(LANGUAGES)) {
  test(`${language}: every example is explained, as a whole and line by line`, () => {
    let programs = 0;
    for (const { file } of JSON.parse(read(`assets/lab/examples/${language}/indice.json`))) {
      const text = read(`assets/lab/examples/${language}/${file}`);
      for (const [, id, code] of text.matchAll(/\{#([\w-]+)\}[^]*?```esempio[^\n]*\n([^]*?)\n```/g)) {
        const where = `${language}/${file}#${id}`;
        const [first] = explained(code, grammar);
        programs++;
        assert.ok(first.notes.length && !first.code.length, where + ': manca la spiegazione del programma');
        assert.deepEqual(unexplained(code, grammar), [], where);
        assert.ok(
          !everyNote(code, grammar).some(note => note.length > 320),
          where + ': un commento è troppo lungo',
        );
      }
    }
    assert.ok(programs >= 60, `${language}: ${programs}`);
  });
}
for (const [language, grammar] of Object.entries(LANGUAGES)) {
  test(`${language}: the programs of the lessons are explained in the same way`, () => {
    for (const folder of [language, 'calcolatore', 'sicurezza']) {
      for (const { file } of JSON.parse(read(`assets/lab/lessons/${folder}/indice.json`))) {
        const text = read(`assets/lab/lessons/${folder}/${file}`);
        const own = folder === language ? text : forLanguage(text, language);
        [...own.matchAll(/```esempio[^\n]*\n([^]*?)\n```/g)].forEach(([, code], i) => {
          const where = `${folder}/${file}, ${language}, esempio ${i + 1}`;
          const [first] = explained(code, grammar);
          assert.ok(first.notes.length && !first.code.length, where + ': manca la spiegazione del programma');
          assert.deepEqual(unexplained(code, grammar), [], where);
        });
      }
    }
  });
}
