// The simulator of x86-64 against the real processor: the same random NASM source gives the same registers,
// flags and memory. It needs an x86-64 computer with nasm and ld:
//   node tests/native/x86.mjs SEED PROGRAMS          compares
//   node tests/native/x86.mjs SEED record            writes tests/fixtures/x86-real.json for x86.test.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assemble } from '../../site/assets/lab/x86/assembler.mjs';
import { Machine } from '../../site/assets/lab/x86/machine.mjs';

export const REGISTERS = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'r8', 'r9', 'r10', 'r11', 'r12', 'r13'];
const FLAGS = ['c', 'z', 's', 'o', 'p'];
const HEAD = 256;
const RECORD = 128;

// Differences between what the processor wrote and what the simulator writes. undefinedFlags lists, for
// each case, the flags that the manual leaves undefined.
export function differences({ source, output, undefinedFlags }) {
  const program = assemble(source);
  if (program.errors.length) return ['riga ' + program.errors[0].line + ': ' + program.errors[0].message];
  const bytes = [];
  const machine = new Machine(program, { output: (fd, part) => bytes.push(...part) });
  while (machine.step() === 'pronto');
  if (machine.status !== 'finito') return ['stato ' + machine.status + ': ' + machine.fault?.message];
  const mine = Buffer.from(bytes);
  const out = [];
  if (mine.length !== output.length) return [`uscita di ${mine.length} byte invece di ${output.length}`];
  if (!mine.subarray(0, HEAD).equals(output.subarray(0, HEAD))) out.push('la memoria è diversa');
  undefinedFlags.forEach((flags, k) => {
    const at = HEAD + k * RECORD;
    REGISTERS.forEach((name, j) => {
      const real = output.readBigUInt64LE(at + j * 8);
      const own = mine.readBigUInt64LE(at + j * 8);
      if (real !== own)
        out.push(
          `caso ${k}, ${name}: ${real.toString(16)} nel processore, ${own.toString(16)} nel simulatore`,
        );
    });
    FLAGS.forEach((flag, j) => {
      if (!flags.includes(flag) && output[at + 96 + j] !== mine[at + 96 + j])
        out.push(`caso ${k}, ${flag}f: ${output[at + 96 + j]} nel processore`);
    });
  });
  return out;
}

let seed = 1;
const CASES = 60;
const rnd = n => {
  seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
  return (seed >> 8) % n;
};
const pick = a => a[rnd(a.length)];
const R64 = REGISTERS;
const names = {
  rax: ['rax', 'eax', 'ax', 'al'],
  rbx: ['rbx', 'ebx', 'bx', 'bl'],
  rcx: ['rcx', 'ecx', 'cx', 'cl'],
  rdx: ['rdx', 'edx', 'dx', 'dl'],
  rsi: ['rsi', 'esi', 'si', 'sil'],
  rdi: ['rdi', 'edi', 'di', 'dil'],
};
for (let i = 8; i < 14; i++) names['r' + i] = ['r' + i, 'r' + i + 'd', 'r' + i + 'w', 'r' + i + 'b'];
const sz = ['qword', 'dword', 'word', 'byte'];
const bits = [64, 32, 16, 8];
const EDGE = [
  0n,
  1n,
  2n,
  0x7fn,
  0x80n,
  0xffn,
  0x7fffn,
  0x8000n,
  0xffffn,
  0x7fffffffn,
  0x80000000n,
  0xffffffffn,
  0x7fffffffffffffffn,
  0x8000000000000000n,
  0xffffffffffffffffn,
];
const val = () =>
  rnd(2)
    ? pick(EDGE)
    : (BigInt(rnd(1 << 22)) * BigInt(rnd(1 << 22)) * BigInt(rnd(1 << 20))) & 0xffffffffffffffffn;
function imm(s) {
  const b = bits[s] === 64 ? 32 : bits[s];
  const v = val() & ((1n << BigInt(b)) - 1n);
  return '0x' + (s === 0 ? v & 0x7fffffffn : v).toString(16);
}
const reg = s => names[pick(R64)][s];
const mem = s =>
  sz[s] +
  ' [' +
  pick(['buf', 'r15', 'r15+8', 'r15+r14*4', 'r14*8+buf', 'buf+r14*2+3']) +
  (rnd(2) ? '+' + rnd(64) : '') +
  ']';
