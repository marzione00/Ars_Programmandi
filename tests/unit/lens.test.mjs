// The models behind the views that go with an execution: bits, machine code, levels of the memory, requests to
// the operating system, and the parts of a lesson that belong to one language.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { represent, meaning } from '../../site/assets/lab/lens/bits.mjs';
import { Hierarchy, LEVELS } from '../../site/assets/lab/lens/levels.mjs';
import { ProgramCalls, MachineCalls, HOSTS } from '../../site/assets/lab/lens/calls.mjs';
import processor from '../../site/assets/lab/x86/processor.mjs';
import { Recording } from '../../site/assets/lab/trace/recording.mjs';
import { assemble } from '../../site/assets/lab/x86/assembler.mjs';
import { Machine } from '../../site/assets/lab/x86/machine.mjs';
import { forLanguage } from '../../site/assets/lab/lessons/lesson.mjs';
import { naming } from '../../site/assets/lab/engines/java/names.mjs';

test('I bit di un valore sono quelli che la macchina conserva', () => {
  const bits = (item, language = 'java') => {
    const { bits, size } = represent(item, language);
    return bits.toString(16).padStart(size / 4, '0');
  };
  assert.equal(bits({ text: '0.1', type: 'f64' }), '3fb999999999999a');
  assert.equal(bits({ text: '-5', type: 'i32' }), 'fffffffb');
  assert.equal(bits({ text: '0.1', type: 'f32' }), '3dcccccd');
  assert.equal(represent({ text: 'NA', type: 'i32' }, 'r').value, -2147483648n);
  assert.equal(represent({ text: '10000000000000000000000' }, 'python').kind, 'libero');
  const text = represent({ text: "'perché'" }, 'python');
  assert.deepEqual(text.characters.at(-1).bytes, [0xc3, 0xa9]);
  assert.ok(meaning(text).length);
  assert.equal(represent({ text: '[1, 2]', ref: 3 }, 'python'), null);
});
test('Il codice macchina è quello di NASM', () => {
  for (const [source, bytes] of JSON.parse(
    readFileSync(new URL('../fixtures/x86-bytes.json', import.meta.url), 'utf8'),
  ).istruzioni) {
    const { errors, instructions } = assemble('section .text\nglobal _start\n_start:\n' + source);
    assert.deepEqual(errors, [], source);
    assert.equal(
      instructions[0].fields
        .flatMap(([, list]) => list)
        .map(byte => byte.toString(16).padStart(2, '0'))
        .join(''),
      bytes,
      source,
    );
    assert.equal(Number(instructions[0].next - instructions[0].address), bytes.length / 2, source);
  }
});
test('Un dato mancante sale di livello e poi si trova vicino', () => {
  const memory = new Hierarchy();
  const level = address => memory.access({ address, size: 8 }).level;
  assert.equal(level(4096), 3);
  assert.equal(level(4104), 0, 'lo stesso blocco di 64 byte');
  assert.equal(level(4160), 3, 'il blocco seguente');
  for (let k = 2; k <= LEVELS[0].rows; k++) level(4096 + 64 * k);
  assert.equal(level(4096), 1, 'uscito da L1, ancora in L2');
  for (let k = 0; k < LEVELS[1].rows; k++) level(100000 * 64 + 64 * k);
  assert.equal(level(4096), 2, 'uscito da L2, ancora in L3');
  for (let k = 0; k < LEVELS[2].rows; k++) level(200000 * 64 + 64 * k);
  assert.equal(level(4096), 3, 'uscito da tutti');
  assert.equal(
    memory.total,
    memory.found.reduce((sum, n) => sum + n, 0),
  );
});
test('Un accesso a cavallo di due blocchi li richiede entrambi', () => {
  const memory = new Hierarchy();
  const { blocks } = memory.access({ address: 60, size: 8 });
  assert.equal(blocks.length, 2);
  assert.equal(memory.found[3], 2);
});
test('Un blocco modificato torna nella RAM quando lascia l’ultimo livello', () => {
  const memory = new Hierarchy();
  memory.access({ address: 0, size: 8, write: true });
  for (let k = 1; k <= 3 * LEVELS[2].rows; k++) memory.access({ address: 64 * k, size: 8 });
  assert.equal(memory.returned, 1);
});
test('Una tabella percorsa per colonne trova in L1 meno che per righe', () => {
  const share = order => {
    const memory = new Hierarchy();
    for (let i = 0; i < 32; i++)
      for (let j = 0; j < 32; j++) memory.access({ address: order(i, j) * 8, size: 8 });
    return memory.found[0] / memory.total;
  };
  assert.equal(
    share((i, j) => 32 * i + j),
    7 / 8,
  );
  assert.equal(
    share((i, j) => 32 * j + i),
    0,
  );
});

