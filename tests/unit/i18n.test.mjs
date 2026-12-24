// The site in two languages: every text of the code has its translation, and the lessons and the examples in English
// have the same programs, exercises and checks as the Italian ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { SITE, read } from '../support/files.mjs';
import { ITALIAN } from '../support/italian.mjs';
import texts, { names } from '../../site/assets/common/texts-en.mjs';
import { NAMES, worded } from '../../site/assets/lab/engines/engine-files.mjs';
import { LANGUAGES, loadLanguage } from '../../site/assets/lab/languages/index.mjs';
import { parts, readCollection, readLesson } from '../../site/assets/lab/lessons/lesson.mjs';
import { indexOf, lessonsOf, written } from '../../tools/example_index.mjs';
import { marked, modules } from '../../tools/translations.mjs';

const list = folder =>
  readdirSync(new URL(folder, SITE), { withFileTypes: true }).flatMap(item =>
    item.isDirectory() ? list(folder + item.name + '/') : [folder + item.name],
  );
const holes = text =>
  [...text.matchAll(/\{(\d+)\}/g)]
    .map(match => match[1])
    .sort()
    .join();
test('ogni testo del codice ha la sua traduzione', () => {
  const used = new Set();
  const missing = [];
  for (const name of modules())
    for (const text of marked(read('assets/' + name))) {
      used.add(text);
      if (!Object.hasOwn(texts, text)) missing.push(name + ': ' + JSON.stringify(text));
    }
  assert.deepEqual(missing, [], 'aggiungere a assets/common/texts-en.mjs, poi node tools/translations.mjs');
  assert.ok(used.size > 3000);
  for (const [italian, english] of Object.entries(texts)) {
    assert.equal(holes(english), holes(italian), italian);
    assert.equal(english.split('\\').length, italian.split('\\').length, italian);
    assert.doesNotMatch(english, ITALIAN, italian);
    assert.doesNotMatch(english, /[«»—]/, italian);
  }
  assert.deepEqual(
    Object.keys(texts).filter(text => !used.has(text) && !Object.hasOwn(names, text)),
    [],
    'traduzioni che nessuno usa',
  );
});
test('le parole dei registratori si trovano nei loro file', () => {
  for (const name of NAMES) {
    const source = read('assets/lab/engines/' + name);
    const made = worded(name, source, true);
    assert.notEqual(made, source, name);
    assert.equal(made.split('\n').length, source.split('\n').length, name);
    assert.equal(worded(name, source, false), source);
  }
});

