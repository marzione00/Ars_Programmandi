// The laboratory of x86-64 assembly. What each field means is in index.mjs.
import { both, it } from '../../common/i18n.mjs';
import { AssemblyEngine } from '../asm/engine.mjs';
import { INSTRUCTIONS, instruction } from '../x86/isa.mjs';
import processor from '../x86/processor.mjs';
import { NAMES, vector } from '../x86/vector.mjs';

const GROUPS = [
  it`Trasferimento`,
  it`Aritmetica`,
  it`Bit`,
  it`Confronto e salti`,
  it`Stack`,
  it`Funzioni`,
  it`Stringhe`,
  it`Altro`,
];
const JUMPS = ['je', 'jne', 'jl', 'jle', 'jg', 'jge', 'jb', 'jbe', 'ja', 'jae', 'js', 'jns', 'sete', 'cmovl'];
const reference = GROUPS.map(group => [
  group,
  [
    ...Object.entries(INSTRUCTIONS).filter(
      ([name, item]) => item.group === group && (!item.string || name.endsWith('b')),
    ),
    ...(group === it`Confronto e salti` ? JUMPS.map(name => [name, instruction(name)]) : []),
  ].map(([name, item]) => [name, item.text]),
]);
reference.splice(-1, 0, [it`Virgola mobile`, NAMES.map(name => [name, vector(name, true).text])]);

