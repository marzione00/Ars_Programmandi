// The parts of the laboratories that work without a page: files, archives, lessons, checks, runs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { crc32, makeZip } from '../../site/assets/common/zip.mjs';
import { readArchive } from '../../site/assets/lab/project/archive.mjs';
import { Project, decode, encode, unitFiles, unitOf } from '../../site/assets/lab/project/project.mjs';
import { bare, highlight } from '../../site/assets/lab/page/highlight.mjs';
import { attributes, examples, readLesson, readCollection } from '../../site/assets/lab/lessons/lesson.mjs';
import { indexOf, written } from '../../tools/example_index.mjs';
import { evaluate, firstDifference, sameOutput } from '../../site/assets/lab/lessons/checks.mjs';
import { execute } from '../../site/assets/lab/engines/session.mjs';
import { explanation } from '../../site/assets/lab/page/output.mjs';
import { Wasi } from '../../site/assets/lab/engines/cpp/wasi.mjs';
import { LANGUAGES, languageOf, loadLanguage } from '../../site/assets/lab/languages/index.mjs';

import { place, read } from '../support/files.mjs';
const OTHERS = LANGUAGES.filter(({ id }) => id !== 'r').map(({ id }) => id);

test('a project keeps its tree valid and its lessons apart', () => {
  const project = new Project({ files: [['a.py', encode('1')]], open: ['a.py', 'manca.py'], active: 'a.py' });
  assert.deepEqual(project.open, ['a.py']);
  project.write('lezioni/01-x-1/programma.py', encode('2'));
  project.write('dati/x.csv', encode('3'));
  assert.equal(unitOf('lezioni/01-x-1/programma.py'), 'lezioni/01-x-1/');
  assert.equal(unitOf('dati/x.csv'), '');
  assert.deepEqual(
    unitFiles(project.files, 'a.py').map(([path]) => path),
    ['a.py', 'dati/x.csv'],
  );
  assert.deepEqual(
    unitFiles(project.files, 'lezioni/01-x-1/programma.py').map(([path]) => path),
    ['programma.py'],
  );
  for (const path of ['../fuori', '/assoluto', 'A.py', 'dati', 'a.py/b', 'con', 'x\u202ey'])
    assert.throws(() => project.write(path, encode('')), undefined, path);
  assert.throws(() => project.rename('a.py', 'dati/x.csv'));
  assert.ok(project.files.has('a.py'));
  assert.throws(() => project.rename('a.py', '../b'));
  assert.ok(project.files.has('a.py'));
  project.rename('a.py', 'b.py');
  assert.equal(project.active, 'b.py');
  assert.deepEqual(
    project.apply(
      'lezioni/01-x-1/',
      [
        ['uscita.txt', encode('4')],
        ['../../b.py', encode('5')],
      ],
      ['programma.py'],
    ).length,
    1,
  );
  assert.equal(decode(project.files.get('b.py')), '1');
  assert.ok(!project.files.has('lezioni/01-x-1/programma.py'));
  assert.equal(decode(Uint8Array.of(0xff, 0xfe)), null);
  assert.equal(decode(Uint8Array.of(65, 0)), null);
});

