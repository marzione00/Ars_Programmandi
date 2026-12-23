// From the text of a program to its sections: labels, data, constants and the list of its instructions. The
// instructions themselves belong to the assembler of each processor.
import {TEXT,DATA,tokens,calculate,nearest,split} from './text.mjs';

const MAX_LINES=20000,MAX_DATA=1<<20;
class AssemblyError extends Error{constructor(message,line){super(message);this.line=line;}}

// The program read once. places: the distance of each instruction from the first one, when it is known.
// dialect: {style, isRegister, define: {directive: bytes}, reserve, alignPower, zeros, make(tools)}; make returns
// {directive(word,rest), statement(word,rest,list), build(item)} for the instructions of one processor.
export function readSource(source,places,dialect){
  const lines=source.split('\n');
  if(lines.length>MAX_LINES)throw new AssemblyError('Programma troppo lungo.',MAX_LINES);
  const {style,isRegister,define:DEFINE,reserve:RESERVE}=dialect,gnu=style!=='nasm',symbols=new Map(),numeric=[],pending=[];
  const sections={text:{at:TEXT,bytes:0},data:{at:DATA,chunks:[],size:0}};
  let section='text',parent='',line=0;
  const errors=[],globals=new Set(),constants=new Map(),cells=new Map(),readonly=[];let kind='data';
  const evaluate=(list,find)=>calculate(list,find,dialect);
  const fail=message=>{throw new AssemblyError(message,line);};
  const scoped=name=>name.startsWith('.')&&!gnu?parent+name:name;
  const here=()=>section==='text'?TEXT+BigInt(places?.[pending.length]??pending.length*4):DATA+BigInt(sections.data.size);
  // moving: the names that are addresses, and not numbers. An expression is an address when it moves with them.
  const moving=new Set();let drift=0n;
  const moves=(list,find)=>{const before=evaluate(list,find);drift=1n;try{return evaluate(list,find)!==before;}finally{drift=0n;}};
  function lookup(name,at){
    if(name==='$'||gnu&&name==='.')return at+drift;
    if(name==='$$')return (at<DATA?TEXT:DATA)+drift;
    const local=/^(\d+)([bf])$/.exec(name);
    if(local){const found=numeric.filter(l=>l.name===local[1]&&(local[2]==='b'?l.line<=line:l.line>line));if(!found.length)fail('Etichetta '+name+' non trovata.');return (local[2]==='b'?found.at(-1):found[0]).value+drift;}
    const key=scoped(name);
    for(const known of [key,name])if(symbols.has(known))return symbols.get(known)+(moving.has(known)?drift:0n);
    const similar=nearest(name,[...symbols.keys()]);
    fail('«'+name+'» non è definito.'+(similar?' Intendevi «'+similar+'»?':' Manca un’etichetta con questo nome.'));
  }
  function define(name,value,isAddress=true){
    const key=scoped(name);
    if(isRegister(name.toLowerCase()))fail('«'+name+'» è il nome di un registro e non può essere un’etichetta.');
    if(symbols.has(key))fail('L’etichetta «'+name+'» è definita due volte.');
    if(!name.startsWith('.')||gnu)parent=name;
    symbols.set(key,value);if(isAddress)moving.add(key);
  }
  function emit(size,write){
    if(section!=='data')fail('I dati vanno nella sezione .data o .bss, non fra le istruzioni.');
    const data=sections.data;
    if(data.size+size>MAX_DATA)fail('I dati superano 1 MiB.');
    if(write)data.chunks.push({at:data.size,line,parent,write,zero:kind==='bss'});
    if(kind==='rodata'&&size)readonly.push([data.size,data.size+size]);
    data.size+=size;
  }
  function dataDirective(word,rest){
    if(word==='times'||word==='.rept'){
      const at=rest.findIndex(t=>Object.hasOwn(DEFINE,t.t?.toLowerCase())||Object.hasOwn(RESERVE,t.t?.toLowerCase()));
      if(at<1)fail('times richiede un numero e una direttiva, per esempio: times 10 db 0');
      const count=Number(evaluate(rest.slice(0,at),name=>lookup(name,here())));
      if(!(count>=0&&count<=MAX_DATA))fail('Numero di ripetizioni non valido.');
      for(let i=0;i<count;i++)dataDirective(rest[at].t.toLowerCase(),rest.slice(at+1));
      return true;
    }
    if(Object.hasOwn(DEFINE,word)){
      const size=DEFINE[word],parts=split(rest);
      if(!parts.length)fail(word+' richiede almeno un valore.');
      if(section==='data')cells.set(sections.data.size,size);
      for(const part of parts){
        const text=part.length===1&&part[0].t==='string'&&!(gnu&&part[0].quote==="'")?part[0].bytes:null;
        if(text&&(size===1||text.length>size)){const padded=Math.ceil(text.length/size)*size;emit(padded,()=>Uint8Array.from({length:padded},(_,i)=>text[i]??0));}
        else emit(size,at=>{
          const value=evaluate(part,name=>lookup(name,at)),bits=BigInt(size*8);
          if(value>=1n<<bits||value<-(1n<<(bits-1n)))fail('Il valore '+value+' non entra in '+size+' byte.');
          return Uint8Array.from({length:size},(_,i)=>Number((BigInt.asUintN(64,value)>>BigInt(8*i))&255n));
        });
      }
      return true;
    }
    if(Object.hasOwn(RESERVE,word)||['.zero','.skip','.space'].includes(word)){
      const count=Number(evaluate(split(rest)[0]??[],name=>lookup(name,here())))*(RESERVE[word]??1);
      if(!(count>=0&&count<=MAX_DATA))fail('Dimensione non valida.');
      if(section==='data'&&RESERVE[word]>1)cells.set(sections.data.size,RESERVE[word]);
      emit(count);return true;
    }
    if(['.ascii','.asciz','.string'].includes(word)){
      const parts=split(rest);
      if(!parts.length||parts.some(p=>p.length!==1||p[0].t!=='string'))fail(word+' richiede un testo fra virgolette.');
      for(const [text] of parts){const bytes=Uint8Array.from(word==='.ascii'?text.bytes:[...text.bytes,0]);emit(bytes.length,()=>bytes);}
      return true;
    }
    return false;
  }
  function statement(list){
    while(list.length>1&&list[1].t===':'&&list[0].t!=='string'){
      const name=list[0].t;
      if(!gnu&&list[2]?.t?.toLowerCase()==='equ'){list=[list[0],...list.slice(2)];break;}
      if(/^\d+$/.test(name))numeric.push({name,line,value:here()});else define(name,here());
      list=list.slice(2);
    }
    if(!list.length)return;
    const word=list[0].t.toLowerCase(),rest=list.slice(1),second=rest[0]?.t?.toLowerCase();
    if(second==='equ'||second==='='){const find=name=>lookup(name,here()),value=rest.slice(1);define(list[0].t,evaluate(value,find),moves(value,find));return;}
    if(word==='.equ'||word==='.set'){const [name,value]=split(rest);if(!value)fail(word+' richiede un nome e un valore.');const find=n=>lookup(n,here());define(name[0].t,evaluate(value,find),moves(value,find));return;}
    if(word==='section'||word==='.section'||word==='segment'){
      const name=second??'';
      const found=/^\.(data|bss|rodata)/.exec(name);
      if(name.startsWith('.text'))section='text';else if(found){section='data';kind=found[1];}else fail('Sezione sconosciuta: '+(rest[0]?.t??'')+'. Usa .text, .data o .bss.');
      return;
    }
    if(word==='.text'){section='text';return;}
    if(['.data','.bss','.rodata'].includes(word)){section='data';kind=word.slice(1);return;}
    if(['global','.global','.globl'].includes(word)){for(const part of split(rest))if(part[0])globals.add(part[0].t);return;}
    if(word==='extern'||word==='.extern')fail('Il simulatore non collega librerie esterne: extern non è disponibile.');
    if(['.type','.size','.file','.ident'].includes(word)||language.directive(word,rest))return;
    if(['align','.align','.balign','.p2align','alignb'].includes(word)){
      const given=Number(evaluate(split(rest)[0]??[],name=>lookup(name,here()))),n=word==='.p2align'||word==='.align'&&dialect.alignPower?2**given:given;
      if(section==='data'){if(!(n>0&&n<=4096))fail('Allineamento non valido.');emit((n-sections.data.size%n)%n);}
      return;
    }
    if(dataDirective(word,rest))return;
    // NASM accepts a label without a colon in front of data: conta dq 0
    if(second&&(Object.hasOwn(DEFINE,second)||Object.hasOwn(RESERVE,second)||second==='times')){define(list[0].t,here());dataDirective(second,rest.slice(1));return;}
    if(word.startsWith('.')&&!language.knows(word))fail('Direttiva sconosciuta: '+word);
    if(section!=='text')fail('Le istruzioni vanno nella sezione .text. Scrivi «'+(gnu?'.text':'section .text')+'» prima di questa riga.');
    pending.push({line,parent,address:here(),...language.statement(word,rest,list)});
  }
  // %define and %assign give a name to a value; the rest of the macros of NASM is not available.
  function macros(list){
    const word=gnu?'':list[0]?.t?.toLowerCase()??'';
    if(word==='%define'||word==='%assign'){
      const name=list[1]?.t;
      if(!name||!/^[a-z_.?@\u00c0-\u024f]/i.test(name))fail(word+' richiede un nome, per esempio '+word+' LIMITE 10');
      if(word==='%define'&&/^\s*%define\s+[^\s(]+\(/i.test(lines[line-1]))fail('Le macro con parametri non sono disponibili nel simulatore: scrivi le istruzioni per esteso o usa una funzione.');
      constants.set(name,word==='%assign'?[{t:String(evaluate(expand(list.slice(2)),n=>lookup(n,here())))}]:expand(list.slice(2)));
      return [];
    }
    if(word==='%undef'){constants.delete(list[1]?.t);return [];}
    if(/^%[a-z]/.test(word))fail('La direttiva '+word+' di NASM non è disponibile nel simulatore. %define NOME valore funziona.');
    return expand(list);
  }
  const expand=list=>constants.size?list.flatMap(token=>constants.get(token.t)?[...constants.get(token.t)]:[token]):list;
  let pendingAddress=0n;
  // What the language of the processor needs to read an operand: names have the value they have at the
  // instruction that is being built.
  const find=name=>lookup(name,pendingAddress),language=dialect.make({gnu,symbols,fail,split,value:list=>evaluate(list,find),moves:list=>moves(list,find),at:()=>pendingAddress,count:()=>pending.length,define:name=>define(name,here())});
  for(let i=0;i<lines.length;i++){
    line=i+1;
    try{let list=macros(tokens(lines[i],style));while(list.length){const stop=list.findIndex(t=>t.t===';');const one=stop<0?list:list.slice(0,stop);list=stop<0?[]:list.slice(stop+1);statement(one);}}
    catch(e){errors.push({line,message:e.message});if(errors.length>=20)break;}
  }

  const instructions=[];
  for(const item of pending){
    line=item.line;parent=item.parent;pendingAddress=item.address;
    try{instructions.push({line,address:item.address,source:lines[line-1].trim(),...language.build(item)});}
    catch(e){errors.push({line,message:e.message});if(errors.length>=20)break;}
  }
  const data=new Uint8Array(sections.data.size);
  for(const chunk of sections.data.chunks){
    line=chunk.line;parent=chunk.parent;
    try{
      const bytes=chunk.write(DATA+BigInt(chunk.at));
      if(chunk.zero&&bytes.some(Boolean))fail('La sezione .bss contiene soltanto spazio a zero, da riservare con '+dialect.zeros+'. I valori iniziali vanno nella sezione .data.');
      data.set(bytes,chunk.at);
    }catch(e){errors.push({line,message:e.message});if(errors.length>=20)break;}
  }
  if(errors.length)return {errors:errors.sort((a,b)=>a.line-b.line)};
  if(!instructions.length)return {errors:[{line:1,message:'Il programma non contiene istruzioni.'}]};
  const entry=symbols.get('_start')??symbols.get('main')??TEXT;
  return {errors:[],text:source,instructions,data,symbols,cells,readonly,entry,gnu,hasStart:symbols.has('_start')||symbols.has('main'),...language.finish?.()};
}
