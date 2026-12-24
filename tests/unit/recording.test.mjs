// The recording of an execution and the commands that move along it, with an engine that is only pretended.
import { readFileSync, readdirSync } from 'node:fs';
import { SITE, read, withFiles } from '../support/files.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Recorder, Recording } from '../../site/assets/lab/trace/recording.mjs';
import { Tale } from '../../site/assets/lab/trace/tale.mjs';
import { VOICES } from '../../site/assets/lab/trace/voice.mjs';

const SOURCE = 'x = 1\nx = x + 1\nv = [x]\nw = v\nw.append(5)\nprint(v)\n';
const encode = text => new TextEncoder().encode(text);
// What the engine of Python records for that program, written by hand.
const frame = (...vars) => ['programma', 'file', vars, 0];
const DATA = {
  statements: [1, 2, 3, 4, 5, 6].map((line, i) => [
    'programma.py',
    line,
    0,
    line,
    SOURCE.split('\n')[i].length,
    i > 3 ? 'Expr' : 'Assign',
    [[['x'], ['x'], ['v'], ['w'], [], []][i], null],
    [],
  ]),
  nodes: [
    [1, 2, 4, 2, 9, 'BinOp', null],
    [1, 2, 4, 2, 5, 'Name', null],
    [2, 3, 5, 3, 6, 'Name', null],
    [3, 4, 4, 4, 5, 'Name', null],
    [4, 5, 0, 5, 11, 'Call', null],
    [4, 5, 0, 5, 1, 'Name', null],
    [5, 6, 0, 6, 8, 'Call', null],
    [5, 6, 6, 6, 7, 'Name', null],
  ],
  frames: [
    frame(),
    frame(['x', '1', 0]),
    frame(['x', '2', 0]),
    frame(['x', '2', 0], ['v', '[2]', 2]),
    frame(['x', '2', 0], ['v', '[2]', 2], ['w', '[2]', 2]),
    frame(['x', '2', 0], ['v', '[2, 5]', 2], ['w', '[2, 5]', 2]),
  ],
  objects: [
    ['sequenza', 'lista', 1, [['0', '2', 0]]],
    [
      'sequenza',
      'lista',
      2,
      [
        ['0', '2', 0],
        ['1', '5', 0],
      ],
    ],
  ],
  first: 0,
  before: { stack: [[1, 0]], hidden: 0, heap: [], out: 0 },
  pending: -1,
  steps: [
    [0, [], 1],
    [
      1,
      [
        [1, '1', 0],
        [0, '2', 0],
      ],
      2,
    ],
    [2, [[2, '2', 0]], 3, 0],
    [3, [[3, '[2]', 2]], 4, 0],
    [
      4,
      [
        [5, '[2]', 2],
        [4, 'None', 0],
      ],
      5,
      1,
    ],
    [
      5,
      [
        [7, '[2, 5]', 2],
        [6, 'None', 0],
      ],
      5,
      1,
      7,
    ],
  ].map(([at, values, at2, object, out = 0]) => ({
    event: 'riga',
    at,
    values,
    stack: [[1, at2]],
    hidden: 0,
    heap: object === undefined ? [] : [[2, object]],
    out,
  })),
};
const files = [['programma.py', encode(SOURCE)]];

test('the narration names values, shared objects and what is printed', () => {
  const recording = new Recording(DATA, new Map([['programma.py', SOURCE]]), '[2, 5]\n');
  const tale = new Tale(recording, VOICES.python);
  const told = n => tale.scenes(n).map(({ phase, text }) => phase + ': ' + text);
  assert.deepEqual(told(1), ['Assegna: Nasce x con il valore 1.']);
  assert.deepEqual(told(2), [
    'Legge: Legge x, che vale 1.',
    'Valuta: 1 + 1 dà 2.',
    'Assegna: x passa da 1 a 2.',
  ]);
  assert.deepEqual(told(3).slice(1), [
    'Crea: Nasce in memoria una lista con un elemento.',
    'Assegna: v indica la nuova lista.',
  ]);
  assert.match(told(4).at(-1), /^Assegna: w indica la lista: lo stesso oggetto di v\.$/);
  assert.match(told(5).at(-1), /in posizione 1 entra 5\. La modifica si vede da v e w/);
  assert.equal(told(6).at(-1), 'Stampa: Sullo schermo compare: [2, 5]');
  assert.deepEqual(tale.scenes(0), []);
});

