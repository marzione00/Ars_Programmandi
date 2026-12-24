// What the two simulators of assembly need in order to run programs written by anybody: macros, included files,
// the text of the compilers, the functions of C, the files of the project, the heap, the numbers with the point.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import x86 from '../../site/assets/lab/x86/processor.mjs';
import arm from '../../site/assets/lab/arm/processor.mjs';
import { AssemblyEngine } from '../../site/assets/lab/asm/engine.mjs';
import { format, scan } from '../../site/assets/lab/asm/library.mjs';
import { source, simulate } from '../native/x86-points.mjs';

const encode = text => new TextEncoder().encode(text);
const decode = bytes => new TextDecoder().decode(bytes);
const fixture = name => readFileSync(new URL('../fixtures/' + name, import.meta.url), 'utf8');
const run = async (processor, source, { files = {}, ...request } = {}) => {
  let output = '';
  const result = await new AssemblyEngine(processor).run(
    {
      files: [['p.s', encode(source)], ...Object.entries(files).map(([path, text]) => [path, encode(text)])],
      entry: 'p.s',
      closed: true,
      input: '',
      ...request,
    },
    {
      output: (_, text) => {
        output += text;
      },
    },
  );
  return { ...result, output };
};
const X = body =>
  `global _start\nsection .text\n_start:\n${body}\n    mov eax, 60\n    xor edi, edi\n    syscall\n`;
const A = body => `.global _start\n_start:\n${body}\n    mov x8, #93\n    mov x0, #0\n    svc #0\n`;

test('programs in C translated by gcc and clang give the real output and exit code', async () => {
  const expected = JSON.parse(fixture('compiled/expected.json'));
  const names = readdirSync(new URL('../fixtures/compiled/', import.meta.url)).filter(name =>
    name.endsWith('.s'),
  );
  assert.equal(names.length, 12);
  for (const name of names) {
    const result = await run(name.endsWith('.arm.s') ? arm : x86, fixture('compiled/' + name));
    const { output, exit } = expected[name.slice(0, 2)];
    assert.equal(result.messages ?? '', '', name);
    assert.equal(result.output, output, name);
    assert.equal(result.exit, exit, name);
  }
});

test('numbers with the point give the results recorded from a real x86-64 processor', () => {
  const { seed, cases, output } = JSON.parse(fixture('x86-points.json'));
  const real = Buffer.from(output, 'base64');
  const { output: mine } = simulate(source(seed, cases).text);
  for (let k = 0; k < cases; k++)
    assert.deepEqual(mine.subarray(k * 32, k * 32 + 32), real.subarray(k * 32, k * 32 + 32), 'caso ' + k);
});

