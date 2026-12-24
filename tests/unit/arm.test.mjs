import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assemble } from '../../site/assets/lab/arm/assembler.mjs';
import { Machine } from '../../site/assets/lab/arm/machine.mjs';
import { AssemblyEngine } from '../../site/assets/lab/asm/engine.mjs';
import processor from '../../site/assets/lab/arm/processor.mjs';
import { INSTRUCTIONS, instruction, REGISTER_NAMES } from '../../site/assets/lab/arm/isa.mjs';
import { layout } from '../../site/assets/lab/arm/layout.mjs';
import { MachineCalls } from '../../site/assets/lab/lens/calls.mjs';
import { instructions, outcome } from '../native/arm.mjs';

const encode = text => new TextEncoder().encode(text);
const describe = name => instruction(name)?.text ?? '';
const program = body =>
  '.text\n.global _start\n_start:\n' + body + '\n    mov x0, #0\n    mov x8, #93\n    svc #0\n';
const run = (source, request = {}) =>
  new AssemblyEngine(processor).run(
    { files: [['p.s', encode(source)]], entry: 'p.s', closed: true, ...request },
    request.handlers,
  );

test('six hundred instructions give the machine code and the results recorded from a reference assembler and emulator', () => {
  const sample = JSON.parse(readFileSync(new URL('../fixtures/arm-real.json', import.meta.url), 'utf8'));
  assert.ok(sample.length > 550);
  for (const [k, text, expected] of sample)
    assert.deepEqual(JSON.parse(JSON.stringify(outcome(text, k))), expected, text);
});

