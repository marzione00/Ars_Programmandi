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

const common={
  reads:['Name','Attribute','Subscript'],tests:['If','While'],defines:['FunctionDef','AsyncFunctionDef','ClassDef'],nothing:'None',
  // What the drawing shows before the first step, and what it leaves out.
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
    const yes=truth(text),said=name?`${name} vale ${cut(text,30)} e conta come ${yes?'vero':'falso'}. `:'';
    return said+(kind==='If'?yes?'La condizione è vera: si entra nel blocco.':'La condizione è falsa: il blocco viene saltato.':yes?'La condizione è vera: il ciclo fa un altro giro.':'La condizione è falsa: il ciclo termina.');
  },
  loopTakes:(round,text,names)=>`Giro ${round} del ciclo: l’elemento preso dalla sequenza è ${cut(text,40)}.`,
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
  plain(kind,statement,step){
    return {Pass:'pass non fa nulla: occupa il posto di un’istruzione.',Break:'break interrompe il ciclo.',Continue:'continue passa subito al giro seguente.',Return:'La funzione prepara il risultato e termina.',Except:'L’errore viene raccolto qui e il programma prosegue da questo blocco.',Assert:'La condizione è rispettata: il programma prosegue.',
      Import:`Carica il modulo ${statement?.more}.`,ImportFrom:`Prende ciò che serve dal modulo ${statement?.more}.`,Raise:'Il programma segnala un errore.',With:'Apre il blocco with.'}[kind]??(step.event==='riga'||step.event==='giro'?'L’istruzione è stata eseguita. I nomi e gli oggetti restano come prima.':'Il programma riprende da qui.');
  },
};
const cap=text=>text[0].toUpperCase()+text.slice(1);
export const VOICES={
  python:{...common,
    empty:['Il disegno mostra i nomi del tuo programma, gli oggetti che indicano e le funzioni in corso, una riga alla volta.'],
    outline:'I nomi stanno a sinistra, gli oggetti a destra: una freccia unisce un nome al suo oggetto. Numeri e testi sono scritti accanto al nome; anche per loro Python tiene un oggetto in memoria.'},
};