test('a recording that is not well formed gives an empty state instead of an error', () => {
  for (const data of [
    {},
    { steps: [{}], before: { stack: [[1, 99]], heap: 'no' } },
    {
      statements: [[null]],
      nodes: [[]],
      frames: [[]],
      steps: [{ at: 7, values: [[3, 'x', 0]], stack: [[1, 0]] }],
      before: null,
    },
  ]) {
    const recording = new Recording(data, new Map());
    const tale = new Tale(recording, VOICES.python);
    for (let n = recording.first; n <= recording.last; n++) {
      assert.ok(recording.state(n));
      assert.ok(Array.isArray(tale.scenes(n)));
    }
  }
});

// An engine that asks for a value after the second step and stops recording every four steps.
function pretended({ asks = false, limit = Infinity } = {}) {
  const calls = [];
  return {
    calls,
    stop() {},
    async trace({ input = '', first, stops }, { output }) {
      calls.push({ input, first, stops });
      const wait = asks && !input;
      const end = Math.min(first + limit, 6);
      const last = wait ? 2 : end;
      const from = Math.min(first, last);
      if (!wait && last === 6) output('out', '[2, 5]\n');
      return {
        status: wait ? 'input' : last < 6 ? 'oltre' : 'ok',
        exit: 0,
        tape: { clock: [], random: [] },
        recording: {
          ...DATA,
          first: from,
          before: from ? DATA.steps[from - 1] : DATA.before,
          steps: DATA.steps.slice(from, last),
          pending: last < 6 ? last : -1,
        },
      };
    },
  };
}
const open = async (engine, options) => {
  const recorder = new Recorder(engine);
  let text = '';
  const loaded = await recorder.load(
    { files, entry: 'programma.py', input: '' },
    {
      output: (stream, part) => {
        text += part;
      },
    },
    options,
  );
  assert.equal(loaded.status, 'pronto');
  return Object.assign(recorder, { shown: () => text });
};

test('the text appears when the program gets there, once, and the steps can be crossed in both directions', async () => {
  const recorder = await open(pretended());
  assert.equal(recorder.machine.steps, 0);
  assert.equal(recorder.machine.instruction.line, 1);
  assert.equal(recorder.back(), false);
  for (let n = 1; n < 6; n++) assert.equal(await recorder.step(), 'pronto');
  assert.equal(recorder.shown(), '');
  assert.equal(await recorder.step(), 'finito');
  assert.equal(recorder.shown(), '[2, 5]\n');
  assert.equal(recorder.seek(2), 'pronto');
  assert.equal(recorder.machine.instruction.line, 3);
  assert.equal(recorder.seek(99), 'finito');
  assert.equal(recorder.shown(), '[2, 5]\n');
});

test('a question stops the recording, and the answer continues it from the same step', async () => {
  const engine = pretended({ asks: true });
  const recorder = await open(engine);
  await recorder.step();
  assert.equal(await recorder.step(), 'ingresso');
  assert.equal(await recorder.step(), 'ingresso');
  await recorder.type('3\n');
  assert.equal(recorder.machine.steps, 2);
  assert.equal(recorder.machine.status, 'pronto');
  assert.equal(engine.calls.at(-1).input, '3\n');
  assert.equal(await recorder.step(), 'pronto');
  assert.equal(recorder.machine.steps, 3);
});

test('breakpoints stop on the next line with a statement, and a long program is recorded again further on', async () => {
  const engine = pretended({ limit: 4 });
  const recorder = await open(engine);
  recorder.breakpoints = [['programma.py', 3]];
  assert.equal(await recorder.resume({ fresh: true }), 'pausa');
  assert.equal(recorder.machine.instruction.line, 3);
  recorder.breakpoints = [];
  while (recorder.machine.steps < 4) await recorder.step();
  assert.equal(engine.calls.length, 1);
  assert.equal(await recorder.step(), 'pronto');
  assert.equal(engine.calls.length, 2);
  assert.equal(recorder.machine.steps, 5);
  assert.equal(engine.calls[1].first, 2);
  assert.ok(recorder.recording.last > 4, 'la nuova registrazione arriva più avanti');
  assert.equal(recorder.back(), true);
  assert.equal(recorder.machine.steps, 4);
  assert.equal(await recorder.resume(), 'finito');
});