// A small writer of ordinary archives, with the variations found in the wild.
function archive(entries, { comment = '' } = {}) {
  const parts = [];
  const central = [];
  let offset = 0;
  for (const {
    name,
    data = Buffer.alloc(0),
    method = 8,
    flags = 0x800,
    crc = crc32(data),
    size = data.length,
    extra = Buffer.alloc(0),
  } of entries) {
    const label = Buffer.from(name);
    const packed = method === 8 ? deflateRawSync(data) : Buffer.from(data);
    const local = Buffer.alloc(30);
    const row = Buffer.alloc(46);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(flags | 8, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(label.length, 26);
    local.writeUInt16LE(extra.length, 28);
    row.writeUInt32LE(0x02014b50, 0);
    row.writeUInt16LE(flags | 8, 8);
    row.writeUInt16LE(method, 10);
    row.writeUInt32LE(crc, 16);
    row.writeUInt32LE(packed.length, 20);
    row.writeUInt32LE(size, 24);
    row.writeUInt16LE(label.length, 28);
    row.writeUInt32LE(offset, 42);
    parts.push(local, label, extra, packed);
    central.push(row, label);
    offset += 30 + label.length + extra.length + packed.length;
  }
  const end = Buffer.alloc(22);
  const table = Buffer.concat(central);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(table.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(comment.length, 20);
  const all = Buffer.concat([...parts, table, end, Buffer.from(comment)]);
  return all.buffer.slice(all.byteOffset, all.byteOffset + all.length);
}

test('archives of other programs are opened and those that lie are refused', async () => {
  const text = Buffer.from('print(1)\n'.repeat(400));
  const files = await readArchive(
    archive(
      [
        { name: 'compito/' },
        { name: 'compito/perché.py', data: text, extra: Buffer.alloc(9) },
        { name: 'compito/dati/a.txt', data: Buffer.from('x'), method: 0 },
        { name: '__MACOSX/compito/._a', data: Buffer.from('y') },
        { name: 'compito/.DS_Store', data: Buffer.from('z') },
      ],
      { comment: 'fatto altrove' },
    ),
  );
  assert.deepEqual([...files.keys()], ['perché.py', 'dati/a.txt']);
  assert.deepEqual(Buffer.from(files.get('perché.py')), text);
  const own = await readArchive(
    await makeZip([
      ['lezioni/01-a-1/x.py', encode('1')],
      ['lezioni/01-a-2/x.py', encode('2')],
    ]).arrayBuffer(),
  );
  assert.deepEqual([...own.keys()], ['lezioni/01-a-1/x.py', 'lezioni/01-a-2/x.py']);
  for (const [entries, message] of [
    [[{ name: '../fuori.py', data: text }], /nome non ammesso/],
    [[{ name: '/etc/x', data: text }], /nome non ammesso/],
    [[{ name: 'a.py', data: text, crc: 1 }], /leggibile/],
    [[{ name: 'a.py', data: text, size: 10 }], /leggibile/],
    [[{ name: 'a.py', data: text, size: 200 << 20 }], /96 MiB/],
    [[{ name: 'a.py', data: text, flags: 0x801 }], /password/],
    [[{ name: 'a.py', data: text, method: 12 }], /compressione/],
    [
      [
        { name: 'a', data: text },
        { name: 'a/b', data: text },
      ],
      /./,
    ],
    [[], /non contiene file/],
  ])
    await assert.rejects(readArchive(archive(entries)), message);
  await assert.rejects(
    readArchive(encode('non è uno zip, è soltanto un testo piuttosto lungo').buffer),
    /leggibile/,
  );
});

test('highlighting never changes the text and comments do not hide code from the rules', () => {
  for (const [grammar, code] of [
    ['python', "x = \"a # b\" # commento\nprint(f\"{x}\")\n'''lungo\n#'''\n"],
    ['cpp', 'int a = 1; // for\n/* while\n */ char c = \'"\'; auto s = "// no";\n'],
    ['java', 'String s = "/*"; // uno\nint x = 0x1F;\n'],
    ['assembly', 'mov rax, 1 ; for\n.giro: db "a;b", 10\n'],
  ]) {
    assert.equal(
      highlight(code, grammar)
        .map(([, text]) => text)
        .join(''),
      code,
    );
  }
  assert.doesNotMatch(bare('x = 1 # while\ns = "while"\n', 'python'), /while/);
  assert.match(bare('s = "# no"\nwhile x: pass\n', 'python'), /while/);
});

test('every lesson can be read and agrees with its index', async () => {
  const symbols = new Set(
    [...read('assets/images/symbols.svg').matchAll(/<symbol id="([\w-]+)"/g)].map(match => match[1]),
  );
  for (const id of OTHERS) {
    const language = await loadLanguage(id);
    const folder = `content/it/lessons/${id}/`;
    const index = JSON.parse(read(folder + 'indice.json'));
    assert.deepEqual(
      readdirSync(place(folder))
        .filter(name => name.endsWith('.md'))
        .sort(),
      index.map(({ file }) => file),
      id,
    );
    for (const { file, titolo, obiettivo, simbolo } of index) {
      const lesson = readLesson(read(folder + file), language, file.slice(0, -3));
      assert.equal(lesson.title, titolo);
      assert.ok(symbols.has(simbolo), file + ': ' + simbolo);
      assert.ok(obiettivo && examples(lesson).length > 1 && lesson.exercises.length, file);
      for (const exercise of lesson.exercises) {
        assert.match(exercise.id, /^[a-z0-9_]+$/);
        assert.ok(exercise.start && exercise.hints.length && exercise.wrong.length, file + ' ' + exercise.id);
      }
      assert.equal(new Set(lesson.exercises.map(({ id }) => id)).size, lesson.exercises.length);
    }
  }
  assert.throws(
    () => readLesson('---\ntitolo: X\n---\n```esempo\n1\n```\n', { id: 'python' }, 'x'),
    /Blocco sconosciuto/,
  );
  assert.throws(
    () => readLesson('---\ntitolo: X\n---\n```esempio\n1\n', { id: 'python' }, 'x'),
    /non chiuso/,
  );
  assert.deepEqual(attributes('ingresso="a \\"b\\"\\n" codice=3 avviso'), {
    ingresso: 'a "b"\n',
    codice: '3',
    avviso: true,
  });
});

test('every collection of examples can be read, agrees with its index and has something to show', async () => {
  const symbols = new Set(
    [...read('assets/images/symbols.svg').matchAll(/<symbol id="([\w-]+)"/g)].map(match => match[1]),
  );
  const folders = readdirSync(new URL('../../site/content/it/examples/', import.meta.url));
  assert.deepEqual(folders.sort(), ['arm', 'assembly', 'cpp', 'java', 'python', 'r']);
  for (const id of folders) {
    const language = id === 'r' ? { id } : await loadLanguage(id);
    const index = indexOf(id);
    const titles = [];
    assert.equal(
      read(`content/it/examples/${id}/indice.json`),
      written(index),
      id + ': node tools/example_index.mjs',
    );
    for (const { file, simbolo } of index) {
      assert.ok(symbols.has(simbolo), file + ': ' + simbolo);
      for (const item of readCollection(
        read(`content/it/examples/${id}/${file}`),
        language,
        file.slice(0, -3),
      ).items) {
        titles.push(item.title);
        assert.ok(
          item.text.length > 20 && item.text.length < 420,
          `${id} ${file} ${item.id}: ${item.text.length}`,
        );
        assert.ok(
          item.output ||
            item.registers ||
            item.attributes.errore ||
            /\b(?:plot|hist|boxplot|barplot|curve|pairs|image)\(/.test(item.code),
          `${id} ${file} ${item.id}: manca l’uscita`,
        );
        assert.ok(
          item.code.split('\n').every(line => line.length <= 170),
          `${id} ${file} ${item.id}: riga troppo lunga`,
        );
      }
    }
    assert.ok(titles.length >= 60, id);
  }
  assert.throws(
    () =>
      readCollection(
        '---\ntitolo: X\n---\n## Senza nome\nfrase\n\n```esempio\n1\n```\n',
        { id: 'python' },
        'x',
      ),
    /nome proprio/,
  );
  assert.throws(
    () =>
      readCollection(
        '---\ntitolo: X\n---\n## Due {#due}\nfrase\n\n```esempio\n1\n```\n```esempio\n2\n```\n',
        { id: 'python' },
        'x',
      ),
    /un solo programma/,
  );
});

test('a check compares outputs without fussing over spaces at the end', async () => {
  assert.ok(sameOutput('1\n2', '1  \n2\n\n'));
  assert.ok(!sameOutput('1 2', '12'));
  assert.deepEqual(firstDifference('a\nb', 'a\nc\n'), { line: 2, expected: 'b', actual: 'c' });
  const exercise = {
    rules: [{ forbid: /\bsum\(/, message: 'Senza sum.' }],
    checks: [
      { input: '1\n', output: '2' },
      { input: '5\n', output: '10' },
    ],
  };
  const seen = [];
  const answer = outputs =>
    evaluate({
      exercise,
      entry: 'p.py',
      grammar: 'python',
      files: [['p.py', encode('x = 1')]],
      run: async request => {
        seen.push(request);
        return { status: 'ok', output: outputs[request.input.trim()], exit: 0, build: 'compilato' };
      },
    });
  assert.equal((await answer({ 1: '2\n', 5: '10\n' })).passed, true);
  assert.equal(seen[1].build, 'compilato');
  assert.ok(seen.every(({ closed }) => closed));
  const wrong = await answer({ 1: '2\n', 5: '11\n' });
  assert.equal(wrong.passed, false);
  assert.equal(wrong.check.input, '5\n');
  const refused = await evaluate({
    exercise,
    entry: 'p.py',
    grammar: 'python',
    files: [['p.py', encode('sum([1])')]],
    run: () => assert.fail('non va eseguito'),
  });
  assert.equal(refused.message, 'Senza sum.');
});

test('a program that asks for a value starts again without repeating what is on the screen', async () => {
  const requests = [];
  const engine = {
    run: async (request, { output }) => {
      requests.push(request);
      const lines = request.input.split('\n').filter(Boolean);
      output('out', 'nome? ');
      if (!lines.length)
        return request.closed ? { status: 'error' } : { status: 'input', tape: 'nastro', build: 'b' };
      output('out', 'ciao ');
      output('out', lines[0] + '\n');
      return { status: 'ok', exit: 0 };
    },
  };
  let shown = '';
  const result = await execute(
    engine,
    { files: [] },
    {
      output: (stream, text) => {
        shown += text;
      },
      ask: async () => 'Ada',
    },
  );
  assert.equal(shown, 'nome? ciao Ada\n');
  assert.equal(result.status, 'ok');
  assert.equal(requests[1].tape, 'nastro');
  assert.equal(requests[1].build, 'b');
  assert.equal((await execute(engine, { files: [] }, { ask: async () => undefined })).status, 'stopped');
  assert.equal((await execute(engine, { files: [] }, { ask: async () => null })).status, 'error');
});

test('files seen by a C++ program stay inside the project', () => {
  const files = new Map([['dati/a.txt', encode('ciao')]]);
  const wasi = new Wasi({ files });
  wasi.memory = { buffer: new ArrayBuffer(4096) };
  const put = text => {
    wasi.bytes(100, text.length).set(encode(text));
    return [100, text.length];
  };
  assert.equal(wasi.path(3, ...put('dati/./a.txt')), 'dati/a.txt');
  assert.equal(wasi.path(3, ...put('dati/../dati/a.txt')), 'dati/a.txt');
  assert.equal(wasi.path(3, ...put('../segreto')), null);
  assert.equal(wasi.path(3, ...put('dati/../../x')), null);
  assert.equal(wasi.path(1, ...put('a')), null);
});

test('known messages are explained and lead to the line', async () => {
  for (const [id, text, title, line] of [
    [
      'python',
      'Traceback (most recent call last):\n  File "programma.py", line 3, in <module>\nNameError: name \'x\' is not defined',
      /Nome sconosciuto/,
      3,
    ],
    ['cpp', "main.cpp:4:7: error: use of undeclared identifier 'cout'", /std::/, 4],
    [
      'java',
      'Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3\n\tat Main.main(Main.java:5)',
      /Indice/,
      5,
    ],
    ['r', 'programma.R:2:1: unexpected symbol\n1: x <- c(1, 2\n2: print\n   ^', /Manca un segno/, 2],
  ]) {
    const language = await loadLanguage(id);
    assert.match(explanation(language, text).title, title);
    assert.equal(language.places(text)[0].line, line);
  }
  assert.equal(languageOf('r').name, 'R');
  assert.equal(languageOf('__proto__'), null);
});

test('the pages of the laboratories keep a strict policy and no executable text', () => {
  const policy = path =>
    Object.fromEntries(
      /Content-Security-Policy" content="([^"]+)"/
        .exec(read(path))[1]
        .split(';')
        .map(part => part.trim().split(/\s+/))
        .map(([name, ...values]) => [name, values.join(' ')]),
    );
  const lab = policy('lab.html');
  const entry = policy('index.html');
  assert.deepEqual(policy('crediti.html'), entry);
  assert.equal(lab['default-src'], "'none'");
  assert.equal(lab['script-src'], "'self' 'wasm-unsafe-eval'");
  assert.equal(lab['style-src'], "'self'");
  assert.equal(lab['connect-src'], "'self' https://cdn.jsdelivr.net/pyodide/v314.0.8/full/");
  assert.equal(lab['worker-src'], "'self' blob:");
  assert.equal(entry['script-src'], "'self'");
  assert.equal(entry['connect-src'], "'self'");
  const own = readdirSync(new URL('../../site/assets/', import.meta.url), { recursive: true })
    .filter(name => /^(?:lab|home|common)\/.*\.m?js$/.test(name))
    .map(name => 'assets/' + name)
    // The two that write the markup of the bench, and the guard that decides which markup is accepted.
    .filter(name => !/\/(?:guard\.js|markdown\.mjs|math\.mjs)$/.test(name));
  for (const path of own)
    assert.doesNotMatch(
      read(path).replace(/^\s*\/\/.*$/gm, ''),
      /\b(?:innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|srcdoc)\b|document\.write|(?<![:.\w'"`])eval\s*\(|new\s+Function\b|javascript:/,
      path,
    );
  for (const path of ['index.html', 'lab.html', 'crediti.html'])
    assert.doesNotMatch(read(path), /\son\w+=|<script(?![^>]*\bsrc=)|\sstyle=/, path);
});

test('the shell of the service worker holds every module that its modules import', () => {
  const worker = read('sw.js');
  const shell = new RegExp(/const SHELL =\s*\/(.+)\/;/.exec(worker)[1]);
  const listed = [...worker.matchAll(/^ {2}'([^']+)': '/gm)]
    .map(match => match[1])
    .filter(path => shell.test(path));
  assert.ok(listed.includes('r.html') && listed.includes('assets/bench/main.mjs'));
  for (const path of listed) {
    if (path.endsWith('.mjs'))
      for (const [, name] of read(path).matchAll(/^(?:import|\}) .*?from '(\.[^']+)'/gm)) {
        const target = new URL(name, new URL(path, 'file:///')).pathname.slice(1);
        assert.ok(listed.includes(target), path + ' → ' + target);
      }
  }
});

test('the project has one name, one author and one licence', () => {
  for (const path of ['index.html', 'r.html', 'lab.html', 'aggiorna.html', 'manifest.webmanifest']) {
    const text = read(path);
    assert.match(text, /Ars Programmandi|Ars <strong>Programmandi/, path);
    assert.doesNotMatch(text, /GeoStat|Lab_Geo|Lab_R|R Workbench|SCIENTIFIC WORKBENCH/, path);
  }
  for (const path of ['index.html', 'r.html', 'lab.html', 'crediti.html'])
    assert.ok(
      read(path).includes('<link rel="license" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">'),
      path,
    );
  for (const path of ['index.html', 'r.html']) assert.ok(read(path).includes('href="crediti.html"'), path);
  assert.match(read('LICENSE'), /^Attribution-NonCommercial-ShareAlike 4\.0 International\n/);
  for (const path of ['docs/licenza.md', 'README.md', 'docs/componenti-di-terzi.md', 'crediti.html'])
    assert.match(read(path), /CC BY-NC-SA 4\.0/, path);
  // The messages for the reader carry the new name; the formats of the files already saved keep theirs.
  for (const folder of ['bench', 'common'])
    for (const name of readdirSync(place(`assets/${folder}/`)).filter(name => /\.m?js$/.test(name)))
      assert.doesNotMatch(read(`assets/${folder}/${name}`), /Lab_R[:. ]|GeoStat Lab/, name);
  assert.match(read('assets/bench/checks.mjs'), /m\.format !== 'Lab_R'/);
});
