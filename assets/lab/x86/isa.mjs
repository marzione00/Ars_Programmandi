// The part of x86-64 the simulator knows: registers, instructions, and what each instruction does in words.
import {VECTORS,NAMES as VECTOR_NAMES,vector} from './vector.mjs';

const NAMES=[['rax','eax','ax','al'],['rcx','ecx','cx','cl'],['rdx','edx','dx','dl'],['rbx','ebx','bx','bl'],
  ['rsp','esp','sp','spl'],['rbp','ebp','bp','bpl'],['rsi','esi','si','sil'],['rdi','edi','di','dil'],
  ...Array.from({length:8},(_,i)=>['r'+(i+8),'r'+(i+8)+'d','r'+(i+8)+'w','r'+(i+8)+'b'])];
export const REGISTERS=new Map();
NAMES.forEach((names,r)=>names.forEach((name,i)=>REGISTERS.set(name,{kind:'reg',reg:r,size:[8,4,2,1][i],high:false,name})));
['ah','ch','dh','bh'].forEach((name,r)=>REGISTERS.set(name,{kind:'reg',reg:r,size:1,high:true,name}));
for(const [name,register] of VECTORS)REGISTERS.set(name,register);
// The registers with the point follow the others.
export const REGISTER_NAMES=[...NAMES.map(names=>names[0]),...VECTORS.keys()];
export const RSP=4;

// Conditions of jumps, set and cmov. Aliases share the test; the text completes "salta se …".
const CONDITIONS={
  e:['z','i valori confrontati sono uguali (ZF = 1)'],ne:['nz','i valori confrontati sono diversi (ZF = 0)'],
  l:['nge','il primo è minore del secondo, con segno (SF diverso da OF)'],ge:['nl','il primo è maggiore o uguale, con segno (SF uguale a OF)'],
  le:['ng','il primo è minore o uguale, con segno (ZF = 1 oppure SF diverso da OF)'],g:['nle','il primo è maggiore, con segno (ZF = 0 e SF uguale a OF)'],
  b:['c nae','il primo è minore, senza segno (CF = 1)'],ae:['nc nb','il primo è maggiore o uguale, senza segno (CF = 0)'],
  be:['na','il primo è minore o uguale, senza segno (CF = 1 oppure ZF = 1)'],a:['nbe','il primo è maggiore, senza segno (CF = 0 e ZF = 0)'],
  s:['','il risultato è negativo (SF = 1)'],ns:['','il risultato non è negativo (SF = 0)'],
  o:['','l’operazione con segno è traboccata (OF = 1)'],no:['','non c’è traboccamento con segno (OF = 0)'],
  p:['pe','il byte basso ha un numero pari di bit a 1 (PF = 1)'],np:['po','il byte basso ha un numero dispari di bit a 1 (PF = 0)'],
};
export const CONDITION=new Map();
for(const [name,[aliases,text]] of Object.entries(CONDITIONS))for(const alias of [name,...aliases.split(' ').filter(Boolean)])CONDITION.set(alias,{test:name,text});
// The same tests as e and ne, usually written after an operation and not after cmp.
CONDITION.set('z',{test:'e',text:'il risultato è zero (ZF = 1)'}).set('nz',{test:'ne',text:'il risultato non è zero (ZF = 0)'});

