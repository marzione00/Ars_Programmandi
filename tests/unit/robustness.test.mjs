// What comes from outside (files, archives, notebooks, programs) meets the readers of the site: whatever it
// contains, a reader answers or refuses, in a short time and without touching the objects of the language.
import test from 'node:test';
import assert from 'node:assert/strict';
import { highlight, bare, GRAMMARS } from '../../site/assets/lab/page/highlight.mjs';
import { readArchive } from '../../site/assets/lab/project/archive.mjs';
import { readZip, makeZip } from '../../site/assets/common/zip.mjs';
import { readLesson, forLanguage, readCollection } from '../../site/assets/lab/lessons/lesson.mjs';
import { parseRmd, cellsFromRmd, rmdFromCells, yamlTitle } from '../../site/assets/bench/rmd.mjs';
import { markdownMarkup } from '../../site/assets/common/markdown.mjs';
import { assemble } from '../../site/assets/lab/x86/assembler.mjs';
import { assemble as assembleArm } from '../../site/assets/lab/arm/assembler.mjs';
import { Project, unitOf } from '../../site/assets/lab/project/project.mjs';
import { explanation } from '../../site/assets/lab/page/output.mjs';
import { opened } from '../../site/assets/lab/lens/files.mjs';
import python from '../../site/assets/lab/languages/python.mjs';
import cpp from '../../site/assets/lab/languages/cpp.mjs';
import java from '../../site/assets/lab/languages/java.mjs';
import assembly from '../../site/assets/lab/languages/assembly.mjs';
import arm from '../../site/assets/lab/languages/arm.mjs';

// The same sequence at every run: a failure can be repeated.
let seed = 20261223;
const random = n => {
  seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
  return Math.floor((seed / 4294967296) * n);
};
const pick = list => list[random(list.length)];
const PIECES = [
  '(',
  ')',
  '[',
  ']',
  '{',
  '}',
  '<',
  '>',
  '"',
  "'",
  '`',
  '```',
  '\\',
  '/',
  '*',
  '**',
  '_',
  '$',
  '$$',
  '#',
  '|',
  '-',
  ':',
  '::',
  ';',
  ',',
  '.',
  '=',
  '+',
  '%',
  '&',
  '!',
  '?',
  '@',
  '~',
  '^',
  '\n',
  '\n\n',
  ' ',
  '    ',
  '\t',
  '\r\n',
  '\0',
  '\u202e',
  '\u{1f600}',
  'è',
  '\ud800',
  'a',
  'R',
  '0',
  '0x',
  '1e999',
  '-1',
  '/*',
  '//',
  '--',
  '<!--',
  '<script>',
  '<img src=x onerror=alert(1)>',
  'javascript:',
  'data:text/html,',
  '{r}',
  '```{r, eval=FALSE}',
  '---',
  'open(',
  '"w")',
  ' as ',
  'with ',
  'std::',
  'mov rax, ',
  'section .data',
  'db ',
  'times ',
  '__proto__',
  'constructor',
  'toString',
];
const noise = n => Array.from({ length: n }, () => pick(PIECES)).join('');
const quiet = action => {
  try {
    return action();
  } catch (error) {
    assert.ok(
      error instanceof Error &&
        !(error instanceof TypeError) &&
        !(error instanceof RangeError && /call stack/i.test(error.message)),
      `${error?.stack}`,
    );
    return null;
  }
};
const LANGUAGES = { python, cpp, java, assembly, arm };
const READERS = {
  ...Object.fromEntries(
    Object.keys(GRAMMARS).map(name => [
      'colori ' + name,
      text =>
        assert.equal(
          highlight(text, name)
            .map(([, part]) => part)
            .join(''),
          text,
        ),
    ]),
  ),
  'codice nudo': text => bare(text, 'python'),
  markdown: text => markdownMarkup(text),
  lezione: text => readLesson(text, python, 'x'),
  'parti di una lezione': text => forLanguage(text, 'python'),
  notebook: text => {
    parseRmd(text);
    const { cells } = cellsFromRmd(text);
    yamlTitle(cells);
    rmdFromCells(cells);
  },
  assemblatore: text => assemble(text),
  'assemblatore ARM': text => assembleArm(text),
  'raccolta di esempi': text => readCollection(text, python, 'x'),
  'file aperti': text => {
    for (const language of ['python', 'cpp', 'java', 'r']) opened(language, text, text);
  },
  ...Object.fromEntries(
    Object.entries(LANGUAGES).map(([name, language]) => [
      'messaggi ' + name,
      text => {
        language.places(text);
        language.diagnose?.(text);
        explanation(language, text);
        language.summary?.(text);
      },
    ]),
  ),
};

for (const [name, read] of Object.entries(READERS))
  test('testo casuale: ' + name, () => {
    for (let k = 0; k < 400; k++) quiet(() => read(noise(1 + random(60))));
  });

test('testi costruiti per rallentare un lettore', () => {
  for (const [name, read] of Object.entries(READERS)) {
    for (const piece of [
      '(',
      '[',
      '{',
      '"',
      "'",
      '`',
      '\\',
      '*',
      '_',
      '$',
      '<',
      'a',
      'a ',
      ' ',
      '\t',
      '\n',
      '\\(',
      '[a](',
      '**a',
      '$a',
      '|a',
      'open(',
      'open((',
      '<a ',
      '&',
      '#',
      '- ',
      '1. ',
      '> ',
      'a:',
      '"\\',
      '/*',
      "'''",
      '"""',
      'a(',
      'times ',
      'Error: ',
      'at a(b:1)\n',
      'File "a", line 1\n',
    ]) {
      const text = piece.repeat(Math.floor(60000 / piece.length));
      const start = performance.now();
      quiet(() => read(text));
      const spent = performance.now() - start;
      assert.ok(
        spent < 2500,
        `${name}: ${JSON.stringify(piece)} × ${text.length / piece.length} in ${Math.round(spent)} ms`,
      );
    }
  }
});

