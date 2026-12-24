// The part of AArch64, the 64-bit instruction set of ARM, that the simulator knows: registers, conditions,
// instructions, and what each instruction does in words.
import {VECTORS,NAMES as VECTOR_NAMES,vector} from './vector.mjs';

export const SP=31,LR=30,FP=29;
export const REGISTERS=new Map();
for(let r=0;r<31;r++){REGISTERS.set('x'+r,{kind:'reg',reg:r,size:8,name:'x'+r});REGISTERS.set('w'+r,{kind:'reg',reg:r,size:4,name:'w'+r});}
for(const [name,reg,size,more] of [['sp',SP,8,{sp:true}],['wsp',SP,4,{sp:true}],['xzr',SP,8,{zero:true}],['wzr',SP,4,{zero:true}]])REGISTERS.set(name,{kind:'reg',reg,size,name,...more});
for(const [name,of] of [['lr','x30'],['fp','x29'],['ip0','x16'],['ip1','x17']])REGISTERS.set(name,{...REGISTERS.get(of)});
for(const [name,register] of VECTORS)REGISTERS.set(name,register);
// The registers with the point follow the others.
export const REGISTER_NAMES=[...Array.from({length:31},(_,r)=>'x'+r),'sp',...Array.from({length:32},(_,r)=>'d'+r)];

// Conditions: the code in the instruction, the flags they look at, and the text that completes «se …».
const CONDITIONS=[
  ['eq',['z'],'i valori confrontati sono uguali (Z = 1)'],['ne',['z'],'i valori confrontati sono diversi (Z = 0)'],
  ['cs',['c'],'il primo è maggiore o uguale, senza segno (C = 1)','hs'],['cc',['c'],'il primo è minore, senza segno (C = 0)','lo'],
  ['mi',['n'],'il risultato è negativo (N = 1)'],['pl',['n'],'il risultato non è negativo (N = 0)'],
  ['vs',['v'],'l’operazione con segno è traboccata (V = 1)'],['vc',['v'],'non c’è traboccamento con segno (V = 0)'],
  ['hi',['c','z'],'il primo è maggiore, senza segno (C = 1 e Z = 0)'],['ls',['c','z'],'il primo è minore o uguale, senza segno (C = 0 oppure Z = 1)'],
  ['ge',['n','v'],'il primo è maggiore o uguale, con segno (N uguale a V)'],['lt',['n','v'],'il primo è minore, con segno (N diverso da V)'],
  ['gt',['z','n','v'],'il primo è maggiore, con segno (Z = 0 e N uguale a V)'],['le',['z','n','v'],'il primo è minore o uguale, con segno (Z = 1 oppure N diverso da V)'],
];
export const CONDITION=new Map();
CONDITIONS.forEach(([name,looked,text,alias],code)=>{for(const each of [name,alias].filter(Boolean))CONDITION.set(each,{test:name,code,looked,text});});
export const opposite=name=>CONDITIONS[CONDITION.get(name).code^1][0];