// operands: accepted shapes. r register, m memory, i immediate, x register or memory; the letters of one
// shape have the same size unless the instruction says otherwise. group: heading in the reference.
const I=(group,operands,text)=>({group,operands,text});
export const INSTRUCTIONS={
  mov:I('Trasferimento','xr rm xi','Copia il secondo operando nel primo. L’origine non cambia e i flag nemmeno.'),
  movzx:I('Trasferimento','rx','Copia un valore piccolo in un registro più grande e mette a zero i bit aggiunti (numeri senza segno).'),
  movsx:I('Trasferimento','rx','Copia un valore piccolo in un registro più grande ripetendo il bit del segno (numeri con segno).'),
  movsxd:I('Trasferimento','rx','Estende un valore con segno da 32 a 64 bit.'),
  lea:I('Trasferimento','rm','Calcola l’indirizzo scritto fra parentesi e lo mette nel registro, senza leggere la memoria.'),
  xchg:I('Trasferimento','xr rx','Scambia i due operandi.'),
  push:I('Stack','x i','Sottrae 8 a rsp e scrive l’operando in cima allo stack.'),
  pop:I('Stack','x','Legge il valore in cima allo stack, lo copia nell’operando e aggiunge 8 a rsp.'),
  add:I('Aritmetica','xr rm xi','Somma il secondo operando al primo.'),
  sub:I('Aritmetica','xr rm xi','Sottrae il secondo operando dal primo.'),
  adc:I('Aritmetica','xr rm xi','Somma il secondo operando e il riporto CF al primo.'),
  sbb:I('Aritmetica','xr rm xi','Sottrae dal primo il secondo operando e il prestito CF.'),
  inc:I('Aritmetica','x','Aggiunge 1. Non modifica CF.'),
  dec:I('Aritmetica','x','Sottrae 1. Non modifica CF.'),
  neg:I('Aritmetica','x','Cambia il segno (complemento a due).'),
  cmp:I('Confronto e salti','xr rm xi','Sottrae il secondo operando dal primo, butta il risultato e conserva i flag.'),
  test:I('Confronto e salti','xr rm xi','Calcola l’AND bit a bit, butta il risultato e conserva i flag. test rax, rax controlla se rax è zero.'),
  mul:I('Aritmetica','x','Moltiplica rax per l’operando, senza segno. Il prodotto di 128 bit va in rdx:rax.'),
  imul:I('Aritmetica','x rx rxi ri','Moltiplica con segno. Con un operando il prodotto va in rdx:rax, con due o tre nel primo registro.'),
  div:I('Aritmetica','x','Divide rdx:rax per l’operando, senza segno: quoziente in rax, resto in rdx. Prima della divisione rdx va azzerato.'),
  idiv:I('Aritmetica','x','Divide rdx:rax per l’operando, con segno: quoziente in rax, resto in rdx. Prima si usa cqo per estendere il segno.'),
  cbw:I('Aritmetica','','Estende il segno di al in ax.'),cwde:I('Aritmetica','','Estende il segno di ax in eax.'),cdqe:I('Aritmetica','','Estende il segno di eax in rax.'),
  cwd:I('Aritmetica','','Estende il segno di ax in dx:ax.'),cdq:I('Aritmetica','','Estende il segno di eax in edx:eax, prima di idiv a 32 bit.'),cqo:I('Aritmetica','','Estende il segno di rax in rdx:rax, prima di idiv a 64 bit.'),
  and:I('Bit','xr rm xi','AND bit a bit: resta 1 solo dove entrambi hanno 1. Serve a isolare dei bit.'),
  or:I('Bit','xr rm xi','OR bit a bit: 1 dove almeno uno dei due ha 1. Serve ad accendere dei bit.'),
  xor:I('Bit','xr rm xi','OR esclusivo bit a bit: 1 dove i bit sono diversi. xor eax, eax azzera rax.'),
  not:I('Bit','x','Inverte tutti i bit. Non modifica i flag.'),
  shl:I('Bit','xi xc x','Sposta i bit a sinistra: ogni posto moltiplica per 2.'),sal:I('Bit','xi xc x','Come shl.'),
  shr:I('Bit','xi xc x','Sposta i bit a destra inserendo zeri: ogni posto divide per 2 un numero senza segno.'),
  sar:I('Bit','xi xc x','Sposta i bit a destra ripetendo il segno: ogni posto divide per 2 un numero con segno, arrotondando verso il basso.'),
  rol:I('Bit','xi xc x','Ruota i bit a sinistra: quelli che escono rientrano da destra.'),
  ror:I('Bit','xi xc x','Ruota i bit a destra: quelli che escono rientrano da sinistra.'),
  bt:I('Bit','xr xi','Copia in CF il bit indicato dal secondo operando.'),
  bsf:I('Bit','rx','Trova la posizione del primo bit a 1 partendo dal meno significativo.'),
  bsr:I('Bit','rx','Trova la posizione del primo bit a 1 partendo dal più significativo.'),
  popcnt:I('Bit','rx','Conta i bit a 1.'),
  bswap:I('Bit','r','Inverte l’ordine dei byte del registro.'),
  jmp:I('Confronto e salti','l x','Continua dall’etichetta indicata.'),
  loop:I('Confronto e salti','l','Sottrae 1 a rcx e salta se rcx non è zero.'),
  jrcxz:I('Confronto e salti','l','Salta se rcx è zero.'),
  call:I('Funzioni','l x','Mette sullo stack l’indirizzo dell’istruzione successiva e salta alla funzione.'),
  ret:I('Funzioni','','Toglie dallo stack l’indirizzo di ritorno e riprende da lì.'),
  leave:I('Funzioni','','Chiude il record di attivazione: rsp torna a rbp e rbp viene ripristinato dallo stack.'),
  nop:I('Altro','','Non fa nulla.'),
  endbr64:I('Altro','','Segna un punto in cui un salto può arrivare. Non fa altro: serve a riconoscere i salti provocati da un attacco.'),
  int:I('Altro','i','int 0x80 chiede un servizio a Linux nel modo dei programmi a 32 bit: il numero è in eax, gli argomenti in ebx, ecx, edx.'),
  syscall:I('Altro','','Chiede un servizio al sistema operativo: il numero è in rax, gli argomenti in rdi, rsi, rdx. Modifica rcx e r11.'),
  hlt:I('Altro','','Nel laboratorio termina il programma. In un sistema reale un programma ordinario non può eseguirla.'),
  clc:I('Altro','','Azzera CF.'),stc:I('Altro','','Mette CF a 1.'),cmc:I('Altro','','Inverte CF.'),
  cld:I('Stringhe','','Le istruzioni sulle stringhe avanzano verso indirizzi crescenti.'),std:I('Stringhe','','Le istruzioni sulle stringhe procedono verso indirizzi decrescenti.'),
};
for(const [suffix,size,bytes] of [['b',1,'un byte'],['w',2,'due byte'],['d',4,'quattro byte'],['q',8,'otto byte']]){
  Object.assign(INSTRUCTIONS,{
    ['movs'+suffix]:{...I('Stringhe','',`Copia ${bytes} da [rsi] a [rdi] e fa avanzare entrambi.`),string:size},
    ['stos'+suffix]:{...I('Stringhe','',`Scrive ${bytes} da al, ax, eax o rax in [rdi] e fa avanzare rdi.`),string:size},
    ['lods'+suffix]:{...I('Stringhe','',`Legge ${bytes} da [rsi] in al, ax, eax o rax e fa avanzare rsi.`),string:size},
    ['scas'+suffix]:{...I('Stringhe','',`Confronta l’accumulatore con ${bytes} in [rdi] e fa avanzare rdi.`),string:size},
    ['cmps'+suffix]:{...I('Stringhe','',`Confronta ${bytes} in [rsi] con quelli in [rdi] e fa avanzare entrambi.`),string:size},
  });
}
// operands: whether the instruction has any; it tells movsd on strings from the one on numbers.
export function instruction(name,operands=false){
  const special=vector(name,operands);if(special)return {...special,operands:special.shape,name};
  if(Object.hasOwn(INSTRUCTIONS,name))return {name,...INSTRUCTIONS[name]};
  for(const [prefix,family,operands,text] of [
    ['cmov','cmov','rx','Copia il secondo operando nel primo soltanto se '],['set','set','x','Scrive 1 nel byte se la condizione è vera, altrimenti 0. La condizione: '],['j','j','l','Salta all’etichetta se '],
  ]){
    const condition=name.startsWith(prefix)&&CONDITION.get(name.slice(prefix.length));
    if(condition)return {name,family,condition:condition.test,group:'Confronto e salti',operands,text:text+condition.text+'.'};
  }
  return null;
}
export const MNEMONICS=[...VECTOR_NAMES,...Object.keys(INSTRUCTIONS),...[...CONDITION.keys()].flatMap(c=>['j'+c,'set'+c,'cmov'+c])];
