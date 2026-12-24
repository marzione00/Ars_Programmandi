// The numbers with the point of the x86-64 simulator against the real processor: random instructions on the
// registers xmm, with ordinary numbers, limits, infinities and values that are not numbers. It needs an x86-64
// computer with nasm and ld: node tests/native/x86-points.mjs SEED CASES. With --write, what the processor has answered
// becomes the reference of x86.test.mjs (tests/fixtures/x86-points.json).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { assemble } from '../../site/assets/lab/x86/assembler.mjs';
import { Machine } from '../../site/assets/lab/x86/machine.mjs';
import { NAMES, vector } from '../../site/assets/lab/x86/vector.mjs';

const RECORD = 32;
export function source(seed, cases) {
  const next = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0);
  const rnd = n => Math.floor((next() / 4294967296) * n);
  const pick = list => list[rnd(list.length)];
  const view = new DataView(new ArrayBuffer(8));
  const number = unit => {
    const kind = rnd(16);
    const x = (rnd(1 << 30) - (1 << 29)) / 256;
    const value =
      kind < 6
        ? x
        : kind < 8
          ? rnd(16) - 7.5
          : kind < 9
            ? rnd(16) - 7
            : kind < 10
              ? 0
              : kind < 11
                ? -0
                : kind < 12
                  ? pick([Infinity, -Infinity])
                  : kind < 13
                    ? NaN
                    : x * 2 ** (rnd(60) - 20);
    if (unit === 4) {
      view.setFloat32(0, value);
      return '0x' + view.getUint32(0).toString(16);
    }
    view.setFloat64(0, value);
    return '0x' + view.getBigUint64(0).toString(16);
  };
  const data = [];
  const code = [];
  for (let k = 0; k < cases; k++) {
    const name = NAMES[k % NAMES.length];
    const known = vector(name, true);
    const shape = pick(known.shape.split(' '));
    const unit =
      (/ss|ps/.test(name) && !/sd2ss|pd2ps/.test(name)) || /cvtsi2ss/.test(name)
        ? 4
        : known.unit === 4 && known.integer
          ? 0
          : 8;
    const word = () =>
      known.integer || known.lanes?.startsWith('i')
        ? '0x' + (rnd(4294967295) + (rnd(3) ? 0 : 0)).toString(16)
        : number(4);
    const row = () =>
      unit === 4 ||
      known.integer ||
      known.lanes === 'i2d' ||
      known.lanes === 'i2s' ||
      known.lanes === 's2i' ||
      known.lanes === 's2d'
        ? `dd ${[1, 2, 3, 4].map(word).join(', ')}`
        : `dq ${[1, 2].map(() => number(8)).join(', ')}`;
    data.push(`da${k}: ${row()}`, `db${k}: ${row()}`);
    const wide = pick([4, 8]);
    const whole = wide === 8 ? 'rbx' : 'ebx';
    const size = { 4: 'dword', 8: 'qword', 16: '' };
    const memory = known.from === 'int' ? wide : name === 'movd' ? 4 : name === 'movq' ? 8 : known.size;
    const operand = (letter, j) =>
      letter === 'v'
        ? j || shape[0] !== 'v'
          ? 'xmm1'
          : 'xmm0'
        : letter === 'w'
          ? rnd(2)
            ? 'xmm1'
            : `${size[memory]} [db${k}]`
          : letter === 'm'
            ? `${size[memory]} [spazio]`
            : letter === 'r'
              ? name === 'movq'
                ? 'rbx'
                : whole
              : letter === 'x'
                ? name === 'movd'
                  ? 'ebx'
                  : rnd(2)
                    ? whole
                    : `${size[memory]} [db${k}]`
                : String(rnd(name.startsWith('round') ? 4 : 256));
    code.push(
      `movups xmm0, [da${k}]`,
      `movups xmm1, [db${k}]`,
      `mov rbx, ${pick(['0x' + rnd(4294967295).toString(16) + '0' + rnd(65535).toString(16), '-' + rnd(1 << 30), String(rnd(1000))])}`,
      'mov qword [spazio], 0',
      'mov qword [spazio+8], 0',
      `${name} ${[...shape].map(operand).join(', ')}`,
      `setc byte [fuori+${k * RECORD + 24}]`,
      `setz byte [fuori+${k * RECORD + 25}]`,
      `setp byte [fuori+${k * RECORD + 26}]`,
      ...(shape[0] === 'm' ? ['movups xmm0, [spazio]'] : []),
      `movups [fuori+${k * RECORD}], xmm0`,
      `mov [fuori+${k * RECORD + 16}], rbx`,
    );
  }
  return {
    text: `section .data\nalign 16\n${data.join('\n')}\nsection .bss\nalignb 16\nspazio resb 16\nfuori resb ${cases * RECORD}\nsection .text\nglobal _start\n_start:\nxor eax, eax\n${code.join('\n')}\nmov rax, 1\nmov rdi, 1\nmov rsi, fuori\nmov rdx, ${cases * RECORD}\nsyscall\nmov rax, 60\nxor edi, edi\nsyscall\n`,
    names: Array.from({ length: cases }, (_, k) => code[k * 0] && k),
  };
}
export function simulate(text) {
  const program = assemble(text);
  if (program.errors.length)
    throw Error(
      program.errors[0].line +
        ': ' +
        program.errors[0].message +
        '\n' +
        text.split('\n')[program.errors[0].line - 1],
    );
  const bytes = [];
  const machine = new Machine(program, { output: (_, part) => bytes.push(...part) });
  while (machine.step() === 'pronto');
  if (machine.status !== 'finito')
    throw Error(
      machine.fault?.message +
        ' riga ' +
        machine.fault?.line +
        ': ' +
        text.split('\n')[machine.fault.line - 1],
    );
  return {
    output: Buffer.from(bytes),
    code: Buffer.from(program.image.slice(0, Number(program.end - 0x401000n))),
  };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const place = mkdtempSync(join(tmpdir(), 'xmm-'));
  const cases = Number(process.argv[3] ?? 1000);
  let wrong = 0;
  try {
    const { text } = source(Number(process.argv[2] ?? 1), cases);
    const path = name => join(place, name);
    writeFileSync(path('p.asm'), text);
    execFileSync('nasm', ['-felf64', path('p.asm'), '-o', path('p.o')]);
    execFileSync('ld', ['-Ttext=0x401000', path('p.o'), '-o', path('p')]);
    const real = execFileSync(path('p'), { maxBuffer: 1 << 28 });
    const { output: mine } = simulate(text);
    const lines = text
      .split('\n')
      .filter(
        line =>
          NAMES.some(name => line.startsWith(name + ' ')) &&
          !/^movups xmm[01], \[(?:a|b|spazio)|^movups \[fuori/.test(line),
      );
    for (let k = 0; k < cases; k++) {
      const a = real.subarray(k * RECORD, (k + 1) * RECORD);
      const b = mine.subarray(k * RECORD, (k + 1) * RECORD);
      if (!a.equals(b) && ++wrong < 12)
        console.log(
          k,
          NAMES[k % NAMES.length],
          'processore',
          a.toString('hex'),
          'simulatore',
          b.toString('hex'),
        );
    }
    if (process.argv.includes('--write'))
      writeFileSync(
        new URL('../fixtures/x86-points.json', import.meta.url),
        JSON.stringify({ seed: Number(process.argv[2]), cases, output: real.toString('base64') }) + '\n',
      );
    void lines;
    console.log(`${cases - wrong} uguali, ${wrong} diversi`);
  } finally {
    rmSync(place, { recursive: true });
  }
  process.exit(wrong ? 1 : 0);
}