const I=(group,form,text)=>({group,form,text});
// form: an example of the operands, for the messages and the reference.
export const INSTRUCTIONS={
  mov:I('Trasferimento','x0, x1','Copia il secondo operando, un registro o un numero, nel primo. I flag non cambiano.'),
  mvn:I('Trasferimento','x0, x1','Copia il registro invertendo tutti i bit.'),
  movz:I('Trasferimento','x0, #1234, lsl #16','Mette nel registro un numero di 16 bit, nella posizione indicata, e azzera gli altri bit.'),
  movk:I('Trasferimento','x0, #1234, lsl #16','Sostituisce 16 bit del registro nella posizione indicata e conserva gli altri.'),
  movn:I('Trasferimento','x0, #0','Mette nel registro il numero di 16 bit con tutti i bit invertiti.'),
  adr:I('Trasferimento','x0, etichetta','Calcola l’indirizzo dell’etichetta a partire dal pc e lo mette nel registro.'),
  adrp:I('Trasferimento','x0, etichetta','Calcola l’inizio della pagina da 4096 byte che contiene l’etichetta. Il resto si aggiunge con :lo12:.'),
  ldr:I('Memoria','x0, [x1]','Legge dalla memoria 8 byte (registro x) o 4 byte (registro w) e li mette nel registro.'),
  str:I('Memoria','x0, [x1]','Scrive nella memoria il contenuto del registro: 8 byte se è x, 4 se è w.'),
  ldrb:I('Memoria','w0, [x1]','Legge un byte e azzera gli altri bit del registro.'),
  strb:I('Memoria','w0, [x1]','Scrive nella memoria il byte basso del registro.'),
  ldrh:I('Memoria','w0, [x1]','Legge due byte e azzera gli altri bit del registro.'),
  strh:I('Memoria','w0, [x1]','Scrive nella memoria i due byte bassi del registro.'),
  ldrsb:I('Memoria','x0, [x1]','Legge un byte con segno e ripete il segno nei bit aggiunti.'),
  ldrsh:I('Memoria','x0, [x1]','Legge due byte con segno e ripete il segno nei bit aggiunti.'),
  ldrsw:I('Memoria','x0, [x1]','Legge quattro byte con segno e ripete il segno nei bit aggiunti.'),
  ldp:I('Memoria','x0, x1, [sp], #16','Legge due registri da posizioni consecutive della memoria.'),
  stp:I('Memoria','x0, x1, [sp, #-16]!','Scrive due registri in posizioni consecutive della memoria.'),
  add:I('Aritmetica','x0, x1, x2','Somma il secondo e il terzo operando e mette il risultato nel primo.'),
  sub:I('Aritmetica','x0, x1, x2','Sottrae il terzo operando dal secondo e mette il risultato nel primo.'),
  adds:I('Aritmetica','x0, x1, x2','Come add, e aggiorna i flag.'),
  subs:I('Aritmetica','x0, x1, x2','Come sub, e aggiorna i flag.'),
  adc:I('Aritmetica','x0, x1, x2','Somma i due registri e il riporto C.'),adcs:I('Aritmetica','x0, x1, x2','Somma i due registri e il riporto C, e aggiorna i flag.'),
  sbc:I('Aritmetica','x0, x1, x2','Sottrae il terzo registro dal secondo tenendo conto del prestito, segnalato da C = 0.'),sbcs:I('Aritmetica','x0, x1, x2','Come sbc, e aggiorna i flag.'),
  neg:I('Aritmetica','x0, x1','Cambia il segno (complemento a due).'),negs:I('Aritmetica','x0, x1','Cambia il segno e aggiorna i flag.'),
  mul:I('Aritmetica','x0, x1, x2','Moltiplica i due registri e conserva la parte bassa del prodotto.'),
  mneg:I('Aritmetica','x0, x1, x2','Moltiplica i due registri e cambia il segno.'),
  madd:I('Aritmetica','x0, x1, x2, x3','Moltiplica il secondo e il terzo registro e somma il quarto.'),
  msub:I('Aritmetica','x0, x1, x2, x3','Sottrae dal quarto registro il prodotto degli altri due. Dopo una divisione dà il resto.'),
  smull:I('Aritmetica','x0, w1, w2','Moltiplica due registri a 32 bit con segno: il prodotto ne occupa 64.'),
  umull:I('Aritmetica','x0, w1, w2','Moltiplica due registri a 32 bit senza segno: il prodotto ne occupa 64.'),
  smaddl:I('Aritmetica','x0, w1, w2, x3','Moltiplica due registri a 32 bit con segno e somma il quarto operando, a 64 bit.'),umaddl:I('Aritmetica','x0, w1, w2, x3','Moltiplica due registri a 32 bit senza segno e somma il quarto operando, a 64 bit.'),
  smsubl:I('Aritmetica','x0, w1, w2, x3','Sottrae dal quarto operando il prodotto di due registri a 32 bit con segno.'),umsubl:I('Aritmetica','x0, w1, w2, x3','Sottrae dal quarto operando il prodotto di due registri a 32 bit senza segno.'),
  smnegl:I('Aritmetica','x0, w1, w2','Moltiplica due registri a 32 bit con segno e cambia il segno del prodotto.'),umnegl:I('Aritmetica','x0, w1, w2','Moltiplica due registri a 32 bit senza segno e cambia il segno del prodotto.'),
  smulh:I('Aritmetica','x0, x1, x2','Dà la metà alta del prodotto a 128 bit, con segno.'),umulh:I('Aritmetica','x0, x1, x2','Dà la metà alta del prodotto a 128 bit, senza segno.'),
  sdiv:I('Aritmetica','x0, x1, x2','Divide il secondo registro per il terzo, con segno, e scarta il resto. Una divisione per zero dà 0.'),
  udiv:I('Aritmetica','x0, x1, x2','Divide il secondo registro per il terzo, senza segno, e scarta il resto. Una divisione per zero dà 0.'),
  cmp:I('Confronto e salti','x0, x1','Sottrae il secondo operando dal primo, butta il risultato e conserva i flag.'),
  cmn:I('Confronto e salti','x0, #1','Somma i due operandi, butta il risultato e conserva i flag.'),
  tst:I('Confronto e salti','x0, #1','Calcola l’AND bit a bit, butta il risultato e conserva i flag.'),
  ccmp:I('Confronto e salti','x0, #5, #0, ge','Se la condizione è vera confronta i due operandi, altrimenti mette nei flag il numero indicato.'),
  ccmn:I('Confronto e salti','x0, #5, #0, ge','Se la condizione è vera confronta con l’opposto del secondo operando, altrimenti mette nei flag il numero indicato.'),
  b:I('Confronto e salti','etichetta','Continua dall’etichetta indicata.'),
  cbz:I('Confronto e salti','x0, etichetta','Salta se il registro è zero.'),cbnz:I('Confronto e salti','x0, etichetta','Salta se il registro non è zero.'),
  tbz:I('Confronto e salti','x0, #0, etichetta','Salta se il bit indicato vale 0.'),tbnz:I('Confronto e salti','x0, #0, etichetta','Salta se il bit indicato vale 1.'),
  csel:I('Confronto e salti','x0, x1, x2, lt','Copia il secondo registro se la condizione è vera, altrimenti il terzo.'),
  csinc:I('Confronto e salti','x0, x1, x2, lt','Copia il secondo registro se la condizione è vera, altrimenti il terzo aumentato di 1.'),
  csinv:I('Confronto e salti','x0, x1, x2, lt','Copia il secondo registro se la condizione è vera, altrimenti il terzo con i bit invertiti.'),
  csneg:I('Confronto e salti','x0, x1, x2, lt','Copia il secondo registro se la condizione è vera, altrimenti l’opposto del terzo.'),
  cset:I('Confronto e salti','x0, eq','Mette 1 nel registro se la condizione è vera, altrimenti 0.'),csetm:I('Confronto e salti','x0, eq','Mette −1 nel registro se la condizione è vera, altrimenti 0.'),
  cinc:I('Confronto e salti','x0, x1, eq','Copia il registro, aumentato di 1 se la condizione è vera.'),cinv:I('Confronto e salti','x0, x1, eq','Copia il registro, con i bit invertiti se la condizione è vera.'),cneg:I('Confronto e salti','x0, x1, mi','Copia il registro, con il segno cambiato se la condizione è vera.'),
  and:I('Bit','x0, x1, x2','AND bit a bit: resta 1 solo dove entrambi hanno 1.'),ands:I('Bit','x0, x1, x2','Come and, e aggiorna i flag.'),
  orr:I('Bit','x0, x1, x2','OR bit a bit: 1 dove almeno uno dei due ha 1.'),
  eor:I('Bit','x0, x1, x2','OR esclusivo bit a bit: 1 dove i bit sono diversi.'),
  bic:I('Bit','x0, x1, x2','Azzera nel secondo operando i bit che valgono 1 nel terzo.'),bics:I('Bit','x0, x1, x2','Come bic, e aggiorna i flag.'),
  orn:I('Bit','x0, x1, x2','OR fra il secondo operando e il terzo con i bit invertiti.'),eon:I('Bit','x0, x1, x2','OR esclusivo fra il secondo operando e il terzo con i bit invertiti.'),
  lsl:I('Bit','x0, x1, #3','Sposta i bit a sinistra: ogni posto moltiplica per 2.'),
  lsr:I('Bit','x0, x1, #3','Sposta i bit a destra inserendo zeri: ogni posto divide per 2 un numero senza segno.'),
  asr:I('Bit','x0, x1, #3','Sposta i bit a destra ripetendo il segno.'),
  ror:I('Bit','x0, x1, #3','Ruota i bit a destra: quelli che escono rientrano da sinistra.'),
  extr:I('Bit','x0, x1, x2, #8','Prende un registro intero dai due registri affiancati, a partire dal bit indicato.'),
  ubfx:I('Bit','x0, x1, #8, #4','Estrae dei bit consecutivi, dalla posizione indicata, e li porta in basso.'),
  sbfx:I('Bit','x0, x1, #8, #4','Come ubfx, ma ripete il segno del campo estratto.'),
  ubfiz:I('Bit','x0, x1, #8, #4','Prende i bit bassi e li porta alla posizione indicata, con zeri intorno.'),sbfiz:I('Bit','x0, x1, #8, #4','Come ubfiz, ma ripete il segno del campo.'),
  bfi:I('Bit','x0, x1, #8, #4','Inserisce i bit bassi del secondo registro nella posizione indicata del primo.'),
  bfxil:I('Bit','x0, x1, #8, #4','Estrae dei bit dal secondo registro e li inserisce in basso nel primo.'),
  sxtb:I('Bit','x0, w1','Estende un byte con segno a tutto il registro.'),sxth:I('Bit','x0, w1','Estende due byte con segno a tutto il registro.'),sxtw:I('Bit','x0, w1','Estende quattro byte con segno a 64 bit.'),
  uxtb:I('Bit','w0, w1','Conserva il byte basso e azzera il resto.'),uxth:I('Bit','w0, w1','Conserva i due byte bassi e azzera il resto.'),
  clz:I('Bit','x0, x1','Conta gli zeri a partire dal bit più significativo.'),cls:I('Bit','x0, x1','Conta quanti bit, dopo il primo, ripetono il segno.'),
  rbit:I('Bit','x0, x1','Inverte l’ordine dei bit.'),rev:I('Bit','x0, x1','Inverte l’ordine dei byte.'),rev16:I('Bit','x0, x1','Inverte i byte dentro ogni gruppo di due.'),rev32:I('Bit','x0, x1','Inverte i byte dentro ogni gruppo di quattro.'),
  bl:I('Funzioni','funzione','Mette in x30 l’indirizzo dell’istruzione successiva e salta alla funzione.'),
  blr:I('Funzioni','x0','Come bl, verso l’indirizzo contenuto nel registro.'),br:I('Funzioni','x0','Continua dall’indirizzo contenuto nel registro.'),
  ret:I('Funzioni','','Riprende dall’indirizzo contenuto in x30, dove bl lo ha messo.'),
  svc:I('Altro','#0','Chiede un servizio al sistema operativo: il numero è in x8, gli argomenti in x0, x1, x2, la risposta in x0.'),
  nop:I('Altro','','Non fa nulla.'),
  brk:I('Altro','#0','Ferma il programma: serve ai debugger per i punti di arresto.'),
};
const LONG={ldur:'ldr',stur:'str',ldurb:'ldrb',sturb:'strb',ldurh:'ldrh',sturh:'strh',ldursb:'ldrsb',ldursh:'ldrsh',ldursw:'ldrsw'};
export function instruction(name){
  const special=vector(name);if(special)return {...special};
  if(Object.hasOwn(INSTRUCTIONS,name))return {name,...INSTRUCTIONS[name]};
  if(Object.hasOwn(LONG,name))return {name:LONG[name],unscaled:true,...INSTRUCTIONS[LONG[name]]};
  const condition=/^b\.?(\w\w)$/.test(name)&&CONDITION.get(name.slice(-2));
  return condition?{name:'b.'+name.slice(-2),family:'b',condition:condition.test,...I('Confronto e salti','etichetta','Salta all’etichetta se '+condition.text+'.')}:null;
}
export const MNEMONICS=[...VECTOR_NAMES,...Object.keys(INSTRUCTIONS),...Object.keys(LONG),...[...CONDITION.keys()].map(name=>'b.'+name)];
