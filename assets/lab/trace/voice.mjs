// The sentences of the drawing for each language. The first one holds what the languages have in common.
import {cut,list} from './tale.mjs';

const FEMININE=/^(?:lista|tupla|coda|classe|stringa)/,KNOWN=/^(?:lista|tupla|coda|insieme|dizionario|array)/;
// The kinds of the language have their own name; everything else is an object of a class.
const thing=title=>KNOWN.test(title)?title:'oggetto '+title;
const one=title=>FEMININE.test(title)?'una '+title:'un '+thing(title);
const the=title=>FEMININE.test(title)?'la '+title:/^(?:insieme|oggetto)|^array/.test(thing(title))?'l’'+thing(title):'il '+title;
const fresh=title=>FEMININE.test(title)?'la nuova '+title:'il nuovo '+thing(title);
const PLURAL={lista:'liste',tupla:'tuple',coda:'code',insieme:'insiemi',dizionario:'dizionari'},FEW=['','un','due','tre','quattro','cinque','sei','sette','otto','nove','dieci'];
const count=(n,word,words)=>n===1?'un '+word:`${n.toLocaleString('it-IT')} ${words}`;
const FALSE=new Set(['False','false','0','0.0',"''",'""','[]','{}','()','set()','None','null','nullptr']);
export const truth=text=>!FALSE.has(text);