// C++: what observe.h writes, by hand, for int x, a pointer to it, a vector and a block of the heap.
import { State, typeName } from '../../site/assets/lab/engines/cpp/state.mjs';
import { Steps } from '../../site/assets/lab/engines/steps.mjs';
const STATEMENTS = [
  ['main.cpp', 2, 0, 2, 5, 'Decl', [['x'], 'x']],
  ['main.cpp', 3, 0, 3, 5, 'Assign', [['x'], null]],
];
const reader = () =>
  new State({ statements: STATEMENTS, writes: [['x'], ['x']], enums: { Colore: { 0: 'ROSSO' } } });
const raw = (names, heap = []) => ({ calls: [[1, 'main()', 0, names]], depth: 1, globals: [], heap });

test('an address becomes the variable, the element or the block that is there', () => {
  const vector = {
    c: 'std::vector<int>',
    k: 'sequenza',
    n: 3,
    z: 4,
    room: 4,
    i: [
      [0, 2000, { t: '7' }],
      [0, 2004, { t: '9' }],
      [0, 2008, { t: '8' }],
    ],
  };
  const state = reader().read(
    raw(
      [
        ['x', 1000, 4, 0, { t: '5' }],
        ['p', 1004, 4, 0, { p: 1000, z: 4 }],
        ['v', 1008, 12, 0, vector],
        ['q', 1020, 4, 0, { p: 2004, z: 4 }],
        ['h', 1024, 4, 0, { p: 3000, z: 4 }],
        ['r', 1000, 4, 1, { t: '5' }],
        ['via', 1028, 4, 0, { p: 4000, z: 4 }],
        ['c', 1032, 4, 0, { e: 'Colore', t: '0' }],
      ],
      [[3000, 4, { t: '1' }]],
    ),
    -1,
  );
  const row = Object.fromEntries(state.stack[0].vars.map(item => [item[0], item]));
  const [heap, sequence] = state.heap;
  assert.deepEqual(row.p, ['p', '0x3e8', 0, { at: 1004, to: [1, 'x'] }]);
  assert.deepEqual(row.q, ['q', '0x7d4', sequence.id, { at: 1020, part: 1 }]);
  assert.equal(sequence.where, 'posto per 4');
  assert.deepEqual(row.h.slice(1), ['0xbb8', heap.id, { at: 1024 }]);
  assert.equal(heap.where, 'nello heap');
  assert.deepEqual(row.r.slice(1), ['5', 0, { at: 1000, alias: true, to: [1, 'x'] }]);
  assert.deepEqual(row.via, ['via', '0xfa0', 0, { at: 1028 }]);
  assert.equal(row.c[1], 'Colore::ROSSO');
  assert.equal(
    typeName(
      'std::__2::map<std::string, int, std::less<std::string>, std::allocator<std::pair<const std::string, int>>>',
    ),
    'map<string, int>',
  );
});

test('a variable without a value is unknown until something writes in it', () => {
  const state = reader();
  const text = last => state.read(raw([['x', 1000, 4, 0, { t: '0' }]]), last).stack[0].vars[0][1];
  assert.equal(text(0), '?');
  assert.equal(text(-1), '?');
  assert.equal(text(1), '0');
  assert.equal(text(-1), '0');
});

test('the recording of a compiled program starts and stops where it is asked to', () => {
  const empty = { stack: [], hidden: 0, heap: [] };
  const run = (options, events = 30) => {
    const steps = new Steps({ statements: STATEMENTS, written: () => 0, ...options });
    for (let i = 0; i < events && !steps.over; i++) {
      if (steps.wants(0, i % 2)) steps.state(empty);
      steps.begins('riga', i % 2);
    }
    return steps;
  };
  const all = run({});
  assert.equal(all.first, 0);
  assert.equal(all.steps.length, 29);
  const later = run({ first: 10 });
  assert.equal(later.first, 10);
  assert.equal(later.steps.length, 19);
  assert.equal(run({ first: 4, stops: [['main.cpp', 3]] }).first, 5);
  assert.equal(run({ stops: [['main.cpp', 1]] }).first, 0);
  const long = run({}, 5000);
  assert.equal(long.over, 'oltre');
  assert.equal(long.steps.length, 2000);
  const report = all.report({ nodes: [], changes: [] });
  assert.equal(report.frames.length + report.objects.length, 0);
  assert.equal(report.steps.length, 29);
});