// A program of one line for each text that it writes.
const program = (source, outputs, more = {}) =>
  new Recording(
    {
      statements: source
        .split('\n')
        .map((line, k) => ['p', k + 1, 0, k + 1, line.length, 'Expr', [[], ''], []]),
      nodes: [],
      frames: [['programma', 'file', [], 0]],
      objects: [],
      before: { stack: [[1, 0]], heap: [], out: 0 },
      steps: outputs.map((text, k) => ({
        event: 'riga',
        at: k,
        values: [],
        stack: [[1, 0]],
        heap: [],
        out: outputs.slice(0, k + 1).join('').length,
        ...more[k],
      })),
      first: 0,
      pending: -1,
    },
    new Map([['p', source]]),
    outputs.join(''),
  );
const names = ({ events }) => events.map(({ type, name }) => name ?? type);
test('La libreria di Python aspetta la fine della riga, la macchina virtuale di Java no', () => {
  const source = 'print("a", end="")\nprint("b")\nx = 1';
  const at = (language, n, end = 'pronto') =>
    new ProgramCalls(language).at(program(source, ['a', 'b\n', '']), n, { status: n === 3 ? 'finito' : end });
  assert.deepEqual(names(at('python', 1)), ['attesa']);
  assert.equal(at('python', 1).waiting, 'a');
  assert.equal(at('python', 2).events[0].line, 'write(1, "ab\\n", 3) = 3');
  assert.deepEqual(names(at('python', 3)), ['exit_group']);
  assert.deepEqual(names(at('java', 1)), ['write']);
  assert.equal(at('java', 2).events[0].line, 'write(1, "b\\n", 2) = 2');
});
test('Un file resta aperto finché serve: il kernel riceve apertura, lettura, scrittura e chiusura', () => {
  // Each statement: its line, its last line and its kind.
  const file = (language, source, statements, more = {}) => {
    const recording = new Recording(
      {
        statements: statements.map(([line, end, kind]) => [
          'p',
          line,
          0,
          end,
          source.split('\n')[end - 1].length,
          kind,
          [[], ''],
          [],
        ]),
        nodes: [],
        frames: [['programma', language === 'python' ? 'file' : 'funzione', [], 0], ...(more.frames ?? [])],
        objects: [],
        before: { stack: [[1, 0]], heap: [], out: 0 },
        steps: statements.map((_, k) => ({
          event: 'riga',
          at: k,
          values: [],
          stack: [[1, more.at?.[k] ?? 0]],
          heap: [],
          out: 0,
          ...(more.error?.[k] ? { error: more.error[k] } : {}),
        })),
        first: 0,
        pending: -1,
      },
      new Map([['p', source]]),
      '',
    );
    const calls = new ProgramCalls(language);
    return statements.map((_, k) =>
      calls
        .at(recording, k + 1, { status: 'pronto' })
        .events.map(({ type, line = '' }) =>
          type === 'chiamata'
            ? /^\w+/.exec(line)[0] + (/= (-?\d+)/.exec(line) ? ' ' + /= (-?\d+)/.exec(line)[1] : '')
            : type,
        ),
    );
  };
  assert.deepEqual(
    file(
      'python',
      'with open("a.txt", "w") as f:\n    f.write("x")\nwith open("a.txt") as f:\n    a = f.readline()\n    b = f.readline()\nx = 1',
      [
        [1, 2, 'With'],
        [2, 2, 'Expr'],
        [3, 5, 'With'],
        [4, 4, 'Assign'],
        [5, 5, 'Assign'],
        [6, 6, 'Assign'],
      ],
    ),
    [['openat 3'], ['attesa', 'write', 'close 0'], ['openat 3'], ['read'], ['close 0'], ['niente']],
  );
  // In C++ the variable ends with its block; a file that does not exist is not an exception.
  const seen = [['programma', 'funzione', [['uscita', '', 0]], 0]];
  assert.deepEqual(
    file(
      'cpp',
      'std::ofstream uscita("a.txt");\nuscita << 1;\nuscita << 2 << std::endl;\nstd::ifstream g("b.txt");\ng >> x;',
      [
        [1, 1, 'Decl'],
        [2, 2, 'Expr'],
        [3, 3, 'Expr'],
        [4, 4, 'Decl'],
        [5, 5, 'Expr'],
      ],
      { frames: seen, at: [1, 1, 1, 0, 0] },
    ),
    [['openat 3'], ['attesa'], ['write'], ['openat -1', 'close 0'], ['niente']],
  );
  assert.deepEqual(
    file(
      'java',
      'Scanner s = new Scanner(new File("a.txt"));\nint n = s.nextInt();\ns.close();\nint k = new Scanner(System.in).nextInt();',
      [
        [1, 1, 'Decl'],
        [2, 2, 'Decl'],
        [3, 3, 'Expr'],
        [4, 4, 'Decl'],
      ],
    ),
    [['openat 3'], ['read'], ['close 0'], ['read']],
  );
  assert.deepEqual(
    file('python', 'f = open("b.txt")', [[1, 1, 'Assign']], { error: ['FileNotFoundError: manca'] }),
    [['openat -1', 'errore']],
  );
});
test('Il processo che nasce è l’interprete per uno script, il programma per C++', () => {
  const first = language =>
    new ProgramCalls(language).at(program('x', ['']), 0, { status: 'pronto' }).events.map(({ line }) => line);
  assert.deepEqual(first('python'), [
    'execve("python3", ["python3", "programma.py"], …) = 0',
    'openat(AT_FDCWD, "programma.py", O_RDONLY) = 3',
  ]);
  assert.deepEqual(first('cpp'), ['execve("./programma", ["./programma"], …) = 0']);
  assert.equal(HOSTS.processore.between, '');
});
test('Un’eccezione del linguaggio che nessuno raccoglie termina il processo con codice 1', () => {
  const { events } = new ProgramCalls('python').at(
    program('1/0', ['Traceback\nZeroDivisionError: division by zero\n'], {
      0: { error: 'ZeroDivisionError: division by zero' },
    }),
    1,
    { status: 'errore' },
  );
  assert.deepEqual(names({ events }), ['ZeroDivisionError', 'write', 'exit_group']);
  assert.equal(events[0].phase, 'nasce');
  assert.match(events[1].line, /^write\(2, /);
  assert.match(events[2].line, /^exit_group\(1\)/);
});
test('Un’eccezione del processore passa dal kernel', () => {
  const run = (code, steps) => {
    const machine = new Machine(assemble('section .text\nglobal _start\n_start:\n' + code));
    for (let k = 0; k < steps; k++) machine.step(true);
    return new MachineCalls(processor).at(machine).events[0];
  };
  const zero = run('mov rax, 1\ncqo\nmov rbx, 0\nidiv rbx', 4);
  assert.equal(zero.type, 'eccezione');
  assert.deepEqual([zero.vector, zero.number, zero.signal], ['#DE', 0, 'SIGFPE']);
  const lost = run('mov rax, [8]', 1);
  assert.deepEqual([lost.vector, lost.number, lost.signal], ['#PF', 14, 'SIGSEGV']);
  assert.equal(run('mov rax, 60\nmov rdi, 3\nsyscall', 3).line, 'exit(3) = ?');
  assert.equal(run('mov rax, 1', 1).type, 'niente');
});
test('Le parti di una lezione seguono il linguaggio', () => {
  const source = 'uno\n:::python r\ndue\n:::\n:::cpp\ntre\n:::\nquattro';
  assert.equal(forLanguage(source, 'python').replace(/\n+/g, ' ').trim(), 'uno due quattro');
  assert.equal(forLanguage(source, 'cpp').replace(/\n+/g, ' ').trim(), 'uno tre quattro');
});
test('Ogni lezione comune ha una versione per ciascun linguaggio, con i suoi esempi', () => {
  for (const path of ['calcolatore', 'sicurezza']) {
    const folder = new URL(`../../site/content/it/lessons/${path}/`, import.meta.url);
    for (const { file } of JSON.parse(readFileSync(new URL('indice.json', folder), 'utf8')))
      for (const id of ['python', 'cpp', 'java', 'r', 'assembly', 'arm']) {
        const text = forLanguage(readFileSync(new URL(file, folder), 'utf8'), id);
        assert.ok(!/^:::/m.test(text), file + ' ' + id);
        assert.ok(/^```esempio/m.test(text), file + ' ' + id + ': nessun esempio');
      }
  }
});
test('Le variabili di Java ritrovano il nome dal posto che occupano', () => {
  // A constant has no place; the name given by instanceof leaves its place at the end of the statement.
  const text =
    'class A {\n  static void m(Object o) {\n    final int K = 3;\n    int q = K;\n    if (o instanceof String s) {\n      System.out.println(s);\n    }\n    double t = q;\n    try {\n      int n = 1;\n    } catch (Error e) {\n      System.out.println(e);\n    }\n  }\n}\n';
  const rows = [
    [4, 0, 'istore_1', 1],
    [5, 0, 'aload_0', 0],
    [5, 0, 'astore_2', 2],
    [6, 0, 'aload_2', 2],
    [8, 0, 'iload_1', 1],
    [8, 0, 'dstore_2', 2],
    [10, 0, 'istore', 4],
    [11, 0, 'astore', 4],
    [12, 0, 'aload', 4],
  ];
  const [name] = naming(text, [['m', rows, true, [1]]]);
  assert.deepEqual(
    rows.map(([line, , , place]) => name(place, line)),
    ['q', 'o', 's', 's', 'q', 't', 'n', 'e', 'e'],
  );
});