export default {
  id: 'assembly',
  name: both('Assembly x86', 'x86 assembly'),
  mark: '86',
  file: it`programma.asm`,
  extensions: ['asm', 's'],
  grammar: 'assembly',
  comment: '; ',
  indent: '    ',
  opens: /^[.\w]+:\s*(?:;.*)?$/,
  symbols: ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', '[', ']', ',', ':', '+', '*', '0x', ';'],
  engine: () => new AssemblyEngine(processor),
  processor,
  start: it`Preparazione del simulatore`,
  debug: true,
  template: it`; Scrivi qui il tuo programma e premi Esegui.\n\n; Da qui in poi ci sono i dati.\nsection .data\n    ; Il testo da mostrare; 10 è il codice che manda a capo.\n    testo db "Ciao!", 10\n    ; La sua lunghezza: il punto attuale meno l’inizio.\n    lunghezza equ $ - testo\n\n; Da qui in poi ci sono le istruzioni.\nsection .text\nglobal _start\n\n; Il programma comincia da qui.\n_start:\n    ; Servizio numero 1 del sistema: scrivere.\n    mov rax, 1\n    ; Dove: 1 è lo schermo.\n    mov rdi, 1\n    ; L’indirizzo del testo.\n    mov rsi, testo\n    ; Quanti byte.\n    mov rdx, lunghezza\n    ; Passa la richiesta al sistema operativo.\n    syscall\n\n    ; Servizio numero 60: terminare il programma.\n    mov rax, 60\n    ; Il codice 0 dice che tutto è andato bene.\n    mov rdi, 0\n    ; Qui il programma finisce.\n    syscall\n`,
  // A check is written after the program of the student, in the same source.
  checkFile: 'verifica.asm',
  checkPrefix: '@SORGENTE@\nsection .text\n',
  errors: [],
  places(text) {
    return [...text.matchAll(/^([^\s:]+):(\d+):/gm)].map(m => ({ path: m[1], line: Number(m[2]) }));
  },
  summary: text => text,
  describe: (name, operands) => instruction(name, operands)?.text ?? '',
  reference,
  guide: [
    [
      it`Vedere l’esecuzione`,
      'Fetch · Decode · Execute · Memory · Write back · PC',
      it`Al rallentatore mostra, per qualunque programma, che cosa si muove fra RAM, CPU e schermo. Le fasi di un’istruzione si riaprono premendone il nome; la barra del tempo riporta a un’istruzione già eseguita. Ogni fase del ciclo di von Neumann ha un colore: giallo Fetch, viola Decode, rosa Execute, azzurro Memory, verde Write back, avorio PC. A istruzione conclusa restano visibili tutti i percorsi; una fase tratteggiata non serve a quell’istruzione. Programma e dati stanno nella stessa RAM e percorrono lo stesso bus. Un processore reale sovrappone le fasi di molte istruzioni e tiene copie della RAM nelle cache: qui si seguono una alla volta.`,
    ],
    [
      it`Un’istruzione`,
      'mov rax, 5\nadd rax, rbx',
      it`Prima la destinazione, poi l’origine. Il testo dopo ; è un commento.`,
    ],
    [
      it`Registri`,
      'rax  eax  ax  al',
      it`Lo stesso registro visto a 64, 32, 16 e 8 bit. Scrivere eax azzera la metà alta di rax.`,
    ],
    [
      it`Memoria`,
      it`mov rax, [rbx]\nmov byte [rdi + rcx], 0\nlea rsi, [tabella + rax*8]`,
      it`Le parentesi quadre indicano il contenuto della memoria a quell’indirizzo.`,
    ],
    [
      it`Dati`,
      it`section .data\n    n dq 42\n    testo db "ciao", 10, 0\nsection .bss\n    spazio resb 64`,
      it`db, dw, dd, dq occupano 1, 2, 4, 8 byte per valore; resb riserva byte a zero.`,
    ],
    [
      it`Decidere`,
      it`cmp rax, 10\njl minore`,
      it`cmp prepara i flag, il salto li legge. jl e jg valgono per numeri con segno, jb e ja senza segno.`,
    ],
    [
      it`Ripetere`,
      it`    mov rcx, 5\n.giro:\n    dec rcx\n    jnz .giro`,
      it`Le etichette che cominciano con un punto valgono dentro l’ultima etichetta principale.`,
    ],
    [
      it`Funzioni`,
      it`    mov rdi, 3\n    call quadrato\n\nquadrato:\n    mov rax, rdi\n    imul rax, rdi\n    ret`,
      it`Gli argomenti vanno in rdi, rsi, rdx, rcx, r8, r9; il risultato in rax. rbx, rbp, r12-r15 vanno restituiti come erano.`,
    ],
    [
      it`Sistema operativo`,
      'mov rax, 60\nmov rdi, 0\nsyscall',
      it`0 legge, 1 scrive, 60 termina. Numero del servizio in rax, argomenti in rdi, rsi, rdx. Ci sono anche 2 (open), 3 (close), 8 (lseek) sui file del progetto, 9 (mmap) e 12 (brk) per lo heap, 201 (time), 318 (getrandom). int 0x80 risponde ai numeri dei programmi a 32 bit.`,
    ],
    [
      it`Libreria C`,
      'extern printf\nsection .data\n    f db "%d", 10, 0\nsection .text\nglobal main\nmain:\n    push rbx\n    mov rdi, f\n    mov esi, 42\n    xor eax, eax\n    call printf\n    pop rbx\n    xor eax, eax\n    ret',
      it`printf, scanf, puts, malloc, free, strlen, atoi, sqrt e molte altre si chiamano dopo extern. Con numeri con la virgola al contiene quanti sono. Il programma comincia da main.`,
    ],
    [
      it`Numeri con la virgola`,
      it`x dq 1.5\n\nmovsd xmm0, [x]\naddsd xmm0, xmm0\ncvttsd2si eax, xmm0\nucomisd xmm0, xmm1\nja maggiore`,
      it`I registri xmm0–xmm15 contengono numeri a precisione doppia (sd) o singola (ss). Dopo un confronto si usano ja, jb, je.`,
    ],
    [
      it`Macro e file`,
      it`%macro scrivi 2\n    mov rsi, %1\n    mov rdx, %2\n%endmacro\n%include "comune.inc"`,
      it`%macro, %rep, %if, %define, %assign e %include funzionano come in NASM; .macro, .rept, .if e .include come nell’assembler GNU. I file inclusi stanno nel progetto.`,
    ],
    [
      it`Sintassi AT&T`,
      'movq $5, %rax\nmovl -4(%rbp), %eax',
      it`Se i registri hanno davanti % il programma viene letto nella sintassi di gcc: prima l’origine, poi la destinazione. Si può incollare ciò che produce gcc -S.`,
    ],
  ],
  limits: it`Il simulatore esegue le istruzioni di x86-64 più usate, intere e SSE2, confrontate con un processore reale. Legge NASM e l’assembler GNU, con sintassi Intel o AT&T. Non esegue i programmi a 32 bit, quelli per Windows e DOS, le istruzioni x87 e AVX, i thread. Delle funzioni di libreria si vede l’effetto, non le istruzioni. Il codice macchina di ogni istruzione è quello che produce NASM.`,
};
