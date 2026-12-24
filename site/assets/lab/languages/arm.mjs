// The laboratory of AArch64 assembly. What each field means is in index.mjs.
import { both, it } from '../../common/i18n.mjs';
import { INSTRUCTIONS, instruction } from '../arm/isa.mjs';
import processor from '../arm/processor.mjs';
import { NAMES, vector } from '../arm/vector.mjs';
import { AssemblyEngine } from '../asm/engine.mjs';

const GROUPS = [
  it`Trasferimento`,
  it`Memoria`,
  it`Aritmetica`,
  it`Bit`,
  it`Confronto e salti`,
  it`Funzioni`,
  it`Altro`,
];
const JUMPS = [
  'b.eq',
  'b.ne',
  'b.lt',
  'b.le',
  'b.gt',
  'b.ge',
  'b.lo',
  'b.ls',
  'b.hi',
  'b.hs',
  'b.mi',
  'b.pl',
];
const reference = GROUPS.map(group => [
  group,
  [
    ...Object.entries(INSTRUCTIONS).filter(([, item]) => item.group === group),
    ...(group === it`Confronto e salti` ? JUMPS.map(name => [name, instruction(name)]) : []),
  ].map(([name, item]) => [name, item.text]),
]);
reference.splice(-1, 0, [it`Virgola mobile`, NAMES.map(name => [name, vector(name).text])]);

