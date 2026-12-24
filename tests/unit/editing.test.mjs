import test from 'node:test';
import assert from 'node:assert/strict';
import {
  closeBrace,
  indentLines,
  inputCalls,
  parseStatement,
  statementExpression,
} from '../../site/assets/common/r-code.mjs';

const apply = (value, start, end, outdent) => {
  const c = indentLines(value, start, end, outdent);
  return c && value.slice(0, c.from) + c.text + value.slice(c.to);
};
test('indentation moves every line touched by the selection and leaves empty lines empty', () => {
  assert.equal(apply('a\nb\n\nc', 0, 6), '  a\n  b\n\n  c');
  assert.equal(
    apply('a\nb\nc', 0, 2),
    '  a\nb\nc',
    'a selection that ends at the beginning of a line leaves that line alone',
  );
  assert.equal(apply('x\ny\nz', 2, 3), 'x\n  y\nz');
});
test('outdent removes at most one level and reports when there is nothing to remove', () => {
  assert.equal(apply('    a\n\tb\n c\nd', 0, 12, true), '  a\nb\nc\nd');
  assert.equal(indentLines('a\nb', 0, 3, true), null);
});
test('indent and outdent give back the text and keep the same lines selected', () => {
  const text = 'f <- function() {\n  1\n}';
  const right = indentLines(text, 0, text.length);
  assert.equal(apply(right.text, right.start, right.end, true), text);
});
test('the answer of the parser is checked before it selects any code', () => {
  assert.deepEqual(parseStatement(['1', '3', '5', 'ok']), { from: 1, to: 3, next: 5, state: 'ok' });
  assert.deepEqual(parseStatement(['0', '0', '2', 'end']), { from: 0, to: 0, next: 2, state: 'end' });
  for (const bad of [
    null,
    [],
    ['1', '2', '3'],
    ['3', '1', '4', 'ok'],
    ['1', '2', 'x', 'ok'],
    ['1', '2', '3', 'altro'],
    ['-1', '2', '3', 'ok'],
    ['1.5', '2', '3', 'ok'],
  ])
    assert.throws(() => parseStatement(bad));
});
test('user code reaches the parser only as a quoted string', () => {
  const text = statementExpression('x <- "a\\"; q() #\'"', 1);
  assert.ok(!text.includes('; q() #\'"'), text.slice(-80));
  assert.match(text, /,1L\)\)$/);
});
test('functions that wait for the keyboard are recognised, the same functions on files are not', () => {
  assert.deepEqual(inputCalls('n <- readline("n? ")\nk <- menu(c("a","b"))'), ['readline()', 'menu()']);
  for (const code of ['readLines()', 'readLines(stdin())', 'readLines("")', 'scan()', 'scan(file="")'])
    assert.equal(inputCalls(code).length, 1, code);
  for (const code of [
    'readLines("a.txt")',
    'readLines(con)',
    'scan("dati.txt")',
    '# readline()',
    '"readline()"',
    'readline <- 3',
  ])
    assert.deepEqual(inputCalls(code), [], code);
});
const brace = text => {
  const at = text.indexOf('|');
  const value = text.replace('|', '');
  const c = closeBrace(value, at);
  return (
    c &&
    (t => t.slice(0, c.cursor) + '|' + t.slice(c.cursor))(value.slice(0, c.from) + c.text + value.slice(c.to))
  );
};
test('a closing brace goes under its block and never doubles the one added by the editor', () => {
  assert.equal(
    brace('f <- function(x) {\n  if (x) {\n    1\n    |'),
    'f <- function(x) {\n  if (x) {\n    1\n  }|',
  );
  assert.equal(
    brace('f <- function(x) {\n  1\n  |\n}'),
    'f <- function(x) {\n  1\n}|',
    'the brace on the next line belongs to this block',
  );
  assert.equal(
    brace('f <- function(x) {\n  if (x) {\n    1\n    |\n}'),
    'f <- function(x) {\n  if (x) {\n    1\n  }|\n}',
    'the brace on the next line belongs to the outer block',
  );
  assert.equal(brace('x <- "{"\n  |'), null);
  assert.equal(brace('f <- function() { 1 |'), null);
});