test('the fields of every instruction cover its 32 bits, and the views have something to say of each', () => {
  let k = 0;
  const strange = /undefined|NaN|\[object/;
  for (const text of instructions(11, 3000)) {
    const { errors, instructions: [item] = [] } = assemble('_start:\n' + text);
    k++;
    if (errors.length) continue;
    let at = 31;
    for (const [, high, low] of layout(Number(item.code))) {
      assert.equal(high, at, text);
      assert.ok(low <= high, text);
      at = low - 1;
    }
    assert.equal(at, -1, text);
    const { cells, rows } = processor.anatomy(item);
    assert.equal(
      cells.map(([, digits]) => digits).join(''),
      Number(item.code).toString(2).padStart(32, '0'),
      text,
    );
    assert.doesNotMatch(JSON.stringify(rows), strange, text);
    const machine = new Machine(assemble('.data\nd: .zero 4096\n.text\n_start:\n' + text));
    REGISTER_NAMES.forEach((_, r) => {
      if (r < 31) machine.regs[r] = 0x404400n;
    });
    machine.step(true);
    const scenes = processor.story(machine, describe);
    assert.ok(scenes.length >= 2, text);
    for (const scene of scenes) {
      assert.doesNotMatch(JSON.stringify(scene), strange, text);
      const why = processor.reason(
        scene.phase,
        machine.status === 'errore' ? { instruction: machine.instruction } : machine.last,
      );
      assert.ok(why?.text && !strange.test(why.text), text + ' ' + scene.phase);
    }
  }
  assert.equal(k, 3000);
});

test('the story agrees with the machine: what the scenes have shown is the state that remains', () => {
  const source = program(
    '    mov x1, #3\n    str x1, [sp, #-16]!\n    ldr x2, [sp], #16\n    adds x3, x1, x2, lsl #1\n    b.ne 1f\n1:  bl f\n    b 2f\nf:  ret\n2:',
  );
  const machine = new Machine(assemble(source));
  while (machine.step(true) === 'pronto') {
    const scenes = processor.story(machine, describe);
    const done = new Set(scenes.flatMap(scene => scene.done));
    assert.equal(scenes[0].phase, 'Fetch');
    assert.equal(scenes[1].phase, 'Decode');
    assert.equal(scenes.at(-1).phase, 'PC');
    for (const item of ['pc', 'flags', 'memory', 'screen', ...REGISTER_NAMES.map((_, r) => 'reg:' + r)])
      assert.ok(done.has(item), item);
  }
  assert.equal(machine.exitCode, 0);
});

test('messages name the line and what to change, also for those who come from x86', () => {
  for (const [body, message] of [
    ['    mov x0', /operandi/],
    ['    muv x0, #1', /Intendevi «mov»/],
    ['    add x0, w1, x2', /dimensioni diverse/],
    ['    b altrove', /altrove/],
    ['    add x0, x1', /3 operandi/],
    ['    push x0', /x86.*str x0/],
    ['    syscall', /svc #0/],
    ['    ldr x0, x1', /parentesi quadre/],
    ['    add x0, x1, [x2]', /ldr/],
    ['    mov x0, #0x12345', /movk/],
    ['    and x0, x0, #5', /registro/],
    ['    str x0, [w1]', /64 bit/],
    ['    fadd v0.4s, v1.4s, v2.4s', /./],
    ['    fadd d0, d1, s2', /./],
    ['    fadd d0, x1, d2', /./],
    ['    ldr x0, [x0], #8', /registro diverso/],
    ['a:\na:\n    nop', /a/],
    ['    lsl x0, x1, #64', /63/],
  ]) {
    const { errors } = assemble(program(body));
    assert.ok(errors[0]?.line >= 4, body);
    assert.match(errors[0].message, message, body);
  }
  assert.deepEqual(assemble(program('    nop')).errors, []);
});

test('constants too large for an instruction are kept after the code, once each', () => {
  const {
    instructions: list,
    pool,
    poolAt,
    end,
  } = assemble(
    program('    ldr x1, =1234567890123\n    ldr x2, =1234567890123\n    ldr x3, =7\n    ldr x4, =-1'),
  );
  assert.equal(pool.length, 8);
  assert.ok(poolAt >= end && poolAt % 8n === 0n);
  assert.deepEqual(
    list.slice(0, 4).map(({ name }) => name),
    ['ldr', 'ldr', 'mov', 'mov'],
  );
});

test('faults stop the program with the line and an explanation; a division by zero does not', async () => {
  for (const [body, message] of [
    ['    mov x1, #5\n    ldr x0, [x1]', /indirizzo 0x5/],
    ['    sub sp, sp, #8\n    str x0, [sp]', /multiplo di 16/],
    ['1:  stp x0, x1, [sp, #-16]!\n    b 1b', /stack/],
    ['    ret', /_start/],
    ['    brk #0', /SIGTRAP/],
    ['    bl f\n    b 2f\nf:  bl g\n    ret\ng:  mov x30, #4\n    ret\n2:', /x30/],
    ['    ldr x1, =_start\n    str x0, [x1]', /istruzioni/],
  ]) {
    const result = await run(program(body));
    assert.equal(result.status, 'error', body);
    assert.match(result.error, message, body);
    assert.ok(result.line >= 4, body);
  }
  const divided = await run(program('    mov x1, #7\n    sdiv x19, x1, xzr'));
  assert.equal(divided.status, 'ok');
  assert.equal(divided.registers.x19, 0n);
  assert.match(divided.notices[0].text, /divisore/);
  const lost = await run('.text\n_start:\n    mov x0, #1\n');
  assert.equal(lost.status, 'error');
  assert.match(lost.error, /x8 = 93/);
});

test('input, output and exit code pass through the services of Linux on ARM', async () => {
  const echo =
    '.bss\nr: .zero 100\n.text\n_start:\n mov x0, #0\n ldr x1, =r\n mov x2, #100\n mov x8, #63\n svc #0\n mov x19, x0\n mov x2, x0\n mov x0, #1\n mov x8, #64\n svc #0\n mov x0, x19\n mov x8, #93\n svc #0\n';
  let text = '';
  const result = await run(echo, {
    input: 'però\nseconda\n',
    handlers: {
      output: (stream, part) => {
        text += part;
      },
    },
  });
  assert.equal(text, 'però\n');
  assert.equal(result.exit, 6);
  assert.equal((await run(echo, { closed: false })).status, 'input');
  const machine = new Machine(assemble(echo), { input: encode('ab\n'), inputClosed: true });
  const lines = [];
  while (machine.step(true) === 'pronto')
    lines.push(
      ...new MachineCalls(processor)
        .at(machine)
        .events.map(({ line }) => line)
        .filter(Boolean),
    );
  lines.push(new MachineCalls(processor).at(machine).events[0].line);
  assert.deepEqual(lines, ['read(0, "ab\\n", 100) = 3', 'write(1, "ab\\n", 3) = 3', 'exit(3) = ?']);
});

test('every step can be undone, memory included', () => {
  const machine = new Machine(
    assemble(
      '.data\nv: .quad 1\n.text\n_start:\n ldr x1, =v\n mov x2, #7\n str x2, [x1], #8\n adds x3, x2, x2\n stp x1, x2, [sp, #-16]!\n mov x8, #93\n svc #0\n',
    ),
  );
  const picture = () =>
    [machine.pc, [...machine.regs].join(), machine.data.slice(0, 8).join(), machine.z, machine.c].join('|');
  const states = [];
  for (let i = 0; i < 6; i++) {
    states.push(picture());
    machine.step(true);
  }
  while (states.length) {
    machine.back();
    assert.equal(picture(), states.pop());
  }
});

test('a function is called with its arguments and must give back the stack', async () => {
  const source = '.text\n.global _start\ndoppio:\n add x0, x0, x0\n ret\n_start:\n mov x8, #93\n svc #0\n';
  const result = await run(source, { call: 'doppio', registers: { x0: 21n } });
  assert.equal(result.status, 'ok');
  assert.equal(result.registers.x0, 42n);
  assert.equal(result.stackBalanced, true);
});

test('the drawing shows the registers of the program, never more than sixteen places', () => {
  const names = body => processor.tiles(assemble(program(body))).map(([name]) => name);
  assert.deepEqual(names('    mov x19, #1').slice(-3), ['x19', 'x30', 'sp']);
  const many = names(Array.from({ length: 28 }, (_, r) => `    mov x${r}, #1`).join('\n'));
  assert.equal(many.length, 16);
  assert.ok(many.includes('…'));
  for (const body of [
    '    nop',
    '    mov x19, #1',
    ...Array.from({ length: 3 }, (_, k) => `    mov x${20 + k}, #1`),
  ])
    assert.equal(names(body).length, 16);
  const held = processor.tiles(assemble(program('    nop'))).flatMap(([, registers]) => registers);
  assert.equal(new Set(held).size, held.length);
  // Every register that a scene names must have a place, also one that the program reaches without writing it.
  const all = new Set(
    processor.tiles(assemble(program('    bl f\nf:  ret'))).flatMap(([, registers]) => registers),
  );
  for (const r of [0, 1, 2, 8, 30, 31]) assert.ok(all.has(r));
});

test('every instruction of the reference has an example that the assembler accepts', () => {
  for (const [name, { form }] of Object.entries(INSTRUCTIONS)) {
    const { errors } = assemble('.text\n_start:\netichetta:\nfunzione:\n    ' + name + ' ' + form);
    assert.deepEqual(errors, [], name + ' ' + form);
  }
});