test('macros, repetitions, conditions and included files of the two dialects', async () => {
  const nasm = `%include "comune.inc"\n%macro scrivi 2\n    mov eax, 1\n    mov edi, 1\n    mov rsi, %1\n    mov edx, %2\n    syscall\n%endmacro\n%macro doppio 1-2 1\n%%qui: add %1, %2\n%endmacro\nsection .data\n%assign n 0\nriga: \n%rep 3\n    db "0"+n\n%assign n n+1\n%endrep\n    db 10\nsection .text\nglobal _start\n_start:\n    scrivi riga, 4\n    scrivi saluto, LUNGO\n%ifdef CASA\n    mov ebx, 5\n%else\n    mov ebx, 1\n%endif\n    doppio ebx\n    doppio ebx, 4\n    mov edi, ebx\n    mov eax, 60\n    syscall\n`;
  const made = await run(x86, nasm, {
    files: { 'comune.inc': '%define CASA 1\nsection .data\nsaluto db "ciao",10\nLUNGO equ $-saluto\n' },
  });
  assert.equal(made.output, '012\nciao\n');
  assert.equal(made.exit, 10);
  const gnu = `.include "comune.s"\n.macro scrivi testo, quanti=4\n    mov x8, #64\n    mov x0, #1\n    ldr x1, =\\testo\n    mov x2, #\\quanti\n    svc #0\n.endm\n.data\nriga:\n.irp c, 48, 49, 50\n    .byte \\c\n.endr\n    .byte 10\n.text\n.global _start\n_start:\n    scrivi riga\n    scrivi saluto, LUNGO\n    mov w0, #0\n.rept 3\n    add w0, w0, #TRE\n.endr\n    mov x8, #93\n    svc #0\n`;
  const other = await run(arm, gnu, {
    files: { 'comune.s': '.equ TRE, 3\n.data\nsaluto: .ascii "ciao\\n"\nLUNGO = . - saluto\n' },
  });
  assert.equal(other.output, '012\nciao\n');
  assert.equal(other.exit, 9);
  assert.match((await run(x86, '%include "assente.inc"\n' + X('    nop'))).messages, /assente\.inc/);
  const count = async (processor, text) => (await run(processor, text)).exit;
  assert.equal(
    await count(
      x86,
      'section .data\nt:\n%assign i 0\n%rep 200\ndb i\n%assign i i+1\n%if i==150\n%exitrep\n%endif\n%endrep\nfine:\nsection .text\nglobal _start\n_start:\nmov edi, fine-t\nmov eax, 60\nsyscall\n',
    ),
    150,
  );
  assert.equal(
    await count(
      arm,
      '.text\n.global _start\n_start:\nmov x0, #0\n.rept 100\nadd x0, x0, #1\n.endr\n.irpc c, 45\nadd x0, x0, #\\c\n.endr\nmov x8, #93\nsvc #0\n',
    ),
    109,
  );
  // A label with the name of a kind of word, a character with a single quotation mark, a number marked with 0f.
  assert.equal(
    await count(
      arm,
      '.text\n.global _start\n_start:\nadr x1, string\nldrb w0, [x1]\nmov x2, #\'{ // aperta\nadd x0, x0, x2\nldr d1, meno\nfcvtzs d2, d1\nfmov x3, d2\nadd x0, x0, x3\nmov x8, #93\nsvc #0\nstring: .asciz "A"\n.align 3\nmeno: .double 0F-45.7\n',
    ),
    65 + 123 - 45,
  );
  assert.match(
    x86.assemble('.data\na db 1\n.code\nmain proc\ninvoke ExitProcess, 0\nmain endp\nend main\n').errors[0]
      .message,
    /scritto per MASM/,
  );
  // The linker puts together the pieces of .data, and .bss after them, in whatever order they are written.
  const mixed = arm.assemble(
    '.data\na: .quad 1\n.bss\nb: .skip 8\n.data\nc: .quad 7\n.text\n.global _start\n_start:\nmov x8, #93\nsvc #0\n',
  );
  assert.deepEqual(
    ['a', 'c', 'b'].map(name => mixed.symbols.get(name) - mixed.symbols.get('a')),
    [0n, 8n, 16n],
  );
  // A macro that calls itself for ever is an error, and does not stop the page.
  assert.match((await run(x86, '%macro m 0\n    m\n%endmacro\n' + X('    m'))).messages, /macro|troppe/i);
});

test('AT&T syntax, data among the instructions and local labels with a number', async () => {
  const att = `.globl main\n.section .rodata\nf: .string "%d %ld\\n"\n.text\nmain:\n    pushq %rbx\n    movl $3, %ebx\n    xorl %esi, %esi\n1:  addl %ebx, %esi\n    decl %ebx\n    jnz 1b\n    movslq tabella+4(%rip), %rdx\n    leaq f(%rip), %rdi\n    xorl %eax, %eax\n    call printf@PLT\n    popq %rbx\n    movl $7, %eax\n    ret\n    .align 4\ntabella: .long 10, -20\n`;
  const made = await run(x86, att);
  assert.equal(made.output, '6 -20\n');
  assert.equal(made.exit, 7);
  const other = await run(
    arm,
    A(
      '    ldr x9, dato\n    ldrsw x10, dato+8\n    add x9, x9, x10\n    cmp x9, #35\n    b.eq 1f\n    mov x0, #1\n    mov x8, #93\n    svc #0\n1:  nop',
    ) + '    .align 3\ndato: .quad 40\n    .word -5\n',
  );
  assert.equal(other.status, 'ok');
  assert.equal(other.exit, 0);
  // Data are not instructions: a program that runs into them is told so.
  assert.match((await run(x86, 'global _start\nsection .text\n_start: nop\nx: dq 1\n')).error, /dat/i);
});