const LESSONS = 'content/it/lessons/';
const EXAMPLES = 'content/it/examples/';
const twin = name => name.replace('content/it/', 'content/en/');
const files = folder => list(folder).filter(name => name.endsWith('.md'));
// A comment can take a line more or less.
const statements = text => text.split('\n').filter(line => !/^\s*(?:#|\/\/|;|$)/.test(line)).length;
const FREE = new Set(['nome', 'ingresso', 'uscita', 'chiama', 'richiede', 'vieta', 'errore']);
const shape = source =>
  parts(source)
    .filter(part => part.kind === 'testo')
    .map(part => part.text)
    .join('\n')
    .split('\n')
    .filter(line => /^(?:#{1,4} |:::|\||[-*] |\d+\. )/.test(line))
    .map(line => /^(?:#+|:::.*|\||[-*]|\d+\.)/.exec(line)[0]);
const ids = source => [...source.matchAll(/^## .*\{#([\w-]+)\}$/gm)].map(match => match[1]);
test('lezioni ed esempi in inglese hanno la struttura di quelli italiani', () => {
  for (const folder of [LESSONS, EXAMPLES]) {
    const names = files(folder);
    assert.deepEqual(files(twin(folder)), names.map(twin));
    for (const name of names) {
      const [italian, english] = [name, twin(name)].map(read);
      assert.deepEqual(shape(english), shape(italian), name);
      // The name of an exercise keeps the answers already given; that of an example is in the language of the page.
      if (folder === LESSONS) assert.deepEqual(ids(english), ids(italian), name);
      else assert.equal(new Set(ids(english)).size, ids(italian).length, name);
      const [here, there] = [italian, english].map(parts);
      assert.deepEqual(
        there.map(part => part.kind),
        here.map(part => part.kind),
        name,
      );
      here.forEach((part, i) => {
        if (part.kind === 'testo') return;
        const other = there[i];
        const where = name + ':' + part.line;
        assert.deepEqual(Object.keys(other.attributes), Object.keys(part.attributes), where);
        for (const [key, value] of Object.entries(part.attributes))
          if (!FREE.has(key) && !/\.(?:csv|txt|log|json|conf|py|h|hpp|cpp|java|R)$/.test(value))
            assert.equal(other.attributes[key], value, where + ' ' + key);
        if (
          !['uscita', 'registri', 'suggerimento', 'regola', 'prova', 'ingresso', 'file'].includes(part.kind)
        )
          assert.equal(statements(other.text), statements(part.text), where);
      });
    }
  }
});
test('nelle pagine in inglese non resta testo italiano', () => {
  const left = [];
  for (const name of [...files(twin(LESSONS)), ...files(twin(EXAMPLES))]) {
    read(name)
      .split('\n')
      .forEach((line, i) => {
        if (/^(?:titolo|obiettivo): /.test(line)) line = line.replace(/^\w+: /, '');
        else if (/^```/.test(line))
          line = line
            .replace(/^```\s*\S*/, '')
            .replace(/ vista=\S+/, '')
            .replace(/(?<= )[\w-]+=/g, '');
        // Names that the check of an exercise replaces; the letter è, where a program shows its bytes.
        line = line.replace(/@[A-Z]+@/g, '').replace(/"[A€😀]*è[A€😀]*"|^è (?=c3|232)/gu, '');
        if (ITALIAN.test(line) || /[«»—]|[A-Za-z][àèìòù](?!\p{L})/u.test(line))
          left.push(name + ':' + (i + 1) + ' ' + line.trim());
      });
  }
  assert.deepEqual(left, []);
});
test('ogni laboratorio legge le lezioni e gli esempi in inglese', async () => {
  for (const language of await Promise.all(LANGUAGES.map(({ id }) => loadLanguage(id)))) {
    for (const id of ['calcolatore', 'sicurezza', language.id]) {
      for (const { file } of JSON.parse(read(LESSONS + id + '/indice.json'))) {
        const [italian, english] = [LESSONS, twin(LESSONS)].map(folder =>
          readLesson(read(folder + id + '/' + file), language, file),
        );
        assert.deepEqual(
          english.exercises.map(item => [
            item.id,
            item.checks.length,
            item.rules.length,
            item.hints.length,
            item.wrong.length,
          ]),
          italian.exercises.map(item => [
            item.id,
            item.checks.length,
            item.rules.length,
            item.hints.length,
            item.wrong.length,
          ]),
          id + '/' + file,
        );
        for (const item of english.exercises)
          for (const rule of item.rules) {
            const ok = rule.need ? rule.need.test(item.solution) : !rule.forbid.test(item.solution);
            assert.ok(ok, id + '/' + file + ' ' + item.id + ': ' + (rule.need ?? rule.forbid));
          }
      }
    }
    for (const { file } of JSON.parse(read(EXAMPLES + language.id + '/indice.json'))) {
      const [italian, english] = [EXAMPLES, twin(EXAMPLES)].map(folder =>
        readCollection(read(folder + language.id + '/' + file), language, file.slice(0, -3)),
      );
      assert.equal(english.items.length, italian.items.length, language.id + '/' + file);
    }
  }
});
test('gli indici in inglese sono quelli ricavati dai testi', () => {
  for (const { id } of LANGUAGES)
    assert.equal(
      read(twin(EXAMPLES) + id + '/indice.json'),
      written(indexOf(id, true)),
      id + ': node tools/example_index.mjs',
    );
  for (const id of ['calcolatore', 'sicurezza', ...LANGUAGES.map(({ id }) => id)])
    assert.equal(
      read(twin(LESSONS) + id + '/indice.json'),
      written(lessonsOf(id)),
      id + ': node tools/example_index.mjs',
    );
});
