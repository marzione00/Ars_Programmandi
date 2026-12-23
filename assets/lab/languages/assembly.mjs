import {AssemblyEngine} from '../engines/assembly.mjs';
import processor from '../x86/processor.mjs';
import {INSTRUCTIONS,instruction} from '../x86/isa.mjs';

const GROUPS=['Trasferimento','Aritmetica','Bit','Confronto e salti','Stack','Funzioni','Stringhe','Altro'];
const JUMPS=['je','jne','jl','jle','jg','jge','jb','jbe','ja','jae','js','jns','sete','cmovl'];
const reference=GROUPS.map(group=>[group,[...Object.entries(INSTRUCTIONS).filter(([name,item])=>item.group===group&&(!item.string||name.endsWith('b'))),...(group==='Confronto e salti'?JUMPS.map(name=>[name,instruction(name)]):[])].map(([name,item])=>[name,item.text])]);

export default {
  id:'assembly',name:'Assembly x86',mark:'86',file:'programma.asm',extensions:['asm','s'],grammar:'assembly',comment:'; ',indent:'    ',
  opens:/^[.\w]+:\s*(?:;.*)?$/,
  symbols:['rax','rbx','rcx','rdx','rsi','rdi','[',']',',',':','+','*','0x',';'],
  engine:()=>new AssemblyEngine(processor),processor,
  start:'Preparazione del simulatore',
  inspector:'Processore',debug:true,
  template:'section .data\n    testo db "Ciao!", 10\n    lunghezza equ $ - testo\n\nsection .text\nglobal _start\n\n_start:\n    mov rax, 1          ; servizio 1: write\n    mov rdi, 1          ; 1 = schermo\n    mov rsi, testo      ; indirizzo del testo\n    mov rdx, lunghezza  ; quanti byte\n    syscall\n\n    mov rax, 60         ; servizio 60: exit\n    mov rdi, 0          ; codice 0 = tutto bene\n    syscall\n',
  // A check is written after the program of the student, in the same source.
  checkFile:'verifica.asm',checkPrefix:'@SORGENTE@\nsection .text\n',
  errors:[],
  places(text){return [...text.matchAll(/^([^\s:]+):(\d+):/gm)].map(m=>({path:m[1],line:Number(m[2])}));},
  summary:text=>text,
  describe:name=>instruction(name)?.text??'',
  reference,
  guide:[
    ['Vedere l’esecuzione','Fetch · Decode · Execute · Memory · Write back · PC','Al rallentatore mostra, per qualunque programma, che cosa si muove fra RAM, CPU e schermo. Le fasi di un’istruzione si riaprono premendone il nome; la barra del tempo riporta a un’istruzione già eseguita. Ogni fase del ciclo di von Neumann ha un colore: giallo Fetch, viola Decode, rosa Execute, azzurro Memory, verde Write back, avorio PC. A istruzione conclusa restano visibili tutti i percorsi; una fase tratteggiata non serve a quell’istruzione. Programma e dati stanno nella stessa RAM e percorrono lo stesso bus. Un processore reale sovrappone le fasi di molte istruzioni e tiene copie della RAM nelle cache: qui si seguono una alla volta.'],
    ['Un’istruzione','mov rax, 5\nadd rax, rbx','Prima la destinazione, poi l’origine. Il testo dopo ; è un commento.'],
    ['Registri','rax  eax  ax  al','Lo stesso registro visto a 64, 32, 16 e 8 bit. Scrivere eax azzera la metà alta di rax.'],
    ['Memoria','mov rax, [rbx]\nmov byte [rdi + rcx], 0\nlea rsi, [tabella + rax*8]','Le parentesi quadre indicano il contenuto della memoria a quell’indirizzo.'],
    ['Dati','section .data\n    n dq 42\n    testo db "ciao", 10, 0\nsection .bss\n    spazio resb 64','db, dw, dd, dq occupano 1, 2, 4, 8 byte per valore; resb riserva byte a zero.'],
    ['Decidere','cmp rax, 10\njl minore','cmp prepara i flag, il salto li legge. jl e jg valgono per numeri con segno, jb e ja senza segno.'],
    ['Ripetere','    mov rcx, 5\n.giro:\n    dec rcx\n    jnz .giro','Le etichette che cominciano con un punto valgono dentro l’ultima etichetta principale.'],
    ['Funzioni','    mov rdi, 3\n    call quadrato\n\nquadrato:\n    mov rax, rdi\n    imul rax, rdi\n    ret','Gli argomenti vanno in rdi, rsi, rdx, rcx, r8, r9; il risultato in rax. rbx, rbp, r12-r15 vanno restituiti come erano.'],
    ['Sistema operativo','mov rax, 60\nmov rdi, 0\nsyscall','0 legge, 1 scrive, 60 termina. Numero del servizio in rax, argomenti in rdi, rsi, rdx.'],
  ],
  limits:'Il simulatore esegue le istruzioni intere più usate di x86-64, confrontate con un processore reale. Legge la sintassi Intel di NASM e quella dell’assembler GNU con .intel_syntax noprefix. Le istruzioni in virgola mobile e vettoriali non sono disponibili. Il codice macchina di ogni istruzione è quello che produce NASM.',
};
