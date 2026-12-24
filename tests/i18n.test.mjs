// The site in two languages: every text of the code has its translation, and the lessons and the examples in English
// have the same programs, exercises and checks as the Italian ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { SITE, read } from './files.mjs';
import { ITALIAN } from './italian.mjs';
import texts from '../site/assets/en/texts.mjs';
import { NAMES, worded } from '../site/assets/lab/engines/words.mjs';
import { LANGUAGES, loadLanguage } from '../site/assets/lab/languages/index.mjs';
import { parts, readCollection, readLesson } from '../site/assets/lab/lesson.mjs';
import { indexOf, lessonsOf, written } from '../tools/example_index.mjs';

const list = folder =>
  readdirSync(new URL(folder, SITE), { withFileTypes: true }).flatMap(item =>
    item.isDirectory() ? list(folder + item.name + '/') : [folder + item.name],
  );
const modules = list('assets/').filter(
  name => name.endsWith('.mjs') && /^import \{[^}]*\} from '[./]*i18n\.mjs';/m.test(read(name)),
);
const holes = text =>
  [...text.matchAll(/\{(\d+)\}/g)]
    .map(match => match[1])
    .sort()
    .join();
const cooked = raw =>
  raw.replace(/\\(u\{[\da-fA-F]+\}|u[\da-fA-F]{4}|x[\da-fA-F]{2}|[\s\S])/g, (all, c) =>
    /^[ux]./.test(c)
      ? String.fromCodePoint(parseInt(c.replace(/[ux{}]/g, ''), 16))
      : ({ n: '\n', t: '\t', r: '\r' }[c] ?? c),
  );

// The texts marked with it`…` in a module, one inside another too, and the names given to word('…').
function marked(source) {
  const out = [];
  const tagged = at => /(?<![\w$.])it$/.test(source.slice(Math.max(0, at - 3), at));
  // After a quotation mark or the first slash of an expression: where it ends.
  const text = at => {
    let i = at + 1;
    for (; source[i] !== source[at]; i++) if (source[i] === '\\') i++;
    return i + 1;
  };
  const pattern = at => {
    let set = false;
    for (let i = at + 1; source[i] !== '\n'; i++) {
      if (source[i] === '\\') i++;
      else if (source[i] === '[') set = true;
      else if (source[i] === ']') set = false;
      else if (source[i] === '/' && !set) return i + 1;
    }
    return at + 1;
  };
  // From the character after the first backquote: where the template ends, and its text with {0}, {1}… in place of the values.
  const template = start => {
    let said = '';
    let values = 0;
    let from = start;
    for (let i = start; ; i++) {
      assert.ok(i < source.length, 'modello non chiuso');
      if (source[i] === '\\') {
        i++;
      } else if (source[i] === '`') {
        return [i + 1, said + cooked(source.slice(from, i))];
      } else if (source[i] === '$' && source[i + 1] === '{') {
        said += cooked(source.slice(from, i)) + `{${values++}}`;
        let level = 1;
        let k = i + 2;
        while (level) {
          const c = source[k];
          if (c === '`') {
            const [end, inner] = template(k + 1);
            if (tagged(k)) out.push(inner);
            k = end;
          } else if (c === "'" || c === '"') {
            k = text(k);
          } else if (c === '/' && /[(,=:?&|!\s]/.test(source[k - 1]) && !/[/*]/.test(source[k + 1])) {
            k = pattern(k);
          } else {
            level += (c === '{') - (c === '}');
            k++;
          }
        }
        from = k;
        i = k - 1;
      }
    }
  };
  for (let at = 0; ;) {
    const next = /(?<![\w$.])it`/g;
    next.lastIndex = at;
    const found = next.exec(source);
    if (!found) break;
    const [end, said] = template(found.index + 3);
    out.push(said);
    at = end;
  }
  for (const [, name] of source.matchAll(/(?<![\w$.])word\('((?:[^'\\]|\\.)*)'\)/g)) out.push(cooked(name));
  return out;
}

test('ogni testo del codice ha la sua traduzione', () => {
  const used = new Set();
  const missing = [];
  for (const name of modules)
    for (const text of marked(read(name))) {
      used.add(text);
      if (!Object.hasOwn(texts, text)) missing.push(name + ': ' + JSON.stringify(text));
    }
  assert.deepEqual(missing, [], 'aggiungere a assets/en/texts.mjs');
  assert.ok(used.size > 3000);
  for (const [italian, english] of Object.entries(texts)) {
    assert.equal(holes(english), holes(italian), italian);
    assert.equal(english.split('\\').length, italian.split('\\').length, italian);
    assert.doesNotMatch(english, ITALIAN, italian);
    assert.doesNotMatch(english, /[«»—]/, italian);
  }
  // Beside the marked texts the catalogue holds the names that the code also uses, in a section of its own.
  const names = read('assets/en/texts.mjs').split('// Names that the code also uses')[1];
  assert.ok(names);
  assert.deepEqual(
    Object.keys(texts).filter(
      text => !used.has(text) && !names.includes('\n  ' + JSON.stringify(text) + ':'),
    ),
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

const LESSONS = 'assets/lab/lessons/';
const EXAMPLES = 'assets/lab/examples/';
const twin = name => name.replace('assets/lab/', 'assets/en/');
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
