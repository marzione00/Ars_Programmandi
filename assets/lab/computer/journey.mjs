// What a step of any program does in the whole computer. It starts from what the other views already know, the
// accesses to the memory with the level where each has been found and the requests to the kernel, and makes of
// them a few legs over the board: which parts work, what goes along which wire, how long it takes.
import {locate} from './dram.mjs';

const cut=(text,length)=>text.length>length?text.slice(0,length-1)+'…':text,number=n=>n.toLocaleString('it-IT'),MOST=3;
// Nanoseconds of what does not depend on the clock of the processor. A small computer has a slower disk.
export const TIMES={chiamata:250,disco:80000,scheda:1000000,tasto:8000000,schermo:16700000,avvio:20e9};
// What the step looks for, in words: «conto», il nome v, il dato a 0x7ffe…
export const called=what=>what==='istruzione'?'l’istruzione':/^stack\b/.test(what)?'lo '+cut(what,26):/^(?:il|lo|la|i|gli|le|un|una) |^l’|^un’/.test(what)?cut(what,30):/^0x/.test(what)?'il dato a '+what:`«${cut(what,26)}»`;
const listed=items=>{const names=[...new Set(items.map(({what})=>called(what)))],shown=names.slice(0,2),more=names.length-shown.length;return {text:shown.join(more?', ':' e ')+(more?more===1?' e un altro valore':` e altri ${more} valori`:''),one:names.length===1};};
const blocksOf=items=>items.flatMap(({blocks})=>blocks);