test('the functions of C read, write, compute and use the heap', async () => {
  const body = `extern printf, scanf, malloc, free, strlen, sqrt, exit\nsection .data\nchiede db "%d %lf %9s",0\nf db "%d %.3f %s %zu %5d|%-5d|%05d %x %c%%",10,0\ntre dq 2.25\nsection .bss\nn resd 1\nd resq 1\ns resb 10\nsection .text\nglobal main\nmain:\n    push rbx\n    mov rdi, chiede\n    mov rsi, n\n    mov rdx, d\n    mov rcx, s\n    xor eax, eax\n    call scanf\n    mov ebx, eax\n    mov rdi, s\n    call strlen\n    mov r8, rax\n    movsd xmm0, [d]\n    sub rsp, 48\n    mov qword [rsp], 42\n    mov qword [rsp+8], 255\n    mov qword [rsp+16], 'z'\n    mov r9d, 42\n    mov rdi, f\n    mov esi, [n]\n    mov rdx, s\n    mov rcx, r8\n    mov r8d, 42\n    mov al, 1\n    call printf\n    add rsp, 48\n    mov edi, 100\n    call malloc\n    mov dword [rax+96], 9\n    mov rdi, rax\n    call free\n    movsd xmm0, [tre]\n    call sqrt\n    cvttsd2si eax, xmm0\n    add eax, ebx\n    pop rbx\n    ret\n`;
  const made = await run(x86, body, { input: '12 3.5\nciao\n' });
  assert.equal(made.output, '12 3.500 ciao 4    42|42   |00042 ff z%\n');
  assert.equal(made.exit, 4);
  const freed = await run(
    x86,
    'extern malloc, free\nglobal main\nsection .text\nmain:\n    push rbx\n    mov edi, 8\n    call malloc\n    mov rbx, rax\n    mov rdi, rax\n    call free\n    mov rdi, rbx\n    call free\n    pop rbx\n    ret\n',
  );
  assert.equal(freed.status, 'error');
  assert.match(
    (await run(x86, 'extern fork_strano\nglobal main\nsection .text\nmain:\n    call fork_strano\n    ret\n'))
      .messages,
    /fork_strano/,
  );
});

test('format and scan follow the rules of C', () => {
  // What printf of the C library on Linux writes for the same calls.
  const told = (pattern, ...values) => {
    let k = 0;
    return format(pattern, {
      next: () => BigInt.asUintN(64, BigInt(values[k++])),
      real: () => values[k++],
      text: () => values[k++],
    });
  };
  for (const [pattern, values, expected] of [
    ['%d|%5d|%-5d|%05d|%+d|% d', [-7, 42, 42, 42, 42, 42], '-7|   42|42   |00042|+42| 42'],
    ['%u %ld %hhd %x %#X %o %#o', [4294967295, -1, 200, 255, 255, 8, 8], '4294967295 -1 -56 ff 0XFF 10 010'],
    ['%.3d|%8.3d|%-8.3d|', [5, 5, 5], '005|     005|005     |'],
    ['%f %.2f %e %g %G', [1.5, 2.675, 12345.678, 0.0001, 1e-10], '1.500000 2.67 1.234568e+04 0.0001 1E-10'],
    ['%g %g %g %#g', [100000, 1e6, 0, 1], '100000 1e+06 0 1.00000'],
    ['%8.3f|%-8.1f|%08.2f', [3.14159, 2.5, -1.5], '   3.142|2.5     |-0001.50'],
    ['%f %f %f %5.1f', [Infinity, -Infinity, NaN, Infinity], 'inf -inf nan   inf'],
    ['%c%c%%', [65, 66], 'AB%'],
    ['%*d|%-*d|%.*f', [5, 1, 4, 2, 1, 3.14159], '    1|2   |3.1'],
    ['%q', [], '%q'],
  ])
    assert.equal(told(pattern, ...values), expected, pattern);
  const read = (pattern, input) => scan(pattern, input, true);
  assert.equal(read('%d %d', '12 -5').count, 2);
  assert.equal(read('%d', 'abc').count, 0);
  assert.equal(read('%d', '').count, -1);
  assert.equal(read('%d,%d', '3,x').count, 1);
  assert.equal(read('%*d %3s%c', '9 abcdef').count, 2);
  assert.equal(scan('%d', '12', false), null);
});

