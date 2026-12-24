// What a program asks of the operating system, step by step, and where an exception goes: the one of the
// processor through the kernel, the one of the language back along the calls. The requests are those that the
// same program makes under Linux on x86-64, written as strace lists them.
import {SERVICES,REFUSED} from '../asm/system.mjs';
import {OpenFiles,opened} from './files.mjs';

const encoder=new TextEncoder(),bytes=text=>encoder.encode(text).length,cut=(text,length)=>text.length>length?text.slice(0,length-1)+'…':text;
const quoted=text=>'"'+cut(text,26).replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\n/g,'\\n').replace(/\t/g,'\\t')+'"',many=n=>n===1?'un byte':`${n.toLocaleString('it-IT')} byte`;
export const DEVICES=['schermo','tastiera','file','memoria','processi'];

// between: who stands between the program and the kernel. start: what the kernel starts, and what that asks by
// itself. waits: the library keeps the text until the end of a line. says: what the text goes through.
export const HOSTS={
  python:{between:'Interprete e libreria',start:[['execve','python3','python3", "programma.py'],['openat','programma.py']],waits:true,says:'print consegna il testo alla libreria'},
  r:{between:'Interprete e libreria',start:[['execve','Rscript','Rscript", "script.R'],['openat','script.R']],waits:false,says:'R consegna il testo alla libreria'},
  java:{between:'Macchina virtuale',start:[['execve','java','java", "Main'],['openat','Main.class']],waits:false,says:'System.out consegna il testo alla macchina virtuale'},
  cpp:{between:'Libreria di C++',start:[['execve','./programma','./programma']],waits:true,says:'std::cout consegna il testo alla libreria'},
  processore:{between:'',start:[['execve','./programma','./programma']],waits:false,says:''},
};
const PROCESS={
  python:'Il processo che nasce è l’interprete, un programma già tradotto. Il tuo script è un file di testo: l’interprete lo apre e lo legge.',
  r:'Il processo che nasce è l’interprete, un programma già tradotto. Il tuo script è un file di testo: l’interprete lo apre e lo legge.',
  java:'Il processo che nasce è la macchina virtuale, un programma già tradotto. Il bytecode è un file che la macchina virtuale apre e legge.',
  cpp:'Il processo che nasce è il tuo programma: il file eseguibile contiene già le istruzioni del processore.',
  processore:'Il processo che nasce è il tuo programma: il file eseguibile contiene già le istruzioni del processore.',
};
// The expressions that ask something of the operating system, besides those that write on the screen.
const INPUT={python:/\binput\s*\(|\bstdin\b/,cpp:/\bcin\b|\bgetline\s*\(/,java:/\.(?:next(?:Int|Line|Double|Long|Boolean)|readLine)\s*\(/,r:/\breadline\s*\(|\bstdin\b/};
// The functions that open a file, use it and close it: those that write, then those that read. For the files
// that stay open see files.mjs.
const FILES={
  python:[/\.(?:write_(?:text|bytes)|to_csv)\s*\(|\bsave(?:txt)?\s*\(\s*["']/,/\.read_(?:text|bytes)\s*\(|\bread_csv\s*\(|\b(?:loadtxt|genfromtxt|load)\s*\(\s*["']/],cpp:[],
  java:[/\bFiles\s*\.\s*write(?:String)?\s*\(/,/\bFiles\s*\.\s*(?:read\w*|lines)\s*\(/],
  r:[/\b(?:write\.csv2?|write\.table|saveRDS|writeLines)\s*\(/,/\b(?:read\.csv2?|read\.table|read\.delim|readLines|readRDS|scan)\s*\(/],
};
const SLEEP=/\b(?:time\.sleep|Thread\.sleep|Sys\.sleep|sleep_for)\s*\(/,NOT_A_FILE=/\btext\s*=|textConnection/;
const BLOCKS=['For','ForRange','While','DoWhile','If','With','Try','TryStar','Match','Switch'],DEFINITIONS=['FunctionDef','FunctionDecl','ClassDef','AsyncFunctionDef'];

const call=(name,device,line,said,more={})=>({type:'chiamata',name,device,line:`${name}(${line}`,said,...more});
const writes=(descriptor,text)=>call('write','schermo',`${descriptor}, ${quoted(text)}, ${bytes(text)}) = ${bytes(text)}`,`Il kernel controlla che i byte appartengano al programma, li consegna allo schermo e risponde quanti ne ha scritti: ${bytes(text).toLocaleString('it-IT')}.`,{asks:many(bytes(text)),answers:String(bytes(text)),text});
const told=(text,{between})=>({...writes(2,text),report:true,said:`Nessuno ha raccolto l’eccezione. ${{'Macchina virtuale':'La macchina virtuale','Libreria di C++':'La libreria'}[between]??'L’interprete'} scrive il messaggio sul descrittore 2, quello degli errori, poi termina il processo.`});
const ends=code=>call('exit_group','processi',`${code}) = ?`,`Il kernel chiude il processo: riprende la memoria, chiude i file rimasti aperti e conserva il codice di uscita, ${code}, per chi ha avviato il programma. Da questa chiamata non si torna.`,{asks:'codice '+code,over:true});
const aborts=(why,lost)=>call('tgkill','processi','pid, tid, SIGABRT) = 0',`${why} La libreria chiama abort, che chiede al kernel di inviare al processo il segnale SIGABRT: il kernel lo chiude.${lost?' Il testo rimasto nel buffer non raggiunge lo schermo; il laboratorio lo mostra ugualmente.':''}`,{asks:'SIGABRT',over:true});
const starts=([name,file,rest],language,pc='rip')=>name==='execve'
  ?call(name,'processi',`"${file}", ["${rest}"], …) = 0`,'Il kernel prepara il processo: gli assegna una memoria tutta sua, vi copia le istruzioni dal disco, prepara lo stack e scrive in '+pc+' l’indirizzo da cui cominciare. '+PROCESS[language],{asks:file,answers:'processo pronto',start:true,file})
  :call(name,'file',`AT_FDCWD, "${file}", O_RDONLY) = 3`,'Il kernel apre il file e risponde con un numero, il descrittore, che lo identificherà nelle richieste seguenti.',{asks:file,answers:'descrittore 3',start:true,file});
function onFile({name,file='',writing=false,number=3,before='',missing=false}){
  if(missing)return refuses(file,'La libreria lo annota nella variabile, che da questo momento vale falso in una condizione, e il programma prosegue.');
  return {...fileCall(name,file,writing,number),...(before?{before}:{})};
}
const refuses=(file,then)=>call('openat','file',`AT_FDCWD, ${file?`"${cut(file,24)}"`:'…'}, …) = -1 ENOENT`,`Il kernel cerca il file nella cartella e non lo trova: risponde con un numero negativo, che indica il motivo. ${then}`,{asks:cut(file||'nome del file',18),answers:'−1',refused:true,file});
// The exceptions with which a library tells that the kernel has not found a file.
const NOT_FOUND=/FileNotFoundError|FileNotFoundException|NoSuchFileException|cannot open (?:the connection|file)/;
function fileCall(name,file,writing,number){
  if(name==='openat')return call(name,'file',`AT_FDCWD, ${file?`"${cut(file,24)}"`:'…'}, ${writing?`O_WRONLY|O_CREAT|${writing==='a'?'O_APPEND':'O_TRUNC'}, 0666`:'O_RDONLY'}) = ${number}`,`Il kernel cerca il file nella cartella${writing?writing==='a'?': se manca lo crea, se esiste ne conserva il contenuto e scriverà alla fine. Controlla':': se manca lo crea, se esiste lo svuota. Controlla':', controlla'} che il programma abbia il permesso di ${writing?'scriverlo':'leggerlo'} e risponde con un numero, il descrittore, che lo identificherà nelle richieste seguenti.`,{asks:cut(file||'nome del file',18),answers:'descrittore '+number,file,writing:Boolean(writing)});
  if(name==='close')return call(name,'file',number+') = 0','Il file non serve più: il kernel libera il descrittore.'+(writing?' I dati scritti arrivano al disco poco dopo.':''),{asks:'descrittore '+number,answers:'0',file,writing:Boolean(writing)});
  return call(name,'file',number+(name==='read'?', …, 4096) = numero di byte letti':', …) = numero di byte scritti'),name==='read'?'Il kernel copia i byte dal disco alla memoria del programma. Se il file è stato usato da poco ne ha già una copia nella RAM, e il disco non serve.':'Il kernel copia i byte dalla memoria del programma alla propria, e più tardi li scrive sul disco.',{asks:'descrittore '+number,answers:'byte',file});
}
// The exceptions of an x86-64 processor: their name, their number in the table, and the signal of Linux.
const TRAPS={
  divide:{vector:'#DE',number:0,title:'divisione impossibile',signal:'SIGFPE',shell:'Floating point exception'},
  segfault:{vector:'#PF',number:14,title:'indirizzo non accessibile',signal:'SIGSEGV',shell:'Segmentation fault'},
  illegal:{vector:'#UD',number:6,title:'istruzione sconosciuta',signal:'SIGILL',shell:'Illegal instruction'},
};
const looksUp=item=>`cerca, nella tabella che il kernel ha preparato all’avvio, la voce ${item.number}: ${item.title}`;
const trap=(kind,extra='',traps=TRAPS,looks=looksUp)=>{const item=traps[kind];return {type:'eccezione',mark:`${item.vector}, voce ${item.number}`,...item,said:`L’istruzione non può essere completata. La CPU passa in modalità kernel e ${looks(item)}. Il kernel invia al processo il segnale ${item.signal}; se il programma non ha una funzione che lo gestisce, il processo viene chiuso e la shell scrive «${item.shell}».${extra}`};};

const TICK='Un orologio, intanto, interrompe il processore da cento a mille volte al secondo: ogni volta il kernel può dare il turno a un altro programma.';
const nothing=()=>({type:'niente',said:'Questo passaggio usa soltanto il processore e la memoria del programma: il kernel non interviene. '+TICK});

// ---- A recorded program. It goes along the steps, because the text waits in the buffer of the library.
export class ProgramCalls{
  constructor(language){this.language=language;this.host=HOSTS[language];}
  #reset(recording){this.key=recording;this.n=recording.first;this.waiting='';this.files=new OpenFiles(this.language,recording.sources.keys());this.flight=null;this.events=null;this.counts=new Map();if(!recording.first)for(const [name] of this.host.start)this.#count(this.counts,name);}
  #count(counts,name){counts.set(name,(counts.get(name)??0)+1);}
  // status and exit: how the program is after the step.
  at(recording,n,{status,exit=0}){
    if(this.key!==recording||n<this.n)this.#reset(recording);
    while(this.n<n){this.events=this.#step(recording,++this.n);for(const {type,name} of this.events)if(type==='chiamata')this.#count(this.counts,name);}
    const events=n===recording.first?recording.first?[nothing()]:this.host.start.map(item=>starts(item,this.language)):[...this.events],counts=new Map(this.counts);let {waiting}=this;
    if(n===recording.last&&(status==='finito'||status==='errore')){
      const left=this.files.end(),last=[],killed=events.some(({type,name})=>type==='eccezione'||type==='controllo'||name==='tgkill'),fails=status==='errore'&&this.language==='cpp'&&!killed;
      if(waiting&&!killed&&!fails){last.push(writes(1,waiting));waiting='';}
      last.push(...left.map(onFile));if(left.lost)last.push({type:'attesa',buffer:'testo perduto',said:'Il programma finisce senza aver chiuso il file: il testo rimasto nel buffer della libreria va perduto e il file resta vuoto o incompleto.'});
      const asked=/^SystemExit(?:: ([\s\S]*))?$/.exec(recording.step(n)?.error??''),code=asked?/^\d+$/.test(asked[1])?Number(asked[1]):asked[1]?1:0:undefined;
      if(status==='errore'&&!killed&&code===undefined){
        if(fails)last.push(aborts('Nessuna funzione ha raccolto l’eccezione.',waiting));
        else{const {name='Errore',message=''}=this.flight??{};if(!events.some(({report})=>report))last.push(told((this.language==='java'?`Exception in thread "main" ${this.flight?.type??name}${message&&': '+message}`:`Error: ${message||name}`)+'\n',this.host));last.push(ends(1));}
      }else if(!killed)last.push(ends(code??exit));
      for(const {name} of last)this.#count(counts,name);events.splice(0,events.length,...events.filter(({type})=>type!=='niente'),...last);
    }
    return {events:events.length?events:[nothing()],counts,waiting,host:this.host};
  }
  #step(recording,n){
    const {language,host}=this,step=recording.step(n),before=recording.state(n-1),after=recording.state(n),statement=recording.statement(step.at),kind=statement?.kind??'',out=[];
    const own=['riga','giro'].includes(step.event)&&statement&&!DEFINITIONS.includes(kind),source=!own?'':BLOCKS.includes(kind)||statement.endLine-statement.line>6?recording.source(statement):recording.slice(statement.path,statement.line,statement.column,statement.endLine,statement.endColumn);
    // The last words of a program that an error has stopped are the message of the error.
    const words=recording.printed(before.out,after.out),report=n===recording.last&&(step.error||step.event==='esce')?words:'',printed=report?'':words,runs=own&&step.event==='riga'&&!step.error,held=this.files.named(source).length>0,asks=INPUT[language].test(source)&&runs&&!held,direct=!host.waits||/\bcerr\b|\bflush\b|\bendl\b|\bstderr\b/.test(source);
    // The files first: what a line prints may come from there. Those that close by themselves close at the end.
    const wanted=this.files.step({statement,source,text:(recording.sources.get(statement?.path)??'').split('\n').slice(0,statement?.line).join('\n'),after,next:recording.following(n),runs});
    if(wanted.waits)out.push({type:'attesa',buffer:'per il file',said:'Il testo resta nel buffer della libreria, cioè nella memoria del programma: sul disco non è ancora cambiato nulla. Raggiunge il kernel quando il buffer è pieno o quando il file si chiude.'});
    out.push(...wanted.filter(({late})=>!late).map(onFile));
    if(runs&&!held&&!wanted.length){
      const file=/["']([^"'\n]*\.\w{1,8})["']/.exec(source)?.[1]??'',found=FILES[language].findIndex(pattern=>pattern.test(source));
      if(found>=0&&!NOT_A_FILE.test(source)&&(language!=='r'||file||!printed))out.push(...['openat',found?'read':'write','close'].map(name=>onFile({name,file,writing:!found})));
    }
    // The text for the screen: with a library that waits, it leaves at the end of a line.
    if(printed||asks&&this.waiting){
      const all=this.waiting+printed,to=direct||asks?all.length:all.lastIndexOf('\n')+1,gone=all.slice(0,to);this.waiting=all.slice(to);
      if(gone)out.push({...writes(/\bcerr\b|\bstderr\b/.test(source)?2:1,gone),before:this.waiting?'':`${host.says}, che chiama write.`});
      else out.push({type:'attesa',said:`Il testo resta nel buffer della libreria: verrà consegnato al kernel alla fine della riga, tutto insieme. Ogni chiamata di sistema costa centinaia di volte più di una somma, e così se ne fa una sola.`});
    }
    if(asks){
      const value=step.values.find(item=>item.kind==='Call'&&/^input\s*\(/.test(recording.slice(statement.path,item.line,item.column,item.endLine,item.endColumn))),text=/^(['"])(.*)\1$/.exec(value?.text??'')?.[2];
      out.push(call('read','tastiera',text===undefined?'0, …, 4096) = numero di byte letti':`0, ${quoted(text+'\n')}, 4096) = ${bytes(text)+1}`,'Finché non si preme Invio il kernel tiene fermo il programma e dà il processore ad altri. Poi copia i caratteri nella memoria del programma e lo fa ripartire.',{asks:'una riga',answers:text===undefined?'i caratteri':many(bytes(text)+1),typed:text??''}));
    }
    if(runs&&SLEEP.test(source))out.push(call('clock_nanosleep','processi','CLOCK_REALTIME, 0, …) = 0','Il programma chiede di aspettare. Il kernel lo mette da parte e lo risveglia quando il tempo è passato: nel frattempo il processore lavora per altri.',{asks:'una pausa',answers:'0'}));
    out.push(...wanted.filter(({late})=>late).map(onFile));
    out.push(...this.#exception(recording,step,before,after,statement,kind));
    // The checks of C++ write their message before they stop the program.
    if(report&&language==='cpp'){if(!out.some(({type})=>type==='eccezione'||type==='controllo'))out.splice(-1,0,writes(2,report));}else if(report)out.push(told(report,host));
    if(!out.length&&[...after.heap].some(([id,{where}])=>!before.heap.has(id)&&(language!=='cpp'||where==='nello heap'))&&!DEFINITIONS.includes(kind))out.push({type:'memoria',said:'Il gestore della memoria prende il posto da una zona che il kernel ha già assegnato al programma, quindi il kernel non interviene. Quando la zona finisce il gestore ne chiede un’altra, grande, con mmap o brk.'});
    return out.length?out:[wanted.known?{type:'niente',said:'Il contenuto del file è già nel buffer della libreria, che la prima volta ne ha letto un blocco intero: il kernel non interviene.'}:nothing()];
  }
  // ---- An exception of the language: where it is born, the calls that it goes through, who takes it.
  #exception(recording,step,before,after,statement,kind){
    const {language}=this,cpp=language==='cpp',{error}=step;
    if(cpp&&error&&step.event!=='esce'){
      if(/division by zero/.test(error))return [trap('divide',' Il laboratorio si ferma un attimo prima, per indicare la riga.')];
      if(/null pointer|unaligned|invalid|out of (?:its )?bounds memory/.test(error))return [trap('segfault',' Il laboratorio si ferma un attimo prima, per indicare la riga.')];
      if(error==='unreachable'&&kind!=='Raise'&&!this.flight)return [aborts('Un controllo della libreria non è stato superato.')];
      if(/runtime error/.test(error))return [{type:'controllo',said:'Il controllo è del laboratorio. In un programma ordinario il processore userebbe l’indirizzo sbagliato senza accorgersene: se appartiene al programma il kernel non interviene e l’errore resta nascosto.'}];
    }
    if(/^(?:SystemExit|GeneratorExit|StopIteration|StopAsyncIteration)\b/.test(error))return [];
    const raised=cpp&&kind==='Raise'&&step.event==='riga',names=state=>state.stack.map(({name,kind:what})=>what==='file'?{file:true,name:'script'}:{name:name.replace(/\(.*$/s,'')+'()'}).filter(({file})=>!file||language==='python'||language==='r');
    if(error&&step.event!=='esce'||raised){
      const [,type,message]=/^([\w.$]*(?:Error|Exception|Interrupt|Exit|Warning)|[\w.$]+)(?:: ([\s\S]*))?$/.exec(error)??[null,'',error],source=recording.source(statement);
      this.flight={type,gone:[],name:language==='r'?'errore':raised?/throw\s+([\w:]+)/.exec(source)?.[1]?.replace(/^std::/,'')??'eccezione':cpp?'eccezione':(type||'errore').replace(/^.*[.$]/,''),message:language==='r'?error:raised?/"([^"]*)"/.exec(source)?.[1]??'':message??''};
      const state=step.event==='torna'?after:before,refused=!cpp&&NOT_FOUND.test(error)&&step.event==='riga';this.flight.refused=refused;
      const file=refused?opened(language,source,source)[0]?.file||(/["']([^"'\n]*\.\w{1,8})["']/.exec(source)?.[1]??''):'';
      return [...(refused?[refuses(file,'La libreria trasforma la risposta in un’eccezione del linguaggio.')]:[]),this.#flying('nasce',names(state),state.hidden)];
    }
    if(step.event==='esce'){
      this.flight??={gone:[],name:(error||'eccezione').split(':')[0].replace(/^.*[.$]/,''),message:''};
      const left=names(before).at(-1);if(left)this.flight.gone.unshift(left);return [this.#flying('risale',names(after),after.hidden)];
    }
    if(this.flight&&kind==='Except'){
      if(step.caught&&!this.flight.message)this.flight.message=step.caught.split(': ').slice(1).join(': ')||(cpp?step.caught:'');
      const done=this.#flying('raccolta',names(after),after.hidden);this.flight=null;return [done];
    }
    return [];
  }
  // frames: the calls still open, then those that the exception has closed. hidden: how many, after the first
  // one, the recording leaves out.
  #flying(phase,open,hidden){
    const {name,message,gone}=this.flight,here=open.at(-1),from=gone[0]?.name??'La funzione',subject={eccezione:'L’eccezione',errore:'L’errore'}[name]??name,object={eccezione:'l’eccezione',errore:'l’errore'}[name]??name,into=!here?'nel programma':here.file?'nello script':'in '+here.name,taker=!here?'il programma':here.file?'lo script':here.name;
    return {type:'errore',phase,name,message,frames:[...open,...gone],at:open.length-1,hidden,said:{
      nasce:`${subject} nasce ${into}: è un oggetto del linguaggio, che descrive il problema. L’istruzione si interrompe e si cerca, nella funzione stessa e poi in quelle che l’hanno chiamata, chi sappia gestirlo. ${this.flight.refused?'Il kernel ha dato soltanto la risposta: del percorso dell’eccezione non sa nulla':'Il kernel non ne sa nulla'}.`,
      risale:`${from} non gestisce ${object}: il suo riquadro viene tolto dallo stack e l’eccezione passa a chi aspettava il risultato, ${taker}.`,
      raccolta:`${here&&!here.file?taker:taker[0].toUpperCase()+taker.slice(1)} raccoglie ${object}: il programma prosegue dal blocco che gestisce l’errore, come se la chiamata avesse avuto un altro esito.${this.flight.refused?'':' In questo percorso il kernel non è intervenuto.'}`}[phase]};
  }
}

// ---- The simulator of the processor.
export class MachineCalls{
  constructor(processor){this.processor=processor;}
  at(machine){
    const {pc,system:{entering:enters,looks}}=this.processor,traps=this.processor.system.traps??TRAPS,{status,last,fault,exitCode}=machine,host=HOSTS.processore,counts=new Map([['execve',1]]);
    const count=name=>counts.set(name,(counts.get(name)??0)+1);
    for(const {service,outside} of machine.history){if(service)count(service.name??'altro');if(outside?.bytes)count('write');if(outside?.typed!=null)count('read');}
    let events;
    if(status==='errore')events=fault.kind==='abort'?[aborts(fault.message)]:traps[fault.kind]?[trap(fault.kind,'',traps,looks)]:[nothing()];
    else if(!last)events=host.start.map(item=>starts(item,'processore',pc));
    else if(last.service)events=[this.#service(last.service,exitCode,enters)];
    else if(last.outside)events=this.#library(last.outside,status,exitCode);
    else events=[nothing()];
    return {events,counts,waiting:'',host};
  }
  #service({number:asked,name,kind,device='processi',bytes:list,answer,arguments:given,path,way},exitCode,enters){
    const text=list?new TextDecoder().decode(list):'',size=list?.length??0,back=way.names[0],before=`In ${way.names[0]} c’è ${asked}, il numero di ${name??'un servizio'}. ${way.width===4?'int salva rip e i flag sullo stack del kernel e salta alla voce 128 della tabella delle eccezioni.':enters} `,named=path?`"${path}", …`:given.slice(0,3).map(value=>value<4096n?String(value):'0x'+value.toString(16)).join(', ');
    if(kind==='exit')return {...ends(exitCode),name,line:`${name}(${exitCode}) = ?`,before};
    if(answer<0n)return call(name??way.said,device,`${name?named:asked}) = ${answer}`,`Il kernel rifiuta la richiesta e lascia in ${back} ${answer}: ${REFUSED[answer]??'un errore'}. Il programma prosegue, e sta a lui controllare la risposta.`,{asks:'servizio '+asked,answers:String(answer),before,refused:true});
    if(kind==='write')return device==='disco'?call(name,'file',`${given[0]}, ${quoted(text)}, ${size}) = ${size}`,`Il kernel copia i byte in una memoria propria e li porta sul disco più tardi, insieme ad altri. Risponde quanti ne ha accettati: ${size}.`,{asks:many(size),answers:String(size),before,file:path,size}):{...writes(Number(given[0]),text),before};
    if(kind==='read')return device==='disco'?call(name,'file',`${given[0]}, ${quoted(text)}, ${given[2]}) = ${size}`,size?`Il kernel copia nella memoria del programma ${many(size)} del file e ricorda fin dove è arrivato.`:'Il file è finito: la risposta è 0.',{asks:`${given[2]} byte al massimo`,answers:String(size),before,file:path,size})
      :call('read','tastiera',`0, ${quoted(text)}, ${given[2]}) = ${size}`,`Il kernel copia i caratteri nella memoria del programma e lascia in ${back} il loro numero, ${size}. Finché non si preme Invio il programma resta fermo e il processore lavora per altri.`,{asks:`${given[2]} byte al massimo`,answers:String(size),before,typed:text.replace(/\n$/,'')});
    const shown=answer>=4096n?'0x'+answer.toString(16):String(answer),said={open:`Il kernel cerca il file, controlla i permessi e risponde con un descrittore, ${shown}: il programma lo userà per leggere e scrivere.`,close:'Il kernel dimentica il descrittore: quel numero può servire per un altro file.',
      brk:`Il kernel sposta la fine dello heap: la risposta, ${shown}, è l’indirizzo in cui finisce ora.`,mmap:`Il kernel aggiunge pagine alla tabella del processo e risponde con l’indirizzo della prima, ${shown}.`,getpid:`Il kernel risponde con il numero che identifica il processo, ${shown}.`,getrandom:'Il kernel copia nella memoria del programma byte che nessuno può prevedere.',nanosleep:'Il kernel toglie il processore al programma per il tempo richiesto. Il simulatore non aspetta.'}[kind]??`Il kernel risponde ${shown} e lo lascia in ${back}.`;
    return call(name,device==='disco'?'file':device,`${named}) = ${shown}`,said,{asks:SERVICES[name]?.[0]??'servizio '+asked,answers:shown,before,file:path});
  }
  // What a function of the library asks for on behalf of the program.
  #library({name,bytes,typed},status,exitCode){
    const before=`${name} è una funzione della libreria: gira in modalità utente e chiede lei il servizio. `,events=[];
    if(typed!=null)events.push(call('read','tastiera',`0, ${quoted(typed)}, 1024) = ${new TextEncoder().encode(typed).length}`,'Il kernel consegna la riga scritta sulla tastiera alla libreria, che ne prende ciò che serve e conserva il resto.',{asks:'una riga',answers:many(new TextEncoder().encode(typed).length),before,typed:typed.replace(/\n$/,'')}));
    if(bytes?.length)events.push({...writes(1,new TextDecoder().decode(bytes)),before});
    if(status==='finito')events.push({...ends(exitCode),before});
    return events.length?events:[nothing()];
  }
}