// accesses: see MemoryWork. events: see ProgramCalls and MachineCalls. small: the computer has a single board.
// known: the addresses are those of the program. lines: the last ones on the screen, before and after the step.
export function journey({accesses=[],events=[],small=false,known=false,lines={before:[],after:[]}}){
  // The instruction of a processor comes first, then its data.
  const legs=[...memory(accesses.filter(({code})=>code),known),...memory(accesses.filter(({code})=>!code),known)],ghz=small?2.4:4,view={small,lines},done=events.map(event=>({event,leg:device(event,view)})).filter(({leg})=>leg),shown=done.slice(-MOST);
  const outside=shown.map(({leg})=>({...leg,when:'Execute',cycles:Math.round((leg.ns??TIMES.chiamata)*ghz)})),waits=events.filter(({type})=>type==='attesa'),said=waits.some(({buffer})=>!buffer)&&!events.some(({text})=>text)?' Il testo da scrivere è ancora nella memoria del programma: lo schermo non cambia.':waits.some(({buffer})=>buffer==='per il file')&&!events.some(({device,name})=>device==='file'&&name==='write')?' Il testo per il file è ancora nella memoria del programma: sul disco non cambia nulla.':'';
  // When the step does nothing but ask, what it reads on the way does not deserve a leg of its own.
  if(!legs.length&&!outside.length)legs.push(inside(accesses));
  // An instruction that is already in the nearest cache is still fetched, before what it asks for.
  else if(accesses.some(({code,level})=>code&&level===0))legs.unshift(fetched());
  legs.push(...outside);
  if(said)legs.at(-1).words+=said;
  return legs;
}
function fetched(){
  return {when:'Fetch',title:'L’istruzione dalla cache L1',frame:'nucleo',opens:'nucleo',cycles:4,words:'L’istruzione è già nella cache più vicina: il nucleo la preleva in 4 cicli e la decodifica, senza uscire dal processore.',lights:[[0,'l1','Legge'],[.3,'core','Chiama']],moves:[[.1,.45,'l2Core','Legge','istruzione'],[.55,.92,'inside','Chiama']]};
}
function inside(accesses){
  const data=accesses.filter(({code})=>!code),count=data.reduce((sum,{blocks,count:n})=>sum+Math.max(n||0,blocks.length),0),code=accesses.length>data.length;
  return {title:'Dentro il nucleo',frame:'nucleo',opens:'nucleo',cycles:Math.max(1,accesses.reduce((sum,{cycles})=>sum+cycles,0)),
    words:(count?`${code?'L’istruzione e ':''}${count===1?(code?'il valore richiesto sono':'Il valore richiesto è'):`${code?'i':'I'} ${number(count)} valori richiesti sono`} già nella cache L1, a 4 cicli di distanza.`:`Il lavoro resta nei registri e nell’unità di calcolo${code?'; anche l’istruzione era già nella cache L1':''}.`)+' Nessun segnale esce dal processore: il resto del calcolatore non se ne accorge.',
    lights:[[0,'core','Valuta'],...(count||code?[[.25,'l1','Legge']]:[])],moves:[[.12,.5,'inside','Valuta'],[.55,.92,'inside','Assegna']]};
}
// ---- The memory: what is found in the caches of the chip, then what comes from the RAM.
function memory(accesses,known){
  const legs=[],when=accesses[0]?.code?'Fetch':'Memory',near=accesses.filter(({level})=>level===1||level===2),far=accesses.filter(({level})=>level===3);
  if(near.length&&far.length<3){
    const deep=Math.max(...near.map(({level})=>level)),name='L'+(deep+1),{text,one}=listed(near);
    legs.push({when,title:when==='Fetch'?'L’istruzione dalla cache '+name:'Dalla cache '+name,frame:'nucleo',opens:'cache',cycles:near.reduce((sum,{cycles})=>sum+cycles,0),
      words:`Nella cache L1 ${one?'non c’è':'non ci sono'} più ${text}: ${one?'il blocco arriva':'i blocchi arrivano'} da ${name}, dentro lo stesso processore. La scheda madre resta ferma.`,
      lights:[[0,'core','Legge'],[.36,deep===2?'l3':'l2','Crea'],[.9,'l1','Assegna']],moves:deep===2?[[.08,.36,'coreL3','Legge','','address'],[.5,.88,'l3Core','Assegna','64 byte']]:[[.08,.36,'coreL2','Legge','','address'],[.5,.88,'l2Core','Assegna','64 byte']]});
  }
  if(far.length){
    const blocks=blocksOf(far).filter(({level})=>level===3),writes=far.every(({write})=>write),code=far.every(({code})=>code),many=blocks.length>1,at=blocks[0].block*64n,{text,one}=listed(far),tag=known?'0x'+at.toString(16):'indirizzo',amount=many?`${number(blocks.length)} blocchi`:'64 byte';
    legs.push({when,title:code?'L’istruzione dalla RAM':'Fino alla RAM',frame:'memoria',opens:'ram',cycles:far.reduce((sum,{cycles})=>sum+cycles,0),blocks,place:locate(at),
      words:`${writes&&!code?`${text[0].toUpperCase()+text.slice(1)} ${one?'va scritto':'vanno scritti'} in un punto della memoria che nessuna cache contiene`:`In nessuna cache ${one?'c’è':'ci sono'} ${text}`}. Il controllore di memoria manda ${many?'gli indirizzi':'l’indirizzo'} alla RAM, che risponde con ${many?`${number(blocks.length)} blocchi di 64 byte`:'un blocco intero, 64 byte'}. ${writes&&!code?'La modifica resta nella cache e torna nella RAM più tardi.':code?'Contiene anche le istruzioni seguenti, che costeranno 4 cicli.':'Contiene anche i dati vicini, che da ora costano 4 cicli.'}`,
      lights:[[0,'core','Legge'],[.12,'l3','Legge'],[.2,'mc','Legge'],[.24,'c-ram','Crea'],[.42,'ram','Crea'],[.94,'l1','Assegna']],
      moves:[[.03,.12,'coreL3','Legge','','address'],[.14,.2,'l3Mc','Legge','','address'],[.22,.42,'mcRam','Legge',tag,'address'],[.54,.8,'ramL3','Crea',amount],[.83,.95,'l3Core','Assegna',cut(far[0].code?'istruzione':far[0].what.replace(/^il (?:valore di|nome) /,''),16)]]});
  }
  return legs;
}
// ---- The devices, from the requests to the kernel.
function device(event,{small,lines}){
  const {type,name,device:who,file='',writing,refused,start}=event,named=file?`«${cut(file,24)}»`:'il file',disk=small?'la scheda microSD':'il disco',wait=small?TIMES.scheda:TIMES.disco;
  const kernel=(title,words,more={})=>({title,words,frame:'nucleo',opens:'sistema',lights:[[0,'core','Chiama']],moves:[[.1,.45,'inside','Chiama'],[.55,.9,'inside','Assegna']],...more});
  if(type==='eccezione')return kernel('Il processore si interrompe','L’istruzione non può essere completata. Il nucleo sospende il programma e passa da solo alla funzione del kernel che se ne occupa: ne trova l’indirizzo in una tabella preparata all’avvio.',{lights:[[0,'core','Errore']],moves:[[.1,.6,'inside','Errore',event.vector??'']]});
  if(type!=='chiamata')return null;
  if(who==='schermo'){
    const text=(event.text??'').trim().split('\n').at(-1);
    return {title:'Dal programma allo schermo',frame:'schermo',opens:'schermo',ns:TIMES.schermo,cycles:0,
      words:`Il kernel copia i byte nella RAM, dove li legge la finestra del terminale. ${small?'La parte grafica dello stesso chip':'La scheda grafica, lungo le corsie PCI Express,'} trasforma le lettere in punti colorati. Lo schermo ridisegna l’immagine 60 volte al secondo: il testo compare al prossimo giro.`,
      lights:[[0,'core','Chiama'],[.3,'ram','Assegna'],[.46,small?'c-hdmi':'c-pcie','Crea'],[.6,'gpu','Crea'],[.92,'monitor','Stampa']],screen:[[0,lines.before],[.92,lines.after]],
      moves:[[.03,.13,'coreIo','Chiama','write','address'],[.14,.3,'ioRam','Assegna',cut(text,12)||'a capo'],[.36,.46,'ramMc','Crea'],[.47,.6,'cpuGpu','Crea',cut(text,12)||'a capo'],[.68,.92,'gpuMon','Stampa','punti']]};
  }
  if(who==='tastiera')return {title:'Dalla tastiera al programma',frame:'tastiera',opens:'tastiera',ns:TIMES.tasto,cycles:0,
    words:`Il programma aspetta e il nucleo lavora per altri. ${small?'Il controllore USB':'Il controllore USB, nel chipset,'} chiede alla tastiera centinaia di volte al secondo se ci sono novità. Quando arriva un tasto scrive il suo codice nella RAM e interrompe il processore: il kernel lo legge e lo consegna al programma.`,
    lights:[[.02,'key','Stampa'],[.02,'keyboard','Stampa'],[.3,'chipset','Stampa'],[.62,'core','Chiama'],[.95,'ram','Assegna']],
    moves:[[.06,.28,'keyUsb','Stampa',[...event.typed??''][0]??'tasto'],[.36,.6,'usbCpu','Errore','interruzione','address'],[.66,.74,'ioCore','Chiama'],[.78,.95,'ioRam','Assegna',cut(event.typed||'caratteri',12)]]};
  if(who==='file'){
    if(name==='close')return kernel('Il file si chiude',writing?`Il kernel libera il descrittore. Ciò che è stato scritto è ancora nella RAM: ${disk} lo riceve più tardi.`:'Il kernel libera il descrittore: è una riga di una tabella che sta in memoria, nessun altro componente viene chiamato.');
    if(refused)return kernel('Un file che non c’è',`Il kernel cerca ${named} nell’elenco della cartella, che di solito è già nella RAM, e non lo trova: risponde con un errore senza chiedere dati al disco.`,{lights:[[0,'core','Errore']],moves:[[.1,.6,'inside','Errore']]});
    if(name==='write'||name==='pwrite64')return {title:'Verso il disco, più tardi',frame:'disco',opens:'disco',ns:TIMES.chiamata,cycles:0,
      words:`Il kernel copia i byte in una zona propria della RAM e risponde subito. ${small?'La scheda microSD':'Il disco'} li riceve più tardi, anche dopo alcuni secondi, insieme ad altri: per questo un disco esterno si toglie solo dopo averlo espulso.`,
      lights:[[0,'core','Chiama'],[.36,'ram','Assegna'],[.6,'c-ssd','Crea'],[.94,'ssd','Crea']],moves:[[.03,.12,'coreIo','Chiama','write','address'],[.14,.36,'ioRam','Assegna','byte'],[.62,.94,'ramDisk','Crea','più tardi']]};
    const reading=name==='read'||name==='pread64';
    return {title:start?'Il programma viene letto':reading?'Dal disco alla RAM':'Il kernel cerca il file',frame:'disco',opens:'disco',ns:wait,cycles:0,
      words:reading?`${small?'La scheda':'Il disco'} deposita i dati nella RAM senza farli passare dai nuclei: è l’accesso diretto alla memoria, DMA. Intanto il processore lavora per altri; un’interruzione avvisa alla fine. Se il file è stato usato da poco il kernel ne ha già una copia nella RAM, e il disco resta fermo.`
        :`Il kernel segue le cartelle fino a ${named}. Quelle usate da poco sono già nella RAM; le altre arrivano dal disco, a blocchi, senza passare dai nuclei.`,
      lights:[[0,'core','Chiama'],[.1,'c-ssd','Chiama'],[.26,'ssd','Legge'],[.72,'ram','Crea'],[.94,'core','Errore']],
      moves:[[.03,.24,'cpuDisk','Chiama',reading?'leggi':cut(file||'cartella',14),'address'],[.42,.72,'diskRam','Crea',event.size?number(event.size)+' byte':'4096 byte'],[.78,.94,'diskCpu','Errore','fatto','address']]};
  }
  if(who==='memoria')return {title:'Nuove pagine di memoria',frame:'memoria',opens:'ram',ns:TIMES.chiamata,cycles:0,
    words:'Il kernel annota le nuove pagine in una tabella, che sta anch’essa nella RAM. La memoria vera viene assegnata soltanto quando il programma la usa per la prima volta.',lights:[[0,'core','Chiama'],[.5,'ram','Crea']],moves:[[.04,.16,'coreL3','Chiama','','address'],[.18,.26,'l3Mc','Chiama','','address'],[.28,.5,'mcRam','Crea','tabella']]};
  if(name==='execve')return {title:'Il programma arriva dal disco',frame:'disco',opens:'disco',ns:wait,cycles:0,
    words:`Il kernel prepara il processo e fa portare nella RAM le pagine di ${named} che servono per cominciare. Poi il nucleo preleva la prima istruzione.`,
    lights:[[0,'core','Chiama'],[.08,'c-ssd','Chiama'],[.22,'ssd','Legge'],[.6,'ram','Crea'],[.94,'core','Assegna']],moves:[[.03,.2,'cpuDisk','Chiama',cut(file,14),'address'],[.3,.6,'diskRam','Crea','istruzioni'],[.7,.86,'ramL3','Legge','istruzioni'],[.88,.95,'l3Core','Assegna']]};
  if(/^(?:exit|exit_group)$/.test(name))return kernel('Il processo finisce','Il nucleo passa a un altro lavoro. Le pagine del programma tornano libere, ma nella RAM i loro bit restano finché qualcuno non li riscrive: il kernel azzera una pagina prima di darla a un altro programma.');
  if(name==='tgkill')return kernel('Il processo viene chiuso','Il kernel chiude il processo e il nucleo passa a un altro lavoro. Le pagine del programma tornano libere.',{lights:[[0,'core','Errore']],moves:[[.1,.6,'inside','Errore','SIGABRT']]});
  if(/nanosleep/.test(name))return kernel('Una pausa','Il kernel prepara un contatore, mosso dal quarzo della scheda, e dà il nucleo ad altri. Se nessuno ha lavoro il nucleo si ferma e consuma molto meno. Alla fine del conto un’interruzione fa ripartire il programma.',{lights:[[0,'clock','Legge'],[.7,'core','Assegna']],moves:[[.72,.95,'inside','Assegna']],opens:'corrente'});
  return kernel('Una risposta del kernel','Ciò che serve è già nella memoria del kernel: risponde il nucleo stesso, senza chiamare altri componenti.');
}
