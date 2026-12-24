// The views on the whole computer: the route of a step over the board, the place of a block in the RAM, the
// times, the letters of the screen, the start.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.matchMedia ??= () => ({ matches: false });
import { journey, called, TIMES } from '../../site/assets/lab/computer/journey.mjs';
import { FIELDS, locate, physical, Rows } from '../../site/assets/lab/computer/dram.mjs';
import { real, human, scale, uses } from '../../site/assets/lab/computer/times.mjs';
import { dots } from '../../site/assets/lab/computer/font.mjs';
import { boot } from '../../site/assets/lab/computer/boot.mjs';
import { usage } from '../../site/assets/lab/computer/insides.mjs';
import { Hierarchy } from '../../site/assets/lab/lens/levels.mjs';

const memory = new Hierarchy();
const access = item => ({ ...item, ...memory.access(item) });
const call = (name, device, more = {}) => ({ type: 'chiamata', name, device, ...more });

test('A block of the RAM has one place, and the place gives back the address', () => {
  assert.equal(
    FIELDS.reduce((sum, [, , bits]) => sum + bits, 0),
    35,
  );
  for (const address of [0n, 0x404005n, 0x7ffeffffen, (1n << 35n) - 1n]) {
    const place = locate(address);
    assert.equal(
      FIELDS.reduce((sum, [name, from]) => sum | (BigInt(place[name]) << BigInt(from)), 0n),
      address,
    );
  }
  // Addresses that follow one another change channel first: the modules work together.
  assert.deepEqual(
    [0, 64, 128, 192, 256].map(n => [locate(n).canale, locate(n).colonna]),
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [0, 1],
    ],
  );
});
test('The areas of the model never meet in the RAM', () => {
  const areas = [1n << 20n, 1n << 44n, 1n << 45n, 1n << 46n];
  assert.equal(new Set(areas.map(address => JSON.stringify(locate(address)))).size, 4);
  assert(areas.every(address => physical(address) < 1n << 35n));
  // The addresses of a real process stay as they are.
  for (const address of [0x404005n, 0x7ffeffffe000n, 0xfffffffff000n])
    assert.equal(physical(address), address);
});
test('A bank keeps the last row that has been read', () => {
  const rows = new Rows();
  const row = 1n << 13n;
  assert.equal(rows.open(0n), 'chiusa');
  assert.equal(rows.open(4n), 'aperta');
  assert.equal(rows.open(row), 'altra');
  assert.equal(rows.open(0n), 'altra');
  assert.deepEqual(rows.found, { aperta: 1, chiusa: 1, altra: 2 });
});
test('A value comes from the RAM once, then stays inside the processor', () => {
  const first = access({ what: 'conto', address: 0x404000n, size: 8 });
  const legs = journey({ accesses: [first], known: true });
  assert.equal(legs.length, 1);
  assert.equal(legs[0].title, 'Fino alla RAM');
  assert.equal(legs[0].cycles, 200);
  assert.match(legs[0].words, /In nessuna cache c’è «conto»/);
  assert(legs[0].moves.some(([, , route, , tag]) => route === 'mcRam' && tag === '0x404000'));
  const again = journey({ accesses: [access({ what: 'conto', address: 0x404008n, size: 8 })], known: true });
  assert.equal(again[0].title, 'Dentro il nucleo');
  assert.equal(again[0].cycles, 4);
  assert.match(again[0].words, /Il valore richiesto è già nella cache L1/);
});
test('The instruction of a processor comes before its data', () => {
  const memory = new Hierarchy();
  const access = item => ({ ...item, ...memory.access(item) });
  const legs = journey({
    accesses: [
      access({ what: 'istruzione', address: 0x401000n, size: 8, code: true }),
      access({ what: 'conto', address: 0x404000n, size: 8 }),
    ],
    known: true,
  });
  assert.deepEqual(
    legs.map(({ title, when }) => [title, when]),
    [
      ['L’istruzione dalla RAM', 'Fetch'],
      ['Fino alla RAM', 'Memory'],
    ],
  );
  // Once in the cache, the instruction is fetched there; alone it needs no leg of its own.
  const near = access({ what: 'istruzione', address: 0x401008n, size: 8, code: true });
  assert.deepEqual(
    journey({ accesses: [near], events: [call('write', 'schermo', { text: 'x' })], known: true }).map(
      ({ title }) => title,
    ),
    ['L’istruzione dalla cache L1', 'Dal programma allo schermo'],
  );
  assert.deepEqual(
    journey({ accesses: [near], known: true }).map(({ title }) => title),
    ['Dentro il nucleo'],
  );
});
test('A request to the kernel lights the device that answers', () => {
  const lit = event =>
    journey({ events: [event] })
      .at(-1)
      .lights.map(([, part]) => part);
  const lines = { before: [], after: ['ciao'] };
  assert(lit(call('write', 'schermo', { text: 'ciao\n' })).includes('monitor'));
  assert(lit(call('read', 'tastiera', { typed: 'a' })).includes('keyboard'));
  assert(lit(call('read', 'file')).includes('ssd'));
  assert(lit(call('execve', 'processi', { file: './programma' })).includes('ssd'));
  // A write to a file ends in the RAM of the kernel, and what is closed or missing does not wake the disk.
  assert.equal(journey({ events: [call('write', 'file')] })[0].cycles, TIMES.chiamata * 4);
  assert(!lit(call('close', 'file')).includes('ssd'));
  assert(!lit(call('openat', 'file', { refused: true })).includes('ssd'));
  assert.deepEqual(
    journey({ events: [call('write', 'schermo', { text: 'ciao\n' })], lines })[0].screen.at(-1)[1],
    ['ciao'],
  );
  assert.match(journey({ events: [{ type: 'attesa' }] })[0].words, /lo schermo non cambia/);
  assert.match(
    journey({ events: [{ type: 'attesa', buffer: 'per il file' }] })[0].words,
    /sul disco non cambia nulla/,
  );
  assert.match(
    journey({
      accesses: [new Hierarchy()].map(memory => ({
        what: 'x',
        write: true,
        ...memory.access({ address: 0, size: 8 }),
      })),
    })[0].words,
    /«x» va scritto in un punto della memoria/,
  );
  assert.equal(journey({ events: Array(9).fill(call('write', 'schermo', { text: 'x' })) }).length, 3);
});
test('Every leg, on both computers, uses parts and ways that are drawn', async () => {
  // The scenery needs a document; here it is enough that it remembers its nodes.
  class Node {
    constructor() {
      this.children = [];
      this.dataset = {};
      this.classList = { add() {}, remove() {}, toggle() {} };
    }
    setAttribute() {}
    append(...all) {
      this.children.push(...all);
    }
    replaceChildren(...all) {
      this.children = all;
    }
  }
  globalThis.document ??= { createElementNS: () => new Node(), createElement: () => new Node() };
  const [{ tower }, { single }] = await Promise.all([
    import('../../site/assets/lab/computer/tower.mjs'),
    import('../../site/assets/lab/computer/single.mjs'),
  ]);
  const wide = new Hierarchy();
  const at = item => ({ ...item, ...wide.access(item) });
  const far = at({ what: 'a', address: 64n, size: 8 });
  const events = [
    call('write', 'schermo', { text: 'x' }),
    call('read', 'tastiera', { typed: 'x' }),
    call('read', 'file'),
    call('write', 'file'),
    call('openat', 'file'),
    call('openat', 'file', { refused: true }),
    call('close', 'file', { writing: true }),
    call('execve', 'processi'),
    call('exit_group', 'processi'),
    call('clock_nanosleep', 'processi'),
    call('tgkill', 'processi'),
    call('getpid', 'processi'),
    call('mmap', 'memoria'),
    { type: 'eccezione', vector: '#PF' },
  ];
  for (const [small, scene] of [
    [false, tower()],
    [true, single()],
  ]) {
    const legs = [
      ...events.flatMap(event => journey({ events: [event], small })),
      ...journey({ accesses: [far], small }),
      ...[1, 2].flatMap(level =>
        journey({ accesses: [{ ...far, level, blocks: [{ ...far.blocks[0], level }] }], small }),
      ),
      ...journey({ small }),
      ...['python', 'r', 'java', 'cpp', 'processore'].flatMap(id => boot(small, id)),
    ];
    for (const { title, words, frame, lights, moves } of legs) {
      assert(title && words, title);
      assert(scene.frames[frame], frame);
      for (const [from, part] of lights) {
        assert(scene.ground.parts[part], `${title}: ${part}`);
        assert(from >= 0 && from < 1);
      }
      for (const [from, to, route] of moves) {
        assert(scene.routes[route]?.length > 1, `${title}: ${route}`);
        assert(from < to && to <= 1);
      }
    }
    for (const id of Object.keys(scene.labels)) assert(scene.ground.parts[id], id);
    for (const points of Object.values(scene.routes))
      for (const point of points) assert(point.length === 3 && point.every(Number.isFinite));
  }
});
test('The names of what a step looks for read as Italian', () => {
  assert.deepEqual(['istruzione', 'conto', 'il nome v', '0x7ffe10', 'stack'].map(called), [
    'l’istruzione',
    '«conto»',
    'il nome v',
    'il dato a 0x7ffe10',
    'lo stack',
  ]);
});
test('The times, real and stretched to a second for each cycle', () => {
  assert.equal(real(0.25), '0,25 ns');
  assert.equal(real(80000), '80 µs');
  assert.equal(real(16.7e6), '16,7 ms');
  assert.equal(human(1), 'un secondo');
  assert.equal(human(200), '3,3 minuti');
  assert.equal(human(320000), '3,7 giorni');
  assert.equal(human(32e6), 'un anno');
  for (const small of [false, true]) {
    const rows = scale(small);
    assert(rows.every(({ cycles }, k) => !k || cycles > rows[k - 1].cycles));
  }
  assert.deepEqual([...uses([], [])], [['registro', 1]]);
  assert.deepEqual(
    [...uses([], [call('write', 'schermo')])],
    [
      ['kernel', 1],
      ['schermo', 1],
    ],
  );
});
test('The letters of the screen: accents fall back to the letter, unknown signs to a box', () => {
  assert.deepEqual(dots('è'), dots('e'));
  assert.equal(dots(' ').length, 0);
  assert.equal(dots('€').length, 20);
  assert.deepEqual(
    dots('-'),
    [0, 1, 2, 3, 4].map(x => [x, 3]),
  );
  for (let code = 33; code < 127; code++)
    assert.notDeepEqual(dots(String.fromCharCode(code)), dots('€'), String.fromCharCode(code));
});
test('The number of a key does not depend on the letter printed on it', () => {
  assert.deepEqual(['a', 'z', '1', '0', '⏎', ' ', 'è'].map(usage), [4, 29, 30, 39, 40, 44, null]);
});
