import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assemble } from '../../site/assets/lab/x86/assembler.mjs';
import { Machine } from '../../site/assets/lab/x86/machine.mjs';
import { AssemblyEngine } from '../../site/assets/lab/asm/engine.mjs';
import processor from '../../site/assets/lab/x86/processor.mjs';
import { instruction, REGISTER_NAMES } from '../../site/assets/lab/x86/isa.mjs';
import { story } from '../../site/assets/lab/x86/story.mjs';
import { differences } from '../native/x86.mjs';

const encode = text => new TextEncoder().encode(text);
const program = body =>
  'section .text\nglobal _start\n_start:\n' + body + '\n    mov rax, 60\n    mov rdi, 0\n    syscall\n';
const run = (source, request = {}) =>
  new AssemblyEngine(processor).run(
    { files: [['p.asm', encode(source)]], entry: 'p.asm', closed: true, ...request },
    request.handlers,
  );

test('sixty random sequences give the results recorded from a real processor', () => {
  const { source, output, undefinedFlags } = JSON.parse(
    readFileSync(new URL('../fixtures/x86-real.json', import.meta.url), 'utf8'),
  );
  assert.equal(undefinedFlags.length, 60);
  assert.deepEqual(
    differences({ source: source.join('\n'), undefinedFlags, output: Buffer.from(output, 'base64') }),
    [],
  );
});

test('messages of the assembler name the line and what to change', () => {
  for (const [body, line, message] of [
    ['    mov rax', 4, /operand/i],
    ['    muv rax, 1', 4, /muv/],
    ['    mov eax, rbx', 4, /./],
    ['    jmp altrove', 4, /altrove/],
    ['    mov [rbx], 5', 4, /dimension|byte|qword/i],
    ['    mov 5, rax', 4, /./],
    ['a:\na:\n    nop', 5, /a/],
  ]) {
    const { errors } = assemble(program(body));
    assert.equal(errors[0]?.line, line, body);
    assert.match(errors[0].message, message, body);
  }
  assert.deepEqual(assemble(program('    nop')).errors, []);
});

test('the GNU dialect gives the same program as NASM', async () => {
  const nasm = await run(
    'section .data\nv dq 4, 5\ns db "ok", 10\nsection .text\nglobal _start\n_start:\n mov rbx, [v+8]\n add rbx, qword [v]\n mov rax, 60\n mov rdi, 0\n syscall\n',
  );
  const gnu = await run(
    '.intel_syntax noprefix\n.data\nv: .quad 4, 5\ns: .ascii "ok\\n"\n.text\n.globl _start\n_start:\n mov rbx, [v+8]\n add rbx, qword ptr [v]\n mov rax, 60\n mov rdi, 0\n syscall\n',
  );
  assert.equal(nasm.status, 'ok', nasm.messages);
  assert.equal(gnu.status, 'ok', gnu.messages);
  assert.equal(nasm.registers.rbx, 9n);
  assert.equal(gnu.registers.rbx, 9n);
});

test('faults stop the program with the line and an explanation', async () => {
  for (const [body, message] of [
    ['    mov rbx, 5\n    mov rax, [rbx]', /indirizzo 0x5/],
    ['    mov rcx, 0\n    mov rax, 1\n    cqo\n    idiv rcx', /zero/i],
    ['.r:\n    push rax\n    jmp .r', /stack/],
    ['    ret', /./],
  ]) {
    const result = await run(program(body));
    assert.equal(result.status, 'error', body);
    assert.match(result.error, message);
    assert.ok(result.line >= 4, body);
  }
  const lost = await run('section .text\nglobal _start\n_start:\n    mov rax, 1\n');
  assert.equal(lost.status, 'error');
  assert.match(lost.error, /rax = 60/);
});

test('input, output and exit code pass through the system calls', async () => {
  const echo =
    'section .bss\nr resb 100\nsection .text\nglobal _start\n_start:\n mov rax, 0\n mov rdi, 0\n mov rsi, r\n mov rdx, 100\n syscall\n mov rdx, rax\n mov rax, 1\n mov rdi, 1\n syscall\n mov rdi, rdx\n mov rax, 60\n syscall\n';
  let text = '';
  const handlers = {
    output: (stream, part) => {
      text += part;
    },
  };
  const result = await run(echo, { input: 'però\nseconda\n', handlers });
  assert.equal(text, 'però\n');
  assert.equal(result.exit, 6);
  assert.equal((await run(echo, { closed: false })).status, 'input');
});

test('every step can be undone, memory included', () => {
  const machine = new Machine(
    assemble(
      'section .data\nv dq 1\nsection .text\nglobal _start\n_start:\n mov rbx, 7\n mov [v], rbx\n push rbx\n pop rcx\n add rcx, rbx\n mov rax, 60\n syscall\n',
    ),
  );
  const picture = () =>
    [machine.pc, [...machine.regs].join(), machine.data.slice(0, 8).join(), machine.zf, machine.cf].join('|');
  const states = [];
  for (let i = 0; i < 5; i++) {
    states.push(picture());
    machine.step(true);
  }
  while (states.length) {
    machine.back();
    assert.equal(picture(), states.pop());
  }
});

test('a function is called with its arguments and must give back the stack', async () => {
  const source =
    'section .text\nglobal _start\ndoppio:\n lea rax, [rdi*2]\n ret\n_start:\n mov rax, 60\n syscall\n';
  const result = await run(source, { call: 'doppio', registers: { rdi: 21n } });
  assert.equal(result.status, 'ok');
  assert.equal(result.registers.rax, 42n);
  assert.equal(result.stackBalanced, true);
  assert.equal((await run(source, { call: 'manca' })).status, 'compile');
});