const rm = s => (rnd(3) ? reg(s) : mem(s));
const CC = ['e', 'ne', 'l', 'ge', 'le', 'g', 'b', 'ae', 'be', 'a', 's', 'ns', 'o', 'no', 'p', 'np'];
const needs = {
  e: 'z',
  ne: 'z',
  l: 'so',
  ge: 'so',
  le: 'zso',
  g: 'zso',
  b: 'c',
  ae: 'c',
  be: 'cz',
  a: 'cz',
  s: 's',
  ns: 's',
  o: 'o',
  no: 'o',
  p: 'p',
  np: 'p',
};
function make(undef) {
  const s = rnd(4);
  const cc = () => {
    const ok = CC.filter(c => ![...needs[c]].some(f => undef.has(f)));
    return ok.length ? pick(ok) : null;
  };
  const set = (...f) => {
    undef.clear();
    f.forEach(x => undef.add(x));
  };
  switch (rnd(27)) {
    case 0:
    case 1: {
      const o = pick(['add', 'sub', 'cmp']);
      set();
      const a = rm(s);
      return `${o} ${a}, ${rnd(2) ? reg(s) : imm(s)}`;
    }
    case 2: {
      if (undef.has('c')) return 'clc';
      const o = pick(['adc', 'sbb']);
      set();
      return `${o} ${rm(s)}, ${rnd(2) ? reg(s) : imm(s)}`;
    }
    case 3: {
      const o = pick(['and', 'or', 'xor', 'test']);
      set();
      return `${o} ${rm(s)}, ${rnd(2) ? reg(s) : imm(s)}`;
    }
    case 4: {
      const c = undef.has('c');
      set(...(c ? ['c'] : []));
      return `${pick(['inc', 'dec'])} ${rm(s)}`;
    }
    case 5:
      set();
      return `neg ${rm(s)}`;
    case 6:
      return `not ${rm(s)}`;
    case 7:
      return `mov ${rm(s)}, ${rnd(2) ? reg(s) : imm(s)}`;
    case 8:
      return `mov ${reg(0)}, 0x${val().toString(16)}`;
    case 9: {
      const from = 2 + rnd(2);
      const to = rnd(from);
      return `${pick(['movzx', 'movsx'])} ${reg(to)}, ${rm(from)}`;
    }
    case 10:
      return `movsxd ${reg(0)}, ${rm(1)}`;
    case 11:
      return `lea ${reg(rnd(2))}, [${pick(R64)}+${pick(R64)}*${pick([1, 2, 4, 8])}${rnd(2) ? '+' : '-'}${rnd(5000)}]`;
    case 12:
      return `xchg ${rm(s)}, ${reg(s)}`;
    case 13:
      return `push ${rnd(2) ? reg(0) : imm(0)}\n  pop ${reg(0)}`;
    case 14:
      set('z', 's', 'p');
      return `${pick(['mul', 'imul'])} ${rm(s)}`;
    case 15: {
      const t = rnd(3);
      set('z', 's', 'p');
      return rnd(2) ? `imul ${reg(t)}, ${rm(t)}` : `imul ${reg(t)}, ${rm(t)}, ${imm(t)}`;
    }
    case 16: {
      set('z', 's', 'p', 'c', 'o');
      const d = pick(['rbx', 'rcx', 'rsi', 'rdi', 'r8', 'r9']);
      const n = names[d][s];
      return s === 3
        ? `movzx eax, al\n  mov ${n}, ${pick([7, 3, 100, 255])}\n  div ${n}`
        : `xor edx, edx\n  mov ${n}, ${pick([7, 3, 1000, 0x7fff])}\n  div ${n}`;
    }
    case 17: {
      set('z', 's', 'p', 'c', 'o');
      const t = rnd(3);
      const d = pick(['rbx', 'rcx', 'rsi', 'rdi']);
      const n = names[d][t];
      return `${['cqo', 'cdq', 'cwd'][t]}\n  mov ${n}, ${pick([7, -3, 1000, -0x7ff])}\n  idiv ${n}`;
    }
    case 18:
    case 19: {
      const n = rnd(3) ? 1 + rnd(bits[s] - 1) : 1;
      const o = pick(['shl', 'shr', 'sar']);
      set(...(n === 1 ? [] : ['o']));
      return `${o} ${rm(s)}, ${n}`;
    }
    case 20: {
      const n = rnd(3) ? 1 + rnd(bits[s] - 1) : 1;
      const keep = ['z', 's', 'p'].filter(f => undef.has(f));
      set(...keep, ...(n === 1 ? [] : ['o']));
      return `${pick(['rol', 'ror'])} ${rm(s)}, ${n}`;
    }
    case 21: {
      const n = 1 + rnd(bits[s] - 1);
      const o = pick(['shl', 'shr', 'sar']);
      set('o');
      return `mov cl, ${n}\n  ${o} ${names[pick(R64.filter(r => r !== 'rcx'))][s]}, cl`;
    }
    case 22: {
      const t = rnd(3);
      const z = undef.has('z');
      set('o', 's', 'p', ...(z ? ['z'] : []));
      return `bt ${reg(t)}, ${rnd(2) ? reg(t) : rnd(bits[t])}`;
    }
    case 23: {
      const t = rnd(3);
      const r = reg(t);
      set('c', 'o', 's', 'p');
      return `or ${r}, ${1 << rnd(14)}\n  ${pick(['bsf', 'bsr'])} ${reg(t)}, ${r}`;
    }
    case 24: {
      const t = rnd(3);
      if (rnd(2) && t < 2) return `bswap ${reg(t)}`;
      set();
      return `popcnt ${reg(t)}, ${rm(t)}`;
    }
    case 25: {
      const c = cc();
      if (!c) return pick(['cbw', 'cwde', 'cdqe']);
      const t = rnd(3);
      return rnd(2) ? `cmov${c} ${reg(t)}, ${rm(t)}` : `set${c} ${rm(3)}`;
    }
    default: {
      const o = pick([
        'cbw',
        'cwde',
        'cdqe',
        'cwd',
        'cdq',
        'cqo',
        'movsb',
        'movsq',
        'stosd',
        'stosw',
        'lodsb',
        'lodsd',
        'scas',
        'cmps',
        'rep',
      ]);
      const p = 'lea rsi, [buf+16]\n  lea rdi, [buf+64]\n  ';
      if (o === 'scas' || o === 'cmps') {
        set();
        return p + pick(['scasb', 'scasd', 'cmpsb', 'cmpsq', 'cmpsw']);
      }
      if (o === 'rep') {
        return (
          p +
          'mov ecx, ' +
          (1 + rnd(7)) +
          '\n  ' +
          (rnd(2)
            ? pick(['rep movsb', 'rep stosb', 'rep movsd', 'rep stosq'])
            : (set(), pick(['repe cmpsb', 'repne scasb', 'repe scasw'])))
        );
      }
      return (/movs|stos|lods/.test(o) ? p : '') + o;
    }
  }
}
function program() {
  let text = '';
  const undefinedFlags = [];
  for (let k = 0; k < CASES; k++) {
    const undef = new Set();
    text += `c${k}:\n`;
    for (const r of R64) text += `  mov ${r}, 0x${val().toString(16)}\n`;
    text += `  mov r14, ${rnd(6)}\n  xor ebp, ebp\n`;
    for (let j = 0; j < 12; j++) text += '  ' + make(undef) + '\n';
    undefinedFlags.push([...undef].join(''));
    text += `  setc [res+${k * RECORD + 96}]\n  setz [res+${k * RECORD + 97}]\n  sets [res+${k * RECORD + 98}]\n  seto [res+${k * RECORD + 99}]\n  setp [res+${k * RECORD + 100}]\n`;
    R64.forEach((r, j) => (text += `  mov [res+${k * RECORD + j * 8}], ${r}\n`));
  }
  return {
    undefinedFlags,
    source: `section .data\nalign 16\nbuf dq ${Array.from({ length: 32 }, () => '0x' + val().toString(16)).join(', ')}\nres times ${CASES * RECORD} db 0\nsection .text\nglobal _start\n_start:\n  lea r15, [rel buf]\n${text}  mov eax, 1\n  mov edi, 1\n  mov rsi, buf\n  mov edx, ${HEAD + CASES * RECORD}\n  syscall\n  mov eax, 60\n  xor edi, edi\n  syscall\n`,
  };
}
function real(source, folder) {
  const path = name => join(folder, name);
  writeFileSync(path('p.asm'), source);
  execFileSync('nasm', ['-f', 'elf64', '-o', path('p.o'), path('p.asm')]);
  // The same address for the data as in the simulator: some programs use addresses as numbers.
  execFileSync('ld', ['-Ttext=0x10000000', '-Tdata=0x404000', '-o', path('p'), path('p.o')]);
  return execFileSync(path('p'), { maxBuffer: 1 << 24 });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seed = Number(process.argv[2] ?? 1);
  const folder = mkdtempSync(join(tmpdir(), 'x86-'));
  try {
    if (process.argv[3] === 'record') {
      const { source, undefinedFlags } = program();
      writeFileSync(
        new URL('../fixtures/x86-real.json', import.meta.url),
        JSON.stringify(
          {
            seed,
            undefinedFlags,
            output: real(source, folder).toString('base64'),
            source: source.split('\n'),
          },
          null,
          0,
        ) + '\n',
      );
    } else {
      let bad = 0;
      const programs = Number(process.argv[3] ?? 20);
      for (let i = 0; i < programs; i++) {
        const { source, undefinedFlags } = program();
        const found = differences({ source, undefinedFlags, output: real(source, folder) });
        bad += found.length;
        if (found.length) console.log(found.slice(0, 5).join('\n'));
      }
      console.log(`${programs * CASES} sequenze, ${bad} differenze`);
      process.exitCode = bad ? 1 : 0;
    }
  } finally {
    rmSync(folder, { recursive: true });
  }
}