import { ScriptRecording } from '../../site/assets/lab/trace/r.mjs';
// tests/fixtures/script-r.json was recorded by assets/lab/engines/r/observe.R in the engine of the laboratory.
const script = () => JSON.parse(readFileSync(new URL('../fixtures/script-r.json', import.meta.url), 'utf8'));
const told = (recording, n) => recording.tale().scenes(n);

test('a script of R is told with its vectors, its copies and its lazy arguments', () => {
  const { source, data } = script();
  const recording = new ScriptRecording(data, source);
  const phases = n => told(recording, n).map(({ phase }) => phase);
  const words = n =>
    told(recording, n)
      .map(({ text }) => text)
      .join(' ');
  assert.equal(recording.last, 20);
  assert.equal(recording.bench, true);
  assert.deepEqual(phases(2), ['Legge', 'Valuta', 'Ricicla', 'Valuta', 'Crea', 'Assegna', 'Stampa']);
  assert.match(words(2), /c\(1, 0\) ha 2 elementi, sqrt\(x\) ne ha 3/);
  assert.match(words(2), /2 \+ 1 dà 3/);
  assert.match(words(3), /lo stesso di x/);
  assert.match(words(5), /R ne fa una copia per y, e x resta com’era/);
  assert.match(words(8), /k ancora da calcolare/);
  assert.match(words(12), /R calcola ora l’argomento k: vale 5/);
  assert.match(words(14), /R esegue list\(nome = "Forlì"/);
  assert.match(words(16), /nella riga 2 cambia b/);
  assert.match(words(19), /Errore: mai/);
  assert.deepEqual(phases(20), ['Errore']);
  // Equal frames and equal objects are kept once, so that the drawing knows what has not changed.
  assert.equal(recording.state(2).heap.get(2).items, recording.state(3).heap.get(2).items);
});

test('the bench has the operands, the elements that R repeats and those that a filter leaves out', () => {
  const { source, data } = script();
  const recording = new ScriptRecording(data, source);
  const [recycled] = told(recording, 2).filter(({ phase }) => phase === 'Ricicla');
  const filter = told(recording, 11).find(({ phase }) => phase === 'Filtra');
  assert.deepEqual(recycled.bench.rows[1].cells, [{ text: '1' }, { text: '0' }, { text: '1', ghost: true }]);
  assert.equal(recycled.bench.result.cells.length, 0);
  assert.deepEqual(
    filter.bench.rows.map(({ cells }) => cells[0].out),
    [false, false],
  );
  assert.equal(filter.bench.sign, '[ ]');
});

test('a branch without braces is found in the text of its if, and expressions keep the writing of the script', () => {
  const { source, data } = script();
  const recording = new ScriptRecording(data, source);
  const branch = recording.statement(recording.step(5).at);
  assert.equal(recording.source(branch), 'y[2] <- 0');
  assert.equal(branch.line, 4);
  assert.equal(
    recording.written('sqrt(x)+c(1,0)', recording.statement(recording.step(2).at)),
    'sqrt(x) + c(1, 0)',
  );
  assert.equal(recording.written('altro(1)', branch), 'altro(1)');
});

test('data that is not a recording gives an empty one', () => {
  for (const data of [
    {},
    { events: [{}], statements: 'x', output: 7 },
    {
      events: [
        {},
        { at: 'a', event: 3, reads: {}, sums: [null, { a: [null] }], state: { stack: 'x', heap: null } },
      ],
    },
  ]) {
    const recording = new ScriptRecording(data, 'x');
    for (let n = 0; n <= recording.last; n++) told(recording, n);
    assert.equal(recording.state(0).stack.length, 0);
  }
});

import {
  instrument,
  Watcher as JavaWatcher,
  unfollowable,
} from '../../site/assets/lab/engines/java/trace.mjs';
import { gently, halfway } from '../../site/assets/lab/engines/gently.mjs';
import { namesInBytes } from '../../site/assets/lab/engines/java/runtime.mjs';
import { plainTypes } from '../../site/assets/lab/engines/java/tree.mjs';
import { MORE } from '../../site/assets/lab/engines/java/transform.mjs';
import { ON_REQUEST, SUPPORT, loadSupport, requested } from '../../site/assets/lab/engines/java/support.mjs';
import {
  CLASSES,
  PAUSE,
  THREADS,
  borrowed,
  libraryFor,
  loadLibrary,
} from '../../site/assets/lab/engines/java/library.mjs';
const JAVA = `class Punto { int x; static int quanti = 0; Punto(int x) { this.x = x; quanti++; } int doppio() { return x * 2; } }
public class Main {
  public static void main(String[] args) {
    Punto p = new Punto(3); int s = 0;
    for (int i = 0; i < 2; i++) s += p.doppio();
    if (s > 5) System.out.println("è " + s);
  }
}
`;

test('Java: types inside other types do not hide the statements', () => {
  const source = `import java.util.*;
class Nodo<T extends Comparable<T>> { T valore; Nodo<T> prossimo; }
public class Main {
    static <K, V extends List<K>> Map<K, V> vuota(Map<K, List<V>> altra) { return new HashMap<>(); }
    public static void main(String[] args) {
        Map<String, List<Integer>> voti = new TreeMap<>();
        for (Map.Entry<String, List<Integer>> voce : voti.entrySet()) System.out.println(voce);
        int x = 8 >> 1;
        boolean b = x < 3 && x >> 1 > 0;
    }
}
`;
  assert.equal(plainTypes(source).length, source.length);
  for (const kept of ['8 >> 1', 'x < 3 && x >> 1 > 0', 'Nodo<T> prossimo'])
    assert.ok(plainTypes(source).includes(kept), kept);
  const program = instrument(new Map([['Main.java', source]]), { main: 'Main' });
  const text = program.files.get('Main.java');
  assert.equal(
    text
      .replace(/labtrace\.LabTrace\.s\(\d+\);/g, '')
      .split('\n')[5]
      .trim(),
    'Map<String, List<Integer>> voti = labtrace.LabTrace.v(1,new TreeMap<>());labtrace.LabTrace.l(1,voti);',
    text,
  );
  assert.equal(program.statements.filter(([, line]) => line === 6).length, 1);
});
test('the calls that follow a Java program go between its characters, without moving its lines', () => {
  const program = instrument(new Map([['Main.java', JAVA]]), { main: 'Main' });
  const text = program.files.get('Main.java');
  assert.equal(text.split('\n').length, JAVA.split('\n').length);
  // Without what has been added, the program is the one of before.
  assert.match(text, /labtrace\.LabTrace\.g\(\d+\),labtrace\.LabTrace\.u\(\d+,i\+\+,i\)/);
  assert.match(text, /class Punto {2}implements labtrace\.LabShown/);
  assert.match(text, /super\.lab\$show|lab\$show\(\)\{labtrace\.LabTrace\.f\("x",this\.x\);\}/);
  const plain = instrument(new Map([['Main.java', JAVA]]), { main: 'Main', expressions: false }).files.get(
    'Main.java',
  );
  assert.doesNotMatch(plain, /LabTrace\.v\((?!\d+,true)/);
  const kinds = program.statements.map(([, line, column, , , kind, [names]]) => [
    line,
    column,
    kind,
    names.join(),
  ]);
  for (const wanted of [
    [4, 4, 'Decl', 'p'],
    [5, 4, 'For', 'i'],
    [5, 32, 'AugAssign', 's'],
    [6, 4, 'If', ''],
    [6, 15, 'Expr', ''],
  ])
    assert.ok(
      kinds.some(item => JSON.stringify(item) === JSON.stringify(wanted)),
      JSON.stringify(wanted) + JSON.stringify(kinds),
    );
  assert.deepEqual(
    program.methods.map(({ name }) => name),
    ['new Punto()', 'Punto.doppio()', 'main()'],
  );
  assert.equal(program.main, 2);
  // Accented letters count as one column, and every node lies in its statement.
  const lines = JAVA.split('\n');
  const said = ([, line, from, , to]) => [...lines[line - 1]].slice(from, to).join('');
  assert.ok(program.nodes.some(node => said(node) === '"è " + s'));
  assert.ok(program.nodes.some(node => said(node) === 'p.doppio()'));
});

test('programs that use the names of the laboratory are not followed, and the messages of the others become a recording', () => {
  assert.match(unfollowable('int lab$x;'), /riservati/);
  assert.equal(unfollowable(JAVA), '');
  const program = instrument(new Map([['Main.java', JAVA]]), { main: 'Main' });
  const watcher = new JavaWatcher(program, { written: () => 0, empty: () => true });
  const decl = program.statements.findIndex(([, line, , , , kind]) => line === 4 && kind === 'Decl');
  const p = program.methods[2].names.indexOf('p');
  assert.equal(watcher.answer('piano').split('\n').length, 9);
  assert.equal(watcher.answer('vuoto'), 'si');
  const state = vars => ({
    stack: [[1, 2, vars, 0]],
    hidden: 0,
    heap: vars.length ? [[7, 'campi', 'Punto', 1, [['x', '3', 0]]]] : [],
  });
  watcher.receive(
    JSON.stringify([
      ['F', 0],
      ['S', state([])],
      ['B', 's', decl],
    ]),
  );
  watcher.receive(
    JSON.stringify([
      ['V', 0, 'Punto', 7],
      ['S', state([[p, 'Punto', 7]])],
      ['B', 's', decl + 1],
      ['E', 'java.lang.RuntimeException: x'],
    ]),
  );
  watcher.finish('fermo');
  const recording = new Recording(watcher.report(), new Map([['Main.java', JAVA]]));
  const told = new Tale(recording, VOICES.java);
  assert.equal(recording.last, 2);
  assert.deepEqual(recording.state(1).stack[0].vars[0].label, 'p');
  assert.match(
    told
      .scenes(1)
      .map(({ text }) => text)
      .join(' '),
    /Nello heap nasce un oggetto Punto\. p riceve un riferimento al nuovo oggetto Punto\./,
  );
  assert.match(
    told
      .scenes(2)
      .map(({ text }) => text)
      .join(' '),
    /Viene lanciata RuntimeException: x/,
  );
});

test('forms of Java that the small parser does not know keep their statements, and what is added stays outside', () => {
  const made = code => instrument(new Map([['Main.java', code]]), { main: 'Main' });
  const plain = text => text.replace(/labtrace\.LabTrace\./g, '§');
  const inside = body =>
    plain(
      made(
        `class Main{static int f(int n){return n;}\npublic static void main(String[] a){\n${body}\n}}`,
      ).files.get('Main.java'),
    )
      .split('\n')
      .slice(2, -1)
      .join('\n');
  assert.match(
    inside('int[][][] m=new int[f(2)][f(3)][];int k=1;'),
    /int\[\]\[\]\[\] m=§v\(\d+,new int\[§v\(\d+,f\(2\)\)\]\[f\(3\)\]\[\]\);§l\(1,m\);§s\(\d+\);int k=1;§l\(2,k\);/,
  );
  assert.match(
    inside('final int to=3,with=to;int[][][] t={{{1,to},{}},{{2}}};'),
    /§l\(1,to\);§l\(2,with\);.*§l\(3,t\);/,
  );
  // The condition of a loop is always computed: a variable that receives a value there can be used after it.
  assert.match(
    inside('String r;while((r=next())!=null&&r.length()>1)f(1);f(r.length());'),
    /while\(\(§n\(\d+\)\|\(§v\(\d+,\(§l\(1,r=§v\(\d+,next\(\)\)\)\)!=null\)\)\)&&§v\(/,
  );
  assert.match(inside('String r;do{f(1);}while((r=next())==null);'), /while\(\(§n\(\d+\)\|\(/);
  assert.match(inside('for(String r;(r=next())!=null;)f(1);'), /;\(.*\)\?true:\(§c\(\d+,false\)&&false\);/);
  // The two values of a ? : stay as they are, or an Integer and an int would become something else.
  assert.match(inside('Integer b=3;int k=b>2?0:b;'), /int k=§v\(\d+,§v\(\d+,§v\(\d+,b\)>2\)\?0:b\);/);
  // A method without statements, one that ends where its last loop does, a comment after return, a class with its own name as parent.
  const whole = plain(
    made(
      'class Main{Main(){}\nstatic int g(){return // uno\n2;}\nstatic class Stack extends java.util.Stack<String>{Stack(){super();}}\npublic static void main(String[] a){for(int i=0;i<2;i++)for(int j=0;j<2;j++){f(j);}}}',
    ).files.get('Main.java'),
  );
  assert.match(
    whole,
    /Main\(\)\{§enter\(\d+\);try\{§l\(0,this\);\}catch\(Throwable lab\$t\)\{§fail\(lab\$t\);throw lab\$t;\}finally\{§leave\(\);\}\}/,
  );
  assert.match(whole, /f\(§v\(\d+,j\)\);\}\}\}catch\(Throwable lab\$t\)/);
  assert.match(whole, /return \/\/ uno\n§r\(\(int\)\(2\)\);/);
  assert.doesNotMatch(whole, /super\.lab\$show/);
  assert.equal(
    made(
      'class A extends B{} class B extends A{int x;void m(){y=1;}} class Main{public static void main(String[] a){}}',
    ).left.length,
    0,
  );
});

test('when the compiler refuses the prepared text, only the function that it refuses loses its steps', async () => {
  const code =
    'class Main{\nstatic void a(){\nint x=1;\n}\npublic static void main(String[] s){\na();\n}\n}\n';
  const seen = [];
  const make = options => instrument(new Map([['Main.java', code]]), { main: 'Main', ...options });
  const until = wanted => async program => {
    const text = program.files.get('Main.java').split('\n')[2];
    seen.push(text);
    return wanted(text) ? { wasm: 'fatto' } : { messages: 'Main.java:3: error: ambiguo\n' };
  };
  const half = await gently(
    make,
    until(text => !text.includes('LabTrace.s(')),
  );
  assert.equal(half.wasm, 'fatto');
  assert.deepEqual(half.program.left, ['a()']);
  assert.equal(seen.at(-1), 'int x=1;');
  assert.ok(half.program.methods.some(({ name }) => name === 'main()'));
  assert.match(
    halfway(half.program.left),
    /^Il laboratorio non mostra i passaggi di a\(\): viene eseguita tutta insieme/,
  );
  assert.equal(halfway([]), undefined);
  // An error in the text of the laboratory is found through the notes that follow it.
  let turns = 0;
  const noted = await gently(make, async () =>
    ++turns < 3
      ? { messages: 'lab_observe/observe.h:12:3: error: no\nMain.java:3:1: note: requested here\n' }
      : { wasm: 1 },
  );
  assert.deepEqual(noted.program.left, ['a()']);
  // Without a place, first only the statements of all, then nothing; the same when it is main that cannot be followed.
  assert.equal((await gently(make, async () => ({ messages: 'guasto' }))).refused, 'guasto');
  assert.equal((await gently(make, async () => ({ messages: 'Main.java:6: error: no\n' }))).wasm, undefined);
});

test('a program with several threads shows the stack of the one that works, and says when it changes', () => {
  const code =
    'class Main{\npublic static void main(String[] a){\nnew Thread(()->{\nint x=1;\n}).start();\n}\n}\n';
  const program = instrument(new Map([['Main.java', code]]), { main: 'Main' });
  const watcher = new JavaWatcher(program, { written: () => 0, empty: () => true });
  const line = n => program.statements.findIndex(([, at, , , , kind]) => at === n && kind !== 'FunctionDecl');
  const work = program.methods.findIndex(({ name }) => name === 'lambda()');
  const main = program.main;
  const stack = (method, thread) => ({
    stack: [[method + 1, method, [], 0, ...(thread ? [thread] : [])]],
    hidden: 0,
    heap: [],
  });
  watcher.receive(
    JSON.stringify([
      ['F', 0],
      ['S', stack(main)],
      ['B', 's', line(3)],
      ['S', stack(main)],
      ['B', 'p', line(4), 'Thread-0'],
      ['S', stack(work, 'Thread-0')],
      ['B', 's', line(4)],
      ['S', stack(work, 'Thread-0')],
    ]),
  );
  watcher.finish();
  const recording = new Recording(watcher.report(), new Map([['Main.java', code]]));
  const told = new Tale(recording, VOICES.java);
  assert.equal(recording.state(2).stack.at(-1).name, 'Thread-0 · lambda()');
  const [scene] = told.scenes(2);
  assert.equal(scene.phase, 'Cambia');
  assert.match(scene.text, /Ora lavora il thread Thread-0/);
});

test('the names of a Java program with accented letters are counted in bytes', () => {
  const text = value => new TextEncoder().encode(value);
  const section = (name, ...strings) => {
    const body = [name.length, ...text(name), ...strings.flatMap(one => [one.length, ...text(one)])];
    return [0, body.length, ...body];
  };
  const head = [0, 97, 115, 109, 1, 0, 0, 0];
  const plain = Uint8Array.from([...head, ...section('teavm_str', 'Main', 'uno'), ...section('altro', 'x')]);
  assert.equal(namesInBytes(plain), plain);
  const made = namesInBytes(
    Uint8Array.from([...head, ...section('teavm_str', 'Città', 'è😀', 'uno'), ...section('altro', 'x')]),
  );
  assert.deepEqual(
    [...made],
    [
      ...head,
      0,
      28,
      9,
      ...text('teavm_str'),
      6,
      ...text('Città'),
      6,
      ...text('è😀'),
      3,
      ...text('uno'),
      ...section('altro', 'x'),
    ],
  );
  assert.ok(WebAssembly.validate(made));
});
test('le classi aggiunte a Java si reggono da sole', async () => {
  // Each source is in the list of its module, and each name in a list has its source.
  const sources = folder => readdirSync(new URL('assets/lab/engines/java/sources/' + folder, SITE));
  assert.deepEqual(sources('support').sort(), [...SUPPORT].sort());
  assert.deepEqual(sources('on-request').sort(), Object.keys(ON_REQUEST).sort());
  for (const [folder, names] of Object.entries(CLASSES))
    assert.deepEqual(
      sources('library/' + folder)
        .filter(name => name.endsWith('.java'))
        .sort(),
      names.map(name => name + '.java').sort(),
    );
  assert.match(
    read('assets/lab/engines/java/sources/library/lang/Ending.java'),
    new RegExp(`Thread\\.sleep\\(${PAUSE}L\\)`),
  );
  await withFiles(() => Promise.all([loadSupport(), loadLibrary()]));
  // A class compiled only with some programs names none that could be missing.
  const added = new Map(
    Object.keys(ON_REQUEST).map(name => [name, read('assets/lab/engines/java/sources/on-request/' + name)]),
  );
  const always = new Set(SUPPORT.map(path => path.replace('.java', '')));
  for (const [path, text] of added)
    for (const name of text.match(/\bLab[A-Z]\w*/g) ?? [])
      assert.ok(
        always.has(name) || path === name + '.java' || new RegExp(`class ${name}\\b`).test(text),
        `${path} usa ${name}`,
      );
  assert.deepEqual(
    requested('IO.println(new StringJoiner(","))').map(([name]) => name),
    ['IO.java', 'LabStringJoiner.java'],
  );
  // Every method that TeaVM does not have is in one of them.
  const all = [...added.values()].join('\n');
  for (const { name } of Object.values(MORE).flat())
    assert.match(
      all,
      new RegExp(`static [\\w.<>, \\[\\]]+ ${name === 'sequential' ? 'parallel' : name}\\(`),
      name,
    );
  // The names move to the package of the laboratory without changing the length of the text.
  const code =
    'import java.util.concurrent.locks.ReentrantLock;\nclass A{java.util.concurrent.Semaphore s;java.util.List<String> l;}';
  const chosen = libraryFor([code]);
  assert.deepEqual(
    [...chosen.keys()].sort(),
    [
      'labj/util/concurrent/Semaphore',
      'labj/util/concurrent/locks/Condition',
      'labj/util/concurrent/locks/Lock',
      'labj/util/concurrent/locks/ReentrantLock',
      THREADS,
      'labj/lang/IllegalThreadStateException',
    ].sort(),
  );
  assert.equal(
    borrowed(code, code, chosen),
    code
      .replace('java.util.concurrent.locks', 'labj.util.concurrent.locks')
      .replace('java.util.concurrent.Semaphore', 'labj.util.concurrent.Semaphore'),
  );
  assert.equal(
    borrowed(
      'import java.util.concurrent.*;',
      'import java.util.concurrent.*;',
      libraryFor(['import java.util.concurrent.*; Semaphore']),
    ),
    'import java.util.concurrent.*;import labj.util.concurrent.*;',
  );
  assert.equal(libraryFor(['import java.util.*; class Semaphore{}']).size, 0);
});