test('the forms of NASM met in textbooks are accepted', async () => {
  const source = `%define VOLTE 3
section .data
testo: db "ciao", 10
lung: equ $ - testo
maschera equ ~0 & 0xff
quarto equ (17 // 4) + (17 %% 5)
section .bss
spazio: resq 2
section .text
global _start
_start:
    mov rcx, VOLTE
.giro:
    dec rcx
    jnz .giro
    mov rax, 1
    mov rdi, 1
    mov rsi, testo
    mov rdx, lung
    syscall
    mov rdi, maschera
    sub rdi, 255 - quarto
    mov rax, 60
    syscall
`;
  let output = '';
  const result = await run(source, {
    handlers: {
      output: (_, text) => {
        output += text;
      },
    },
  });
  assert.equal(output, 'ciao\n');
  assert.equal(result.exit, 6);
});

const PLACES =
  /^(?:controllo|alu\.[abr]|porta|schermo|istruzioni|flag:(?:zf|sf|cf|of|pf)|reg:(?:\d|1[0-5])|(?:dati|stack):\d+)$/;
test('every instruction is told by phases, with values that agree with the machine', () => {
  const { source } = JSON.parse(readFileSync(new URL('../fixtures/x86-real.json', import.meta.url), 'utf8'));
  const strings =
    'section .data\ns db "abc", 0\nn dq 3\nsection .bss\nd resb 8\nsection .text\nglobal _start\nf:\n enter_:\n push rbp\n mov rbp, rsp\n leave\n ret\n_start:\n mov rsi, s\n mov rdi, d\n mov rcx, 4\n rep movsb\n call f\n push qword [n]\n pop qword [d]\n mov rcx, 2\n.g:\n loop .g\n xchg rax, [n]\n lodsb\n mov rdi, d\n mov rcx, 8\n repne scasb\n rep stosb\n jrcxz .h\n.h:\n mov rax, 0\n mov rdi, 0\n mov rsi, d\n mov rdx, 8\n syscall\n mov rax, 99\n syscall\n mov rax, 60\n syscall\n';
  const seen = new Set();
  for (const text of [source.join('\n'), strings]) {
    const program = assemble(text);
    assert.deepEqual(program.errors, []);
    const machine = new Machine(program, { input: encode('ciao\n') });
    while (machine.status === 'pronto') {
      machine.step(true);
      const scenes = story(machine, name => instruction(name).text);
      const { last } = machine;
      const { name } = last.instruction;
      const phases = scenes.map(({ phase }) => phase);
      const done = scenes.flatMap(item => item.done);
      seen.add(name);
      assert.equal(phases[0], 'Fetch');
      assert.equal(phases[1], 'Decode');
      assert.ok(machine.status === 'finito' || phases.at(-1) === 'PC', name);
      for (const item of ['pc', 'flags', 'memory', 'screen', ...REGISTER_NAMES.map((_, r) => 'reg:' + r)])
        assert.ok(done.includes(item), name + ' ' + item);
      // A register that changes and a cell that is written have a scene of their own.
      REGISTER_NAMES.forEach((_, r) => {
        if (last.regs[r] !== machine.regs[r])
          assert.ok(
            scenes.some(({ phase, lit }) => phase === 'Write back' && lit.includes('scritto:reg:' + r)),
            name + ' ' + r,
          );
      });
      if (last.writes.length)
        assert.ok(
          scenes.some(
            ({ phase, lit }) => phase === 'Memory' && lit.some(part => part.startsWith('scritto:')),
          ),
          name,
        );
      if (last.reads.length) assert.ok(phases.includes('Memory'), name);
      for (const scene of scenes) {
        assert.ok(!/undefined|NaN|\[object|null/.test(scene.text + scene.alu), name + ': ' + scene.text);
        for (const { from, to, tag } of scene.moves) {
          assert.match(from, PLACES, name);
          assert.match(to, PLACES, name);
          assert.ok(tag !== undefined && !/undefined|NaN/.test(tag), name);
        }
      }
    }
    assert.equal(machine.status, 'finito');
  }
  for (const name of [
    'mov',
    'add',
    'cmp',
    'imul',
    'idiv',
    'movsb',
    'push',
    'pop',
    'call',
    'ret',
    'leave',
    'loop',
    'xchg',
    'syscall',
    'scasb',
  ])
    assert.ok(seen.has(name), name);
});

test('the program can be taken to any of its instructions, and its text is written once', async () => {
  const engine = new AssemblyEngine(processor);
  let text = '';
  engine.load(
    {
      files: [
        [
          'p.asm',
          encode(
            'section .data\nt db "ab", 10\nsection .text\nglobal _start\n_start:\n mov rbx, 3\n.g:\n mov rax, 1\n mov rdi, 1\n mov rsi, t\n mov rdx, 3\n syscall\n dec rbx\n jnz .g\n mov rax, 60\n syscall\n',
          ),
        ],
      ],
      entry: 'p.asm',
    },
    {
      output: (_, part) => {
        text += part;
      },
    },
  );
  assert.equal(await engine.resume({ record: true }), 'finito');
  const { machine } = engine;
  const end = machine.steps;
  const picture = [...machine.regs].join();
  assert.equal(engine.seek(6), 'pronto');
  assert.equal(machine.steps, 6);
  assert.equal(machine.screen(), 'ab\n');
  assert.equal(machine.screen(false), '');
  assert.equal(engine.seek(0), 'pronto');
  assert.equal(machine.screen(), '');
  assert.equal(engine.seek(end), 'finito');
  assert.equal([...machine.regs].join(), picture);
  assert.equal(text, 'ab\nab\nab\n');
  assert.equal(machine.screen(), text);
});