test('macro e ripetizioni costruite per non finire', () => {
  const nasm = {
    ripetizioni: '%rep 1000000\nnop\n%endrep',
    annidate: '%rep 1000\n%rep 1000\nnop\n%endrep\n%endrep',
    tre: '%rep 100\n%rep 100\n%rep 100\ndb 1\n%endrep\n%endrep\n%endrep',
    ricorsiva: '%macro a 0\nb\nb\n%endmacro\n%macro b 0\na\na\n%endmacro\na',
    cresce: '%define x x x\nx',
    defCiclo: '%define a b\n%define b a\nmov rax, a',
    defCresce:
      Array.from({ length: 40 }, (_, i) => `%define a${i} a${i + 1} a${i + 1}`).join('\n') + '\nmov rax, a0',
    times: 'times 1000000000 db 0',
    resb: 'section .bss\nx resb 9999999999999',
    timesNop: 'times 100000000 nop',
    aperta: '%macro a 0\n'.repeat(20000),
    ifAperti: '%if 1\n'.repeat(50000),
    param: '%macro m 1\nm %1 %1\n%endmacro\nm a',
    assign: '%assign i 0\n%rep 100000\n%assign i i+1\n%endrep\nmov rax, i',
    att: 'movl ' + '('.repeat(100000) + '%eax',
    lunga: 'mov rax, ' + '1+'.repeat(100000) + '1',
    parentesi: 'mov rax, ' + '('.repeat(50000),
    stringa: 'db "' + '\\x41'.repeat(200000) + '"',
    commento: '/*'.repeat(100000),
    percento: '%'.repeat(200000),
  };
  const gnu = {
    rept: '.rept 100000000\nnop\n.endr',
    reptAnn: '.rept 10000\n.rept 10000\nnop\n.endr\n.endr',
    irp: '.irp a,' + '1,'.repeat(100000) + '\n.irp b,' + '1,'.repeat(1000) + '\n.byte \\a\n.endr\n.endr',
    ric: '.macro a\na\na\n.endm\na',
    space: '.data\n.space 99999999999',
    fill: '.data\n.fill 100000,8,1\n.fill 1000000000,8,1',
    align: '.data\n.align 60',
    set: '.equ a, b\n.equ b, a\nmov x0, #a',
    irpc: '.irpc c,' + 'a'.repeat(100000) + '\n.byte 1\n.endr',
    lab: '1:\nb 1b\n'.repeat(30000),
  };
  for (const [read, texts] of [
    [assemble, nasm],
    [assemble, gnu],
    [assembleArm, gnu],
    [assembleArm, nasm],
  ]) {
    for (const [name, text] of Object.entries(texts)) {
      const began = performance.now();
      const { errors } = read(text);
      assert.ok(errors.length, name);
      assert.doesNotMatch(errors[0].message, /call stack|undefined/, name);
      assert.ok(performance.now() - began < 3000, name);
    }
  }
});
test('archivi danneggiati o ostili', async () => {
  const good = new Uint8Array(
    await new Response(
      makeZip([
        ['a.py', new TextEncoder().encode('print(1)')],
        ['dati/b.csv', new Uint8Array(300)],
      ]),
    ).arrayBuffer(),
  );
  const files = await readArchive(good.slice().buffer);
  assert.deepEqual([...files.keys()], ['a.py', 'dati/b.csv']);
  for (let k = 0; k < 1500; k++) {
    const bytes = good.slice(0, random(4) ? good.length : random(good.length));
    for (let j = 0; j < 1 + random(6); j++) bytes[random(bytes.length)] = random(256);
    for (const read of [readArchive, async buffer => readZip(buffer)])
      try {
        await read(bytes.slice().buffer);
      } catch (error) {
        assert.ok(error instanceof Error);
        assert.ok(!/Maximum call|allocation/i.test(error.message), error.stack);
      }
  }
});

test('nomi di file che escono dal progetto o toccano gli oggetti', () => {
  const project = new Project({});
  for (const name of [
    '../a.py',
    '/a.py',
    'a/../../b',
    'a\\..\\b',
    'a\0b',
    'C:\\a',
    'a//b',
    '.',
    '..',
    '',
    'a/',
    '\u202etxt.exe',
    'x'.repeat(5000),
  ])
    assert.throws(() => project.write(name, new Uint8Array(1)), Error, JSON.stringify(name));
  for (const name of ['__proto__', 'constructor', 'toString', 'hasOwnProperty'])
    try {
      project.write(name, new Uint8Array(1));
    } catch {
      /* refused is fine as well */
    }
  assert.equal({}.polluted, undefined);
  assert.equal(typeof project.files.get, 'function');
  assert.equal(unitOf('__proto__'), '');
});

test('l’anteprima di un testo non produce elementi con attributi', () => {
  for (let k = 0; k < 1500; k++) {
    const out = markdownMarkup(noise(40));
    for (const [tag] of out.matchAll(/<[^>]*>/g))
      assert.match(
        tag,
        /^<\/?[a-z][a-z0-9]*(?: (?:class="[\w -]*"|scope="\w+"|xmlns="http:\/\/www\.w3\.org\/1998\/Math\/MathML"|display="\w+"|width="[\w.]+"|stretchy="\w+"|fence="\w+"))*\s*\/?>$/,
        tag,
      );
  }
});