export const common={
  reads:['Name','Attribute','Subscript'],tests:['If','While'],defines:['FunctionDef','AsyncFunctionDef','ClassDef'],nothing:'None',
  // What the drawing shows before the first step, and what it leaves out.
  // preface: what happens before that.
  start:'Il programma è pronto. Nessuna riga è stata ancora eseguita.',
  value:text=>text,
  read(items,rest){
    const what=({text,object})=>object?the(object.title)+(KNOWN.test(object.title)?' '+cut(text,30):''):cut(text,40);
    const said=items.length+rest===1||items.length===1?items.map(item=>`${item.name}, che ${item.object?'indica':'vale'} ${what(item)}`):items.map(item=>`${item.name} (${what(item)})`);
    return `Legge ${list(said)}${rest>0?`, e altri ${rest} valori`:''}.`;
  },
  formula({filled,result,kind}){
    const value=cut(result,40);
    if(kind==='Compare'||kind==='BoolOp'&&/^(?:True|False|true|false)$/.test(result))return /^(?:True|true)$/.test(result)?`${cut(filled,60)} è vero.`:/^(?:False|false)$/.test(result)?`${cut(filled,60)} è falso.`:`${cut(filled,60)} dà ${value}.`;
    return `${cut(filled,60)} dà ${value}.`;
  },
  outcome(kind,text,name){
    const yes=truth(text),said=name?`${name} ${/^0x/.test(text)?'contiene un indirizzo':`vale ${cut(text,30)}`} e conta come ${yes?'vero':'falso'}. `:'';
    return said+(kind==='If'?yes?'La condizione è vera: si entra nel blocco.':'La condizione è falsa: il blocco viene saltato.':yes?'La condizione è vera: il ciclo fa un altro giro.':'La condizione è falsa: il ciclo termina.');
  },
  loopTakes:(round,text,names)=>`${round?`Giro ${round}`:'Un altro giro'} del ciclo: l’elemento preso dalla sequenza è ${cut(text,40)}.`,
  loopEnds:round=>round===1?'La sequenza è vuota: il ciclo non fa nessun giro.':`La sequenza non ha altri elementi: il ciclo termina dopo ${count(round-1,'giro','giri')}.`,
  creates(objects){
    const groups=new Map();for(const {title,size} of objects){const key=title+(KNOWN.test(title)&&!/^array/.test(title)?size?` con ${count(size,'elemento','elementi')}`:' senza elementi':'');groups.set(key,[title,(groups.get(key)?.[1]??0)+1]);}
    const said=[...groups].map(([key,[title,n]])=>n===1?one(key):`${FEW[n]??n} ${PLURAL[title]??(KNOWN.test(title)?title:'oggetti '+title)}${key.slice(title.length)}`);
    return `${objects.length>1?'Nascono':'Nasce'} in memoria ${said.length>4?said.slice(0,3).join(', ')+' e altri oggetti':list(said)}.`;
  },
  define:(kind,name)=>kind==='ClassDef'?`Python registra la classe ${name}: i suoi metodi verranno eseguiti quando qualcuno li chiama.`:`Python registra la funzione ${name} senza eseguirla: il suo codice verrà eseguito quando qualcuno la chiama.`,
  binds(item,past,target,others,made){
    const {label,text}=item;
    if(target){
      return `${label} indica ${made?fresh(target.title):the(target.title)}${!made&&others.length?`: lo stesso oggetto di ${list(others.slice(0,3))}`:''}.`;
    }
    if(!past)return `Nasce ${label} con il valore ${cut(text,40)}.`;
    return past.text===text&&!past.ref?`${label} riceve di nuovo ${cut(text,40)}.`:past.ref?`${label} ora vale ${cut(text,40)}.`:`${label} passa da ${cut(past.text,30)} a ${cut(text,30)}.`;
  },
  quiet:'Il valore viene scritto al suo posto.',
  gone:labels=>`${labels.length>1?'I nomi':'Il nome'} ${list(labels)} non ${labels.length>1?'esistono':'esiste'} più.`,
  alters(object,old,altered,names){
    const where=({item:{label}})=>object.form==='sequenza'?`in posizione ${label}`:object.form==='chiavi'?`alla chiave ${label}`:object.form==='campi'?`nell’attributo ${label}`:'';
    const what=cap(the(object.title))+' cambia';
    const parts=object.form==='insieme'?[`ora ha ${count(object.size,'elemento','elementi')}`]:altered.slice(0,3).map(part=>part.past&&part.past.label===part.item.label?`${where(part)} il valore ${cut(part.past.text,16)} diventa ${cut(part.item.text,24)}`:`${where(part)} entra ${cut(part.item.text,24)}`);
    const size=object.size<old.size?[`ora ha ${count(object.size,'elemento','elementi')}`]:[];
    return `${what}: ${list([...size,...(size.length?[]:parts)])||'ha un contenuto diverso'}.${names.length>1?` La modifica si vede da ${list(names.slice(0,4))}.`:''}`;
  },
  prints(recording,from,to){
    const text=recording.printed(from,to),lines=text.replace(/\n$/,'').split('\n');
    return lines.length>1?`Sullo schermo compaiono ${lines.length} righe.`:lines[0].trim()?`Sullo schermo compare: ${cut(lines[0],70)}`:'Sullo schermo il programma va a capo.';
  },
  error:text=>/^SystemExit/.test(text)?'Il programma chiede di terminare qui.':`Errore: ${text}. La riga si interrompe.`,
  call:(name,frame)=>`${name}(${frame.vars.map(({text})=>cut(text,16)).join(', ')})`,
  // A function that only prepares a new object.
  builds:name=>name.endsWith('__init__'),
  // Results of the library that say nothing when they are written.
  opaque:({text})=>/^(?:dict_\w+|enumerate|zip|map|filter|reversed|generator|\w*iterator|TextIOWrapper)$/.test(text),
  entra(name,frame,again){
    const values=frame.vars.slice(0,4).map(({label,text})=>`${label} = ${cut(text,24)}`);
    return again?`${name} riprende da dove si era fermata.`:`Comincia ${name}: nasce un riquadro${values.length?' con '+list(values):' vuoto per i suoi nomi'}. Chi ha chiamato resta in attesa.`;
  },
  torna:(name,{result})=>common.builds(name)?'Il nuovo oggetto è pronto: __init__ termina e il suo riquadro sparisce.':!result||result.text==='None'?`${name} termina senza restituire un valore, cioè dà None. Il suo riquadro sparisce.`:`${name} restituisce ${cut(result.text,40)} e il suo riquadro sparisce.`,
  cede:(name,{result})=>`${name} cede ${cut(result?.text??'',40)} con yield e si sospende: riprenderà da qui.`,
  esce:(name,{error})=>`${name} non gestisce l’errore ${error.split(':')[0]}: termina, e l’errore passa a chi l’ha chiamata.`,
  plain(kind,statement,step,broken){
    return broken&&!['Return','Raise'].includes(kind)?'La riga chiama una funzione: il programma passa al suo codice.':{Pass:'pass non fa nulla: occupa il posto di un’istruzione.',Break:'break interrompe il ciclo.',Continue:'continue passa subito al giro seguente.',Return:'La funzione prepara il risultato e termina.',Except:'L’errore viene raccolto qui e il programma prosegue da questo blocco.',Assert:'La condizione è rispettata: il programma prosegue.',
      Import:`Carica il modulo ${statement?.more}.`,ImportFrom:`Prende ciò che serve dal modulo ${statement?.more}.`,Raise:'Il programma segnala un errore.',With:'Apre il blocco with.'}[kind]??(step.event==='riga'||step.event==='giro'?'L’istruzione è stata eseguita. I nomi e gli oggetti restano come prima.':'Il programma riprende da qui.');
  },
};
const cap=text=>text[0].toUpperCase()+text.slice(1);
export const VOICES={
  python:{...common,program:'Script',
    preface:'L’interprete legge lo script e ne controlla la forma. Il significato di ogni riga, con i suoi nomi e i suoi tipi, lo scoprirà soltanto quando la riga verrà eseguita.',
    start:'Lo script è pronto e nessuna riga è stata ancora eseguita. L’interprete le prenderà una alla volta, dalla prima: un nome sbagliato più in basso si scoprirà soltanto arrivandoci.',
    empty:['Il disegno mostra i nomi del tuo programma, gli oggetti che indicano e le funzioni in corso, una riga alla volta.'],
    outline:'I nomi stanno a sinistra, gli oggetti a destra: una freccia unisce un nome al suo oggetto. Numeri e testi sono scritti accanto al nome; anche per loro Python tiene un oggetto in memoria.'},
  cpp:cpp(),java:java(),
};
// C++: variables have a place and a type, a pointer holds an address, memory asked with new must be given back.
function cpp(){
  const HEAP='nello heap',MAKING='in costruzione',plural=(n,word,words)=>n===1?'1 '+word:`${n} ${words}`,place=(state,{to,ref,part})=>to?to[1]:ref&&state.heap.has(ref)?part!==undefined&&state.heap.get(ref).size>1?`l’elemento ${part} di ${called(state,ref)}`:called(state,ref):'';
  // How the program calls an object: the variable that contains it, or its type.
  const called=(state,id)=>{
    const own=state.stack.toReversed().flatMap(({vars})=>vars).find(item=>item.ref===id&&item.own)?.label;if(own)return own;
    for(const holder of state.heap.values()){const item=holder.items.find(({ref,own})=>ref===id&&own);if(item)return called(state,holder.id)+(holder.form==='campi'?'.'+item.label:`[${item.label}]`);}
    return title(state,id);
  };
  const title=(state,id)=>(state.heap.get(id)?state.heap.get(id).where===HEAP?`un ${state.heap.get(id).title} nello heap`:state.heap.get(id).title:'');
  const address=(state,item)=>item.text==='nullptr'?'nullptr, cioè nessun indirizzo':/^0x/.test(item.text)?place(state,item)?`l’indirizzo ${of(place(state,item))}`:`l’indirizzo ${item.text}`:cut(item.text,40);
  const of=text=>text.startsWith('l’')?'del'+text:text.startsWith('un ')?'di '+text:'di '+text;
  const size=({title,size:n,form})=>form==='campi'||/\[\d+\]$/.test(title)||n===1&&!/[<[]/.test(title)?title:`${title} con ${plural(n,'elemento','elementi')}`;
  return {...common,preface:'Prima dell’esecuzione il compilatore legge tutto il testo, controlla nomi e tipi in ogni riga e scrive le istruzioni in un file eseguibile. Il processore vedrà soltanto quelle.',
    start:'Il compilatore ha tradotto tutto il programma e non ha trovato errori. L’esecuzione comincia da main, in qualunque punto del testo si trovi.',
    nothing:' ',reads:['Name','Attribute','Subscript','Deref'],tests:['If','While','For'],defines:[],heap:HEAP,heading:'Array, contenitori e heap',
    empty:['Il disegno mostra la memoria del tuo programma: le variabili delle funzioni in corso con il loro indirizzo, gli array e i contenitori, i blocchi chiesti con new, i puntatori e i riferimenti.'],
    outline:'A sinistra lo stack, con le ultime cifre dell’indirizzo di ogni variabile; a destra array, contenitori e blocchi dello heap. Una freccia continua è un puntatore, una tratteggiata un riferimento, cioè un altro nome della stessa variabile. Gli indirizzi sono quelli di WebAssembly, il processore simulato dal browser; un «?» segna una variabile che non ha ancora ricevuto un valore.',
    read(items,rest){
      const what=({text,object,to,part})=>/^0x|^nullptr/.test(text)?address(this.state,{text,to,part,ref:object?.id}):cut(text,40);
      const said=items.map(item=>items.length===1&&rest<=0?`${item.name}, che ${/^0x|^nullptr/.test(item.text)?'contiene':'vale'} ${what(item)}`:`${item.name} (${what(item)})`);
      return `Legge ${list(said)}${rest>0?`, e altri ${rest} valori`:''}.`;
    },
    creates(objects){
      const heap=objects.filter(({where})=>where===HEAP),own=objects.filter(({where})=>where!==HEAP&&where!==MAKING).filter(({id},i,all)=>all.length===1||this.state.stack.some(({vars})=>vars.some(item=>item.ref===id&&item.own))),making=objects.find(({where})=>where===MAKING);
      return [making?`Prende forma un oggetto ${making.title}: i suoi campi hanno già un valore.`:'',heap.length?`Nello heap ${heap.length>1?'nascono':'nasce'} ${list(heap.slice(0,3).map(object=>'un '+size(object)))}${heap.length>3?` e altri ${heap.length-3} blocchi`:''}.`:'',own.length?`${own.length>1?'Nascono':'Nasce'} ${list(own.slice(0,3).map(object=>`${called(this.state,object.id)} (${size(object)})`))}.`:''].filter(Boolean).join(' ');
    },
    binds(item,past,target,others,made,{after,frame,old}){
      const {label,text}=item,inside=label.includes('.')&&frame.vars.some(other=>other.head&&label.startsWith(other.label+'.'));
      if(inside&&!old.vars.some(other=>other.head&&label.startsWith(other.label+'.')))return '';
      if(item.head){const fields=frame.vars.filter(other=>other.label.startsWith(label+'.')).slice(0,4).map(other=>`${other.label.slice(label.length+1)} = ${cut(other.text,20)}`);return `Nasce ${label}, di tipo ${text}${fields.length?`: ${list(fields)}`:''}.`;}
      if(item.own)return '';
      if(item.alias)return past?'':place(after,item)?`${label} è un altro nome ${of(place(after,item))}.`:`${label} è un riferimento a un valore: ${cut(text,40)}.`;
      if(text==='?')return `Nasce ${label} senza un valore: il suo contenuto è casuale finché non riceve un’assegnazione.`;
      if(/^0x|^nullptr/.test(text))return `${label} contiene ${address(after,item)}.`;
      return !past?`Nasce ${label} con il valore ${cut(text,40)}.`:past.text===text?`${label} riceve di nuovo ${cut(text,40)}.`:past.text==='?'?`${label} riceve il suo primo valore, ${cut(text,40)}.`:`${label} passa da ${cut(past.text,30)} a ${cut(text,30)}.`;
    },
    gone:labels=>{const names=labels.filter(label=>!labels.some(other=>label.startsWith(other+'.')));return `Il blocco è finito: ${list(names.slice(0,5))} non ${names.length>1?'esistono':'esiste'} più.`;},
    alters(object,old,altered,_,state){
      const name=called(state,object.id),parts=altered.slice(0,3).map(({item,past})=>{const where=object.size===1&&!item.label?'':object.form==='campi'?`${item.label}: `:object.form==='chiavi'?`alla chiave ${item.label} `:`in posizione ${item.label} `;return past&&past.label===item.label?`${where}il valore ${cut(past.text,16)} diventa ${cut(item.text,24)}`:`${where}entra ${cut(item.text,24)}`;});
      const moved=/posto per (\d+)/.exec(object.where)?.[1],before=/posto per (\d+)/.exec(old.where)?.[1]??String(old.size),grown=object.size>old.size&&moved&&moved!==before?` Lo spazio era finito: gli elementi sono stati copiati in un blocco più grande, da ${moved}.`:'';
      return `${name} cambia: ${object.size<old.size?`ora ha ${plural(object.size,'elemento','elementi')}`:list(parts)||'il suo contenuto è diverso'}.${grown}`;
    },
    frees(blocks,state){
      const left=state.stack.flatMap(({vars})=>vars).filter(({text,ref,to})=>/^0x/.test(text)&&!ref&&!to).map(({label})=>label);
      return `${blocks.length>1?`${blocks.length} blocchi dello heap vengono liberati`:`Il blocco dello heap con ${blocks[0].size===1&&blocks[0].form!=='campi'?'il valore '+cut(blocks[0].items[0]?.text??'?',24):'un '+blocks[0].title} viene liberato`}.${left.length?` ${list(left.slice(0,3))} ${left.length>1?'conservano':'conserva'} un indirizzo che non è più valido.`:''}`;
    },
    builds:name=>/^(?:.*::)?(\w+)::\1$/.test(name),
    opaque:({kind})=>kind==='New',
    call:(name,frame)=>`${name}(${frame.vars.filter(({label})=>label!=='this'&&!label.includes('.')).map(({text})=>cut(text,16)).join(', ')})`,
    entra(name,frame,again){
      const values=frame.vars.filter(({label})=>label!=='this'&&!label.includes('.')).slice(0,4).map(item=>item.alias&&place(this.state,item)?`${item.label}, altro nome ${of(place(this.state,item))}`:`${item.label} = ${/^0x/.test(item.text)?address(this.state,item):cut(item.text,24)}`);
      const what=/::~/.test(name)?`Comincia il distruttore ${name.split('::').at(-1)}: l’oggetto sta per sparire`:this.builds(name)?`Comincia il costruttore di ${name.split('::').at(-1)}`:`Comincia ${name}`;
      return `${what}. Nello stack nasce il suo riquadro${values.length?', con '+list(values):''}.`;
    },
    torna(name,{result}){return this.builds(name)?'Il costruttore termina: l’oggetto è pronto.':/::~/.test(name)?'Il distruttore termina: l’oggetto non esiste più.':name==='main'?'main termina, e con lei il programma.':result?`${name} restituisce ${/^0x/.test(result.text)?'un indirizzo':cut(result.text,40)}. Le sue variabili spariscono dallo stack.`:`${name} termina. Le sue variabili spariscono dallo stack.`;},
    esce:name=>`${name} non raccoglie l’eccezione: termina, le sue variabili vengono distrutte e l’eccezione passa a chi l’ha chiamata.`,
    error:text=>`Il programma si interrompe: ${text}.`,
    plain(kind,statement,step,broken){
      return broken&&!['Return','Raise'].includes(kind)?'La riga chiama una funzione: il programma passa al suo codice.':{Break:'break interrompe il ciclo o lo switch.',Continue:'continue passa subito al giro seguente.',Return:'La funzione prepara il risultato e termina.',Except:step.caught?`L’eccezione viene raccolta qui: ${step.caught}.`:'L’eccezione viene raccolta qui e il programma prosegue da questo blocco.',Raise:'Il programma lancia un’eccezione: la funzione si interrompe e si cerca chi la raccoglie.',Switch:'Il valore decide da quale caso proseguire.',Goto:'Il programma salta all’etichetta indicata.'}[kind]??(step.event==='riga'||step.event==='giro'?'L’istruzione è stata eseguita. Variabili e oggetti restano come prima.':'Il programma riprende da qui.');
    },
  };
}
// Java: the variables of the calls hold numbers or references, the objects live in the heap until nobody
// refers to them any more.
function java(){
  const thing=title=>/\[\]$/.test(title)?'array '+title:/(?:List|Map|Set|Deque|Queue|Vector|Stack|Builder|Exception|Error|Entry)$/.test(title)?title:'oggetto '+title;
  const vowel=/^[aeiouAEIOU]/,un=title=>'un '+thing(title),il=title=>vowel.test(thing(title))?'l’'+thing(title):'il '+thing(title),del=title=>vowel.test(thing(title))?'all’'+thing(title):'al '+thing(title);
  const size=({title,size:n,form})=>form==='campi'?un(title):`${un(title)} ${n?`con ${count(n,'elemento','elementi')}`:'senza elementi'}`;
  const shown=({text,ref})=>(ref?'un riferimento a ':'')+cut(text,24),own=vars=>vars.filter(({label})=>label!=='this'),plain=text=>text.replace(/^(?:[\w$]+\.)+(?=\w)/,'');
  return {...common,preface:'Prima dell’esecuzione il compilatore legge tutto il testo, controlla nomi e tipi in ogni riga e scrive il bytecode. La macchina virtuale vedrà soltanto quello.',
    start:'Il compilatore ha tradotto tutto il programma in bytecode e non ha trovato errori. La macchina virtuale comincia da main, in qualunque punto del testo si trovi.',
    nothing:' ',tests:['If','While','For'],defines:[],heap:'',heading:'Oggetti nello heap',
    empty:['Il disegno mostra la memoria del tuo programma: nello stack le variabili dei metodi in corso, nello heap gli oggetti e gli array, e i riferimenti che li uniscono.'],
    outline:'A sinistra lo stack, con un riquadro per ogni metodo in corso; a destra lo heap con oggetti, array e raccolte. Una variabile di tipo semplice contiene il suo valore, le altre un riferimento, cioè una freccia verso l’oggetto. I testi sono scritti accanto al nome: anche loro, per Java, sono oggetti.',
    read(items,rest){
      const what=({text,object})=>object?`un riferimento ${del(object.title)}`:cut(text,40);
      const said=items.map(item=>items.length===1&&rest<=0?`${item.name}, che ${item.object?'contiene':'vale'} ${what(item)}`:`${item.name} (${item.object?thing(item.object.title):what(item)})`);
      return `Legge ${list(said)}${rest>0?`, e altri ${rest} valori`:''}.`;
    },
    creates:objects=>`Nello heap ${objects.length>1?'nascono':'nasce'} ${list(objects.slice(0,3).map(size))}${objects.length>3?` e altri ${objects.length-3} oggetti`:''}.`,
    frees(objects){return objects.length>1?`Nessuna variabile porta più a ${objects.length} oggetti: il garbage collector può liberare la loro memoria.`:`Nessuna variabile porta più ${del(objects[0].title)}: il garbage collector può liberare la sua memoria.`;},
    binds(item,past,target,others,made){
      const {label,text}=item;
      if(target)return `${label} riceve un riferimento ${made?`al nuovo ${thing(target.title)}`:del(target.title)}${!made&&others.length?`, lo stesso di ${list(others.slice(0,3))}: l’oggetto è uno solo`:''}.`;
      if(text==='null')return past?.ref?`${label} ora vale null: non porta più a nessun oggetto.`:past?`${label} vale null.`:`Nasce ${label} con il valore null: non porta a nessun oggetto.`;
      return !past?`Nasce ${label} con il valore ${cut(text,40)}.`:past.text===text?`${label} riceve di nuovo ${cut(text,40)}.`:past.ref?`${label} ora vale ${cut(text,40)}.`:`${label} passa da ${cut(past.text,30)} a ${cut(text,30)}.`;
    },
    alters(object,old,altered,names){
      const where=({item:{label}})=>object.form==='sequenza'?`in posizione ${label}`:object.form==='chiavi'?`alla chiave ${label}`:object.form==='campi'?`nel campo ${label}`:'';
      const parts=object.form==='insieme'?[`ora ha ${count(object.size,'elemento','elementi')}`]:altered.slice(0,3).map(part=>part.past&&part.past.label===part.item.label?part.past.ref&&part.item.ref?`${where(part)} il riferimento porta ora a un altro oggetto, ${cut(part.item.text,24)}`:`${where(part)} il valore ${cut(part.past.text,16)} diventa ${shown(part.item)}`:`${where(part)} entra ${shown(part.item)}`);
      return `${cap(il(object.title))} cambia: ${object.size<old.size?`ora ha ${count(object.size,'elemento','elementi')}`:list(parts)||'ha un contenuto diverso'}.${names.length>1?` La modifica si vede da ${list(names.slice(0,4))}.`:''}`;
    },
    gone:labels=>`${labels.length>1?'Le variabili':'La variabile'} ${list(labels.slice(0,5))} non ${labels.length>1?'esistono':'esiste'} più: il suo blocco è finito.`,
    outcome(kind,text,name){return /^(?:true|false)$/.test(text)?common.outcome.call(this,kind,text,''):'La condizione decide quale strada prende il programma.';},
    builds:name=>/^new /.test(name),opaque:({kind})=>kind==='New',
    call:(name,frame)=>`${name}(${own(frame.vars).map(({text})=>cut(text,16)).join(', ')})`,
    entra(name,frame){
      const values=own(frame.vars).slice(0,4).map(({label,text})=>`${label} = ${cut(text,24)}`),object=frame.vars.find(({label})=>label==='this')?.text;
      const what=this.builds(name)?`Comincia il costruttore di ${name.slice(4)}: l’oggetto esiste già, e this porta a lui`:/^inizio di /.test(name)?`Java prepara la classe ${name.slice(10)}`:object?`Comincia ${name}: this porta ${del(object)}`:`Comincia ${name}`;
      return `${what}. Nello stack nasce il suo riquadro${values.length?', con '+list(values):''}.`;
    },
    torna(name,{result}){
      if(this.builds(name))return 'Il costruttore termina: l’oggetto è pronto e il suo riferimento torna a chi ha scritto new.';
      return result?`${name} restituisce ${result.ref?`un riferimento a ${cut(result.text,40)}`:cut(result.text,40)}. Il suo riquadro sparisce dallo stack.`:`${name} termina. Il suo riquadro sparisce dallo stack.`;
    },
    passes:name=>`Ora lavora il thread ${name}. Il disegno passa al suo stack; lo heap è lo stesso per tutti i thread.`,
    esce:name=>`${name.replace(/^new /,'Il costruttore di ')} non raccoglie l’eccezione: termina, e l’eccezione passa a chi l’ha chiamato.`,
    error:text=>`Viene lanciata ${cut(plain(text),160).replace(/\.$/,'')}. L’istruzione si interrompe.`,
    plain(kind,statement,step,broken){
      return broken&&!['Return','Raise'].includes(kind)?'La riga chiama un metodo o un costruttore: il programma passa al suo codice.':{Break:'break interrompe il ciclo o lo switch.',Continue:'continue passa subito al giro seguente.',Return:'Il metodo prepara il risultato e termina.',Except:`catch raccoglie ${plain(step.caught)||'l’eccezione'}: il programma prosegue da questo blocco.`,Raise:'throw lancia l’eccezione: il metodo si interrompe e Java cerca chi la raccoglie.',Switch:'Il valore decide da quale caso proseguire.'}[kind]??(step.event==='riga'||step.event==='giro'?'L’istruzione è stata eseguita. Variabili e oggetti restano come prima.':'Il programma riprende da qui.');
    },
  };
}