export default {
  id: 'arm',
  name: both('Assembly ARM', 'ARM assembly'),
  mark: 'A64',
  file: it`programma.s`,
  extensions: ['s', 'asm'],
  grammar: 'arm',
  comment: '// ',
  indent: '    ',
  opens: /^[.\w]+:\s*(?:\/\/.*)?$/,
  symbols: ['x0', 'x1', 'x2', 'x8', '#', '[', ']', ',', '=', ':', '!', 'sp', '//', '0x'],
  engine: () => new AssemblyEngine(processor),
  processor,
  start: it`Preparazione del simulatore`,
  debug: true,
  template: it`// Scrivi qui il tuo programma e premi Esegui.\n\n// Da qui in poi ci sono i dati.\n.data\n// Il testo da mostrare; \\n manda a capo.\ntesto:  .ascii "Ciao!\\n"\n        // La sua lunghezza: il punto attuale meno l’inizio.\n        lunghezza = . - testo\n\n// Da qui in poi ci sono le istruzioni.\n.text\n.global _start\n\n// Il programma comincia da qui.\n_start:\n    // Dove scrivere: 1 è lo schermo.\n    mov x0, #1\n    // L’indirizzo del testo.\n    ldr x1, =testo\n    // Quanti byte.\n    mov x2, #lunghezza\n    // Servizio numero 64 del sistema: scrivere.\n    mov x8, #64\n    // Passa la richiesta al sistema operativo.\n    svc #0\n\n    // Il codice 0 dice che tutto è andato bene.\n    mov x0, #0\n    // Servizio numero 93: terminare il programma.\n    mov x8, #93\n    // Qui il programma finisce.\n    svc #0\n`,
  // A check is written after the program of the student, in the same source.
  checkFile: 'verifica.s',
  checkPrefix: '@SORGENTE@\n.text\n',
  errors: [],
  places(text) {
    return [...text.matchAll(/^([^\s:]+):(\d+):/gm)].map(m => ({ path: m[1], line: Number(m[2]) }));
  },
  summary: text => text,
  describe: name => instruction(name)?.text ?? '',
  reference,
  guide: [
    [
      it`Vedere l’esecuzione`,
      'Fetch · Decode · Execute · Memory · Write back · PC',
      it`Al rallentatore mostra, per qualunque programma, che cosa si muove fra RAM, CPU e schermo, con le stesse fasi e gli stessi colori del laboratorio x86. Dei 31 registri il disegno mostra quelli usati dal programma; la tabella in basso li contiene tutti.`,
    ],
    [
      it`Un’istruzione`,
      'mov x0, #5\nadd x0, x1, x2',
      it`Prima la destinazione, poi gli operandi: x0 riceve x1 + x2. Un numero si scrive con #. Il testo dopo // è un commento.`,
    ],
    [
      it`Registri`,
      'x0  w0',
      it`Lo stesso registro visto a 64 e a 32 bit. Scrivere w0 azzera la metà alta di x0. xzr vale sempre zero, sp indica la cima dello stack.`,
    ],
    [
      it`Memoria`,
      'ldr x0, [x1]\nstr x0, [x1, #8]\nldrb w0, [x1, x2]',
      it`Soltanto ldr e str, con le loro varianti, toccano la memoria: i calcoli avvengono fra registri.`,
    ],
    [
      it`Indirizzi`,
      it`ldr x1, =dati\nldr x0, [x1], #8\nldr x0, [x1, #8]!\nldr x0, [x1, x2, lsl #3]`,
      it`= mette nel registro l’indirizzo di un’etichetta. Con [x1], #8 l’indirizzo avanza dopo la lettura, con ! prima.`,
    ],
    [
      it`Dati`,
      it`.data\nn:     .quad 42\ntesto: .asciz "ciao"\n.bss\nspazio: .zero 64`,
      it`.byte, .hword, .word e .quad occupano 1, 2, 4 e 8 byte per valore. .asciz aggiunge un byte zero alla fine.`,
    ],
    [
      it`Decidere`,
      it`cmp x0, #10\nb.lt minore\ncbz x0, zero`,
      it`cmp prepara i flag, il salto li legge. b.lt e b.gt valgono per numeri con segno, b.lo e b.hi senza segno. cbz controlla lo zero da sola.`,
    ],
    [
      it`Ripetere`,
      '    mov x1, #5\n1:  subs x1, x1, #1\n    b.ne 1b',
      it`La s finale di subs aggiorna i flag. Un’etichetta numerica si richiama con b (indietro) o f (avanti).`,
    ],
    [
      it`Funzioni`,
      it`    mov x0, #3\n    bl quadrato\n\nquadrato:\n    mul x0, x0, x0\n    ret`,
      it`Argomenti in x0–x7, risultato in x0. bl mette l’indirizzo di ritorno in x30. I registri da x19 a x29 vanno restituiti come erano.`,
    ],
    [
      it`Stack`,
      'stp x29, x30, [sp, #-16]!\nldp x29, x30, [sp], #16',
      it`sp deve restare un multiplo di 16. Chi chiama un’altra funzione salva prima x30.`,
    ],
    [
      it`Sistema operativo`,
      'mov x0, #0\nmov x8, #93\nsvc #0',
      it`63 legge, 64 scrive, 93 termina. Numero del servizio in x8, argomenti in x0, x1, x2, risposta in x0. Ci sono anche 56 (openat), 57 (close), 62 (lseek) sui file del progetto, 214 (brk) e 222 (mmap) per lo heap, 278 (getrandom).`,
    ],
    [
      it`Libreria C`,
      '.data\nf: .asciz "%d\\n"\n.text\n.global main\nmain:\n    stp x29, x30, [sp, #-16]!\n    ldr x0, =f\n    mov w1, #42\n    bl printf\n    mov w0, #0\n    ldp x29, x30, [sp], #16\n    ret',
      it`printf, scanf, puts, malloc, free, strlen, atoi, sqrt e molte altre si chiamano con bl. Il programma comincia da main e conserva x30.`,
    ],
    [
      it`Numeri con la virgola`,
      it`x: .double 1.5\n\nldr x1, =x\nldr d0, [x1]\nfadd d0, d0, d0\nfcvtzs w0, d0\nfcmp d0, d1\nb.gt maggiore`,
      it`I registri d0–d31 contengono numeri a precisione doppia, s0–s31 la parte a precisione singola degli stessi.`,
    ],
    [
      it`Dati fra le istruzioni`,
      it`    ldr x0, indirizzo\n    …\nindirizzo: .quad testo`,
      it`Un dato scritto in .text dopo la fine di una funzione si legge con ldr e il nome dell’etichetta.`,
    ],
    [
      it`Macro e file`,
      it`.macro scrivi testo, quanti\n    ldr x1, =\\testo\n    mov x2, \\quanti\n.endm\n.include "comune.inc"`,
      it`.macro, .rept, .irp, .if, .equ, .req e .include funzionano come nell’assembler GNU. I file inclusi stanno nel progetto.`,
    ],
  ],
  limits: it`Il simulatore esegue le istruzioni di AArch64 più usate, intere e con la virgola, confrontate con un emulatore di riferimento. Legge la sintassi dell’assembler GNU e ciò che producono gcc e clang. Mancano le istruzioni che lavorano su molti numeri insieme (v0.4s), quelle dei processori ARM a 32 bit e i thread. Delle funzioni di libreria si vede l’effetto, non le istruzioni. Il codice macchina di ogni istruzione è lo stesso che produce l’assembler di LLVM.`,
};