test('files of the project, random bytes, time and heap through the services of Linux', async () => {
  const copy = `section .data\nda db "dati.txt",0\nverso db "copia.txt",0\nsection .bss\nb resb 64\nsection .text\nglobal _start\n_start:\n    mov eax, 2\n    mov rdi, da\n    xor esi, esi\n    syscall\n    mov r12, rax\n    mov rdi, rax\n    mov eax, 0\n    mov rsi, b\n    mov edx, 64\n    syscall\n    mov r13, rax\n    mov eax, 3\n    mov rdi, r12\n    syscall\n    mov eax, 2\n    mov rdi, verso\n    mov esi, 0x241\n    mov edx, 0644o\n    syscall\n    mov rdi, rax\n    mov eax, 1\n    mov rsi, b\n    mov rdx, r13\n    syscall\n    mov eax, 12\n    xor edi, edi\n    syscall\n    lea rdi, [rax+4096]\n    mov eax, 12\n    syscall\n    mov dword [rax-4], 5\n    mov eax, 60\n    mov rdi, r13\n    syscall\n`;
  const made = await run(x86, copy, { files: { 'dati.txt': 'uno\ndue\n' } });
  assert.equal(made.exit, 8);
  assert.deepEqual(
    made.changed.map(([path, bytes]) => [path, decode(bytes)]),
    [['copia.txt', 'uno\ndue\n']],
  );
  // The services of the programs for 32 bits, through the old door.
  const old = await run(
    x86,
    'section .data\nm db "vecchio",10\nsection .text\nglobal _start\n_start:\n    mov eax, 4\n    mov ebx, 1\n    mov ecx, m\n    mov edx, 8\n    int 0x80\n    mov eax, 1\n    mov ebx, 6\n    int 0x80\n',
  );
  assert.equal(old.output, 'vecchio\n');
  assert.equal(old.exit, 6);
  const other = await run(
    arm,
    A(
      '    mov x8, #56\n    mov x0, #-100\n    ldr x1, =nome\n    mov x2, #0\n    svc #0\n    cmp x0, #0\n    b.lt fine\n    ldr x1, =b\n    mov x2, #8\n    mov x8, #63\n    svc #0\n    mov x2, x0\n    mov x0, #1\n    mov x8, #64\n    svc #0\nfine:',
    ) + '.data\nnome: .asciz "dati.txt"\nb: .zero 8\n',
    { files: { 'dati.txt': 'quattro\n' } },
  );
  assert.equal(other.output, 'quattro\n');
});

test('every step can be undone: registers with the point, heap, files and what the functions of C have done', () => {
  const program = x86.assemble(
    'extern printf, malloc\nsection .data\nf db "%f",10,0\nx dq 1.5\nsection .text\nglobal main\nmain:\n    push rbx\n    movsd xmm0, [x]\n    addsd xmm0, xmm0\n    mov rdi, f\n    mov al, 1\n    call printf\n    mov edi, 16\n    call malloc\n    mov byte [rax], 7\n    pop rbx\n    xor eax, eax\n    ret\n',
  );
  assert.deepEqual(program.errors, []);
  const machine = new x86.Machine(program, { inputClosed: true, output() {} });
  const shot = () => [...machine.regs].join() + [...(machine.high ?? [])].join() + machine.memory?.length;
  const before = [];
  while (machine.status === 'pronto') {
    before.push(shot());
    machine.step(true);
  }
  assert.equal(machine.status, 'finito');
  while (before.length) {
    assert.ok(machine.back());
    assert.equal(shot(), before.pop());
  }
});
