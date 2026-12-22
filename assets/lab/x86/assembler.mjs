// From source text to instructions and data. Intel syntax, in the two dialects used in courses: NASM
// (section .data, db, resb) and the GNU assembler (.data, .quad, .intel_syntax noprefix).
import {REGISTERS,instruction,MNEMONICS} from './isa.mjs';
import {encode,lengthOf,near} from './encoder.mjs';

export const TEXT=0x401000n,DATA=0x404000n;
const MASK=0xffffffffffffffffn;
const SIZES={byte:1,word:2,dword:4,qword:8};
const DEFINE={db:1,dw:2,dd:4,dq:8,'.byte':1,'.word':2,'.short':2,'.value':2,'.long':4,'.int':4,'.quad':8,'.8byte':8,'.4byte':4,'.2byte':2};
const RESERVE={resb:1,resw:2,resd:4,resq:8};
const GNU=/^\s*\.(?:intel_syntax|globa?l|text|data|bss|section|quad|byte|ascii|asciz|string|long|int|word|zero|skip|space|equ|set)\b(?!\s*:)/m;
const MAX_LINES=20000,MAX_DATA=1<<20;

export class AssemblyError extends Error{constructor(message,line){super(message);this.line=line;}}

const ESCAPES={n:10,t:9,r:13,0:0,a:7,b:8,f:12,v:11,e:27};
const utf8=new TextEncoder();
// Tokens of one line: strings are kept whole with their bytes; the comment is dropped.
function tokens(line,gnu){
  const out=[];let i=0;
  while(i<line.length){
    const c=line[i];
    if(/\s/.test(c)){i++;continue;}
    if(c===';'){if(gnu){out.push({t:';'});i++;continue;}break;}
    if(gnu&&(c==='#'||(c==='/'&&line[i+1]==='/')))break;
    if(c==='#')throw Error('In NASM i commenti cominciano con ; e non con #.');
    if(c==='"'||c==="'"||c==='`'){
      const escapes=c==='`'||gnu;let j=i+1;const bytes=[];
      for(;;){
        if(j>=line.length){if(gnu&&c==="'"&&j===i+2)break;throw Error('Virgolette non chiuse.');}
        if(line[j]===c)break;
        if(escapes&&line[j]==='\\'){
          const hex=/^x([0-9a-f]{1,2})/i.exec(line.slice(j+1)),octal=/^[0-7]{1,3}/.exec(line.slice(j+1));
          if(hex){bytes.push(parseInt(hex[1],16));j+=hex[0].length+1;}
          else if(octal){bytes.push(parseInt(octal[0],8)&255);j+=octal[0].length+1;}
          else{bytes.push(...(Object.hasOwn(ESCAPES,line[j+1])?[ESCAPES[line[j+1]]]:utf8.encode(line[j+1]??'')));j+=2;}
        }else{const char=String.fromCodePoint(line.codePointAt(j));bytes.push(...utf8.encode(char));j+=char.length;}
      }
      out.push({t:'string',bytes,quote:c});i=j+1;continue;
    }
    const word=/^(?:0x[0-9a-f_]+|[0-9][0-9a-z_]*|[.$_@%]?[a-z_.$@?\u00c0-\u024f][\w.$@#~?\u00c0-\u024f]*|<<|>>|\/\/|%%|\$\$|[^\w\s])/iu.exec(line.slice(i))[0];
    out.push({t:word});i+=word.length;
  }
  return out;
}
function number(word){
  const w=word.replaceAll('_','').toLowerCase();
  if(/^0x[0-9a-f]+$/.test(w))return BigInt(w);
  if(/^[0-9][0-9a-f]*h$/.test(w))return BigInt('0x'+w.slice(0,-1));
  if(/^0b[01]+$/.test(w))return BigInt(w);
  if(/^[01]+b$/.test(w))return BigInt('0b'+w.slice(0,-1));
  if(/^0o[0-7]+$/.test(w))return BigInt(w);
  if(/^\d+$/.test(w))return BigInt(w);
  return null;
}
function distance(a,b){
  const row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){let last=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const keep=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,last+(a[i-1]===b[j-1]?0:1));last=keep;}}
  return row[b.length];
}
function nearest(word,names,limit=2){
  let best=null,score=limit+1;
  for(const name of names){const d=distance(word,name);if(d<score){score=d;best=name;}}
  return best&&score<=Math.min(limit,Math.floor(word.length/2))?best:null;
}

// Expressions: + - * / % & | ^ ~ << >> and parentheses over numbers, characters and labels. In NASM / %
// and >> work without sign, as in the other operations of the processor; // and %% take the sign.
const unsigned=value=>BigInt.asUintN(64,value);
class Expression{
  constructor(list,symbols,gnu){this.list=list;this.i=0;this.symbols=symbols;this.gnu=gnu;}
  peek(){return this.list[this.i]?.t;}
  parse(level=0){
    const LEVELS=[['|'],['^'],['&'],['<<','>>'],['+','-'],['*','/','%','//','%%']];
    if(level===LEVELS.length)return this.unary();
    let left=this.parse(level+1);
    while(LEVELS[level].includes(this.peek())){
      const op=this.list[this.i++].t,right=this.parse(level+1);
      if(['/','%','//','%%'].includes(op)&&right===0n)throw Error('Divisione per zero nell’espressione.');
      if((op==='<<'||op==='>>')&&(right<0n||right>64n))throw Error('Spostamento non valido nell’espressione.');
      left={'|':()=>left|right,'^':()=>left^right,'&':()=>left&right,'<<':()=>left<<right,'>>':()=>(this.gnu?left:unsigned(left))>>right,'+':()=>left+right,'-':()=>left-right,'*':()=>left*right,'/':()=>this.gnu?left/right:unsigned(left)/unsigned(right),'%':()=>this.gnu?left%right:unsigned(left)%unsigned(right),'//':()=>left/right,'%%':()=>left%right}[op]();
    }
    return left;
  }
  unary(){
    const token=this.list[this.i++];
    if(!token)throw Error('Manca un valore.');
    if(token.t==='-')return -this.unary();
    if(token.t==='+')return this.unary();
    if(token.t==='~')return ~this.unary();
    if(token.t==='('){const value=this.parse();if(this.list[this.i++]?.t!==')')throw Error('Manca la parentesi chiusa.');return value;}
    if(token.t==='string'){if(!token.bytes.length||token.bytes.length>8)throw Error('Qui serve un numero o un carattere, non una stringa.');return token.bytes.reduceRight((n,b)=>(n<<8n)|BigInt(b),0n);}
    const value=number(token.t);
    if(value!==null)return value;
    if(REGISTERS.has(token.t.toLowerCase()))throw Error('Il registro '+token.t+' non può stare in questa espressione.');
    if(!/^[\w.$@?~\u00c0-\u024f]+$/.test(token.t))throw Error('Simbolo inatteso: '+token.t);
    return this.symbols(token.t);
  }
}
const calculate=(list,symbols,gnu)=>{const e=new Expression(list,symbols,gnu),value=e.parse();if(e.i<list.length)throw Error('Simbolo inatteso: '+(list[e.i].t==='string'?'stringa':list[e.i].t));return value;};
function split(list){
  const parts=[[]];let depth=0;
  for(const token of list){if(token.t==='['||token.t==='(')depth++;if(token.t===']'||token.t===')')depth--;if(token.t===','&&!depth)parts.push([]);else parts.at(-1).push(token);}
  return parts.length===1&&!parts[0].length?[]:parts;
}

const FLOATING=/^(?:[xyz]mm\d+|st\d?)$/,FLOATING_NAMES=/^(?:mov|add|sub|mul|div|sqrt|max|min|ucomi|comi|cvt\w*)(?:ss|sd|ps|pd|si2ss|si2sd)$|^v?(?:movap|movup|movdq|p(?:add|sub|mul|xor|or|and)[bwdq]?)|^f(?:ld|st|add|sub|mul|div|sqrt)/;

// The addresses of the instructions depend on how many bytes each of them takes, and the length of a jump on
// how far it goes: the program is read again until nothing moves. A jump that has become long stays long.
export function assemble(source){
  const far=new Set();let places=null;
  for(;;){
    const program=read(source,places);if(program.errors.length)return program;
    const next=[0];
    for(const [k,i] of program.instructions.entries()){
      i.index=k;i.fields=encode(i,far.has(k));
      if(places&&!far.has(k)&&!near(i,lengthOf(i.fields))){far.add(k);i.fields=encode(i,true);}
      next.push(next[k]+lengthOf(i.fields));i.next=i.address+BigInt(next[k+1]-next[k]);
    }
    if(places&&next.every((at,k)=>at===places[k])){
      const lost=program.instructions.find(({name,fields,address,next:end,ops})=>['loop','jrcxz'].includes(name)&&BigInt.asIntN(8,BigInt(fields.at(-1)[1][0]))!==ops[0].value-end);
      if(lost)return {errors:[{line:lost.line,message:lost.name+' raggiunge soltanto le istruzioni vicine, entro 128 byte. '+(lost.name==='loop'?'Al suo posto usa dec rcx e poi jnz.':'Al suo posto usa test rcx, rcx e poi jz.')}]};
      return {...program,at:new Map(program.instructions.map(i=>[i.address,i])),end:TEXT+BigInt(next.at(-1))};
    }
    places=next;
  }
}
// places: the distance of each instruction from the first one, when it is known.
function read(source,places){
  const lines=source.split('\n');
  if(lines.length>MAX_LINES)throw new AssemblyError('Programma troppo lungo.',MAX_LINES);
  const gnu=GNU.test(source),symbols=new Map(),numeric=[],pending=[];
  const sections={text:{at:TEXT,bytes:0},data:{at:DATA,chunks:[],size:0}};
  let section='text',parent='',line=0;
  const errors=[],globals=new Set(),constants=new Map(),cells=new Map(),readonly=[];let kind='data',relative=false;
  const evaluate=(list,find)=>calculate(list,find,gnu);
  const fail=message=>{throw new AssemblyError(message,line);};
  const scoped=name=>name.startsWith('.')&&!gnu?parent+name:name;
  const here=()=>section==='text'?TEXT+BigInt(places?.[pending.length]??pending.length*4):DATA+BigInt(sections.data.size);
  // moving: the names that are addresses, and not numbers. An expression is an address when it moves with them.
  const moving=new Set();let drift=0n;
  const moves=(list,find)=>{const before=evaluate(list,find);drift=1n;try{return evaluate(list,find)!==before;}finally{drift=0n;}};
  function lookup(name,at){
    if(name==='$')return at+drift;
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
    if(REGISTERS.has(name.toLowerCase()))fail('«'+name+'» è il nome di un registro e non può essere un’etichetta.');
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
    if(['bits','default','extern','.extern','.intel_syntax','.type','.size','.file','.ident','.p2align','cpu'].includes(word)){
      if(word.endsWith('extern'))fail('Il simulatore non collega librerie esterne: extern non è disponibile.');
      if(word==='default')relative=second==='rel';
      if(word==='bits'&&second!=='64')fail('Il simulatore esegue soltanto codice a 64 bit.');
      return;
    }
    if(word==='.att_syntax')fail('Il simulatore legge la sintassi Intel. Scrivi .intel_syntax noprefix.');
    if(['align','.align','.balign','alignb'].includes(word)){
      const n=Number(evaluate(split(rest)[0]??[],name=>lookup(name,here())));
      if(section==='data'){if(!(n>0&&n<=4096))fail('Allineamento non valido.');emit((n-sections.data.size%n)%n);}
      return;
    }
    if(dataDirective(word,rest))return;
    // NASM accepts a label without a colon in front of data: conta dq 0
    if(second&&(Object.hasOwn(DEFINE,second)||Object.hasOwn(RESERVE,second)||second==='times')){define(list[0].t,here());dataDirective(second,rest.slice(1));return;}
    if(word.startsWith('.')&&!instruction(word))fail('Direttiva sconosciuta: '+word);
    if(section!=='text')fail('Le istruzioni vanno nella sezione .text. Scrivi «'+(gnu?'.text':'section .text')+'» prima di questa riga.');
    let prefix='',name=word,operands=rest;
    if(['rep','repe','repz','repne','repnz','lock'].includes(word)){prefix=word;name=second??'';operands=rest.slice(1);}
    if(name==='retn')name='ret';
    const known=instruction(name);
    if(rest.some(t=>/^%(?:[re]?[a-ds][xipl]|r\d)/i.test(t.t??'')))fail('Questa è la sintassi AT&T, con % davanti ai registri. Il simulatore legge quella Intel: prima la destinazione, poi l’origine, per esempio mov rax, 5.');
    if(!known){
      if(name==='int')fail('int 0x80 chiama i servizi di Linux a 32 bit. Nel codice a 64 bit si usa syscall, con il numero del servizio in rax: 1 per scrivere, 60 per terminare.');
      if(FLOATING_NAMES.test(name)||rest.some(t=>FLOATING.test((t.t??'').toLowerCase())))fail('Le istruzioni in virgola mobile e vettoriali non sono disponibili nel simulatore.');
      const similar=nearest(name,MNEMONICS);
      fail('Istruzione sconosciuta: '+(name||word)+'.'+(similar?' Intendevi «'+similar+'»?':'')+(list.length===1?' Se è un’etichetta, aggiungi i due punti.':''));
    }
    if(prefix&&prefix!=='lock'&&!known.string)fail(prefix+' si usa soltanto con le istruzioni sulle stringhe, per esempio rep movsb.');
    pending.push({line,known,prefix,operands:split(operands),parent,address:here()});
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
  for(let i=0;i<lines.length;i++){
    line=i+1;
    try{let list=macros(tokens(lines[i],gnu));while(list.length){const stop=list.findIndex(t=>t.t===';');const one=stop<0?list:list.slice(0,stop);list=stop<0?[]:list.slice(stop+1);statement(one);}}
    catch(e){errors.push({line,message:e.message});if(errors.length>=20)break;}
  }

  function operand(list,known,index,total){
    let size=0,items=list.slice();
    const first=()=>items[0]?.t?.toLowerCase();
    const branch=known.operands.startsWith('l');
    if(['short','near','far'].includes(first()))items.shift();
    let sized=false;
    if(Object.hasOwn(SIZES,first()??'')){size=SIZES[first()];sized=true;items.shift();if(first()==='ptr')items.shift();}
    if(items.length===1&&REGISTERS.has(first()))return REGISTERS.get(first());
    let isOffset=false;
    if(first()==='offset'){isOffset=true;items.shift();}
    const open=items.findIndex(t=>t.t==='['),apart=t=>t&&(t.t==='string'||t.t==='['||/^[\w.$@?]/.test(t.t));
    if(open!==1&&REGISTERS.has(first())&&apart(items[1]))fail('Manca una virgola fra gli operandi, dopo '+items[0].t+'.');
    if(open>=0){
      const close=items.findIndex(t=>t.t===']');
      if(close<0)fail('Manca la parentesi quadra chiusa.');
      if(apart(items[close+1]))fail('Manca una virgola fra gli operandi, dopo la parentesi quadra chiusa.');
      if(items.at(-1).t!==']')fail('Simbolo inatteso dopo la parentesi quadra chiusa.');
      // msg[rip], tabella[rbx*8] and [tabella+rbx*8] mean the same.
      const inside=items.slice(open+1,-1);
      if(open>0)inside.push({t:'+'},...items.slice(0,open));
      return address(inside,size);
    }
    if(!items.length)fail('Manca un operando.');
    const find=name=>lookup(name,pendingAddress),value=()=>evaluate(items,find);
    const named=items.some(t=>/^[A-Za-z_.@?~]/.test(t.t)&&t.t!=='string'&&number(t.t)===null&&!/^\d+[bf]$/.test(t.t));
    // In the GNU dialect a bare name is the content of memory at that address, unless offset is written.
    if(gnu&&named&&!isOffset&&!branch&&known.name!=='push'){
      const constant=items.length===1&&symbols.has(items[0].t)&&symbols.get(items[0].t)<TEXT;
      if(!constant)return {kind:'mem',base:-1,index:-1,scale:1n,disp:value(),size,place:moves(items,find)};
    }
    return {kind:'imm',value:value(),size:sized?size:0,label:named,place:named&&moves(items,find)};
  }
  let pendingAddress=0n;
  function address(list,size){
    const out={kind:'mem',base:-1,index:-1,scale:1n,disp:0n,size,rip:false,place:false};
    if(!list.length)fail('L’indirizzo fra parentesi è vuoto.');
    const way=list[0].t.toLowerCase?.();if(way==='rel'||way==='abs')list=list.slice(1);
    // Terms at the first level, each with its sign.
    const terms=[];let sign=1,current=[],depth=0;
    for(const token of list){
      if(token.t==='(')depth++;if(token.t===')')depth--;
      if(!depth&&(token.t==='+'||token.t==='-')&&(current.length||!terms.length&&token.t==='-')){if(current.length)terms.push([sign,current]);current=[];sign=token.t==='-'?-1:1;}
      else if(token.t!=='+'||depth||current.length)current.push(token);
    }
    if(!current.length)fail('Manca un termine nell’indirizzo.');
    terms.push([sign,current]);
    for(const [termSign,term] of terms){
      const at=term.findIndex(t=>REGISTERS.has(t.t?.toLowerCase?.())||t.t?.toLowerCase?.()==='rip');
      if(at<0){const find=name=>lookup(name,pendingAddress);out.disp+=BigInt(termSign)*evaluate(term,find);out.place||=moves(term,find);continue;}
      const name=term[at].t.toLowerCase();
      if(name==='rip'){if(term.length>1)fail('rip può soltanto essere sommato a un’etichetta.');out.rip=true;continue;}
      const reg=REGISTERS.get(name);
      if(reg.size!==8)fail('Negli indirizzi si usano registri a 64 bit: scrivi '+[...REGISTERS.values()].find(r=>r.reg===reg.reg&&r.size===8).name+' al posto di '+name+'.');
      if(termSign<0)fail('In un indirizzo un registro si può sommare, non sottrarre.');
      if(term.length===1){
        if(out.base<0)out.base=reg.reg;else if(out.index<0)out.index=reg.reg;else fail('Un indirizzo contiene al massimo due registri.');
      }else{
        if(term.length!==3||term[1].t!=='*')fail('Forma dell’indirizzo non valida. Lo schema è [base + indice*scala + numero].');
        const scale=evaluate([term[at===0?2:0]],name=>lookup(name,pendingAddress));
        if(![1n,2n,4n,8n].includes(scale))fail('La scala può essere soltanto 1, 2, 4 o 8.');
        if(out.index>=0)fail('Un indirizzo contiene un solo registro moltiplicato.');
        if(reg.reg===4)fail('rsp non può essere moltiplicato in un indirizzo.');
        out.index=reg.reg;out.scale=scale;
      }
    }
    if(out.base<0&&out.index<0&&(way==='rel'||relative&&way!=='abs'))out.rip=true;
    if(out.index===4){if(out.base===4)fail('rsp compare due volte nell’indirizzo.');[out.base,out.index]=[out.index,out.base];}
    return out;
  }
  const shape=o=>o.kind==='reg'?'r':o.kind==='mem'?'m':'i';
  const accepts=(letter,o)=>letter==='x'?o.kind!=='imm':letter==='l'?o.kind==='imm':letter==='c'?o.kind==='reg'&&o.name==='cl':letter===shape(o);
  const text=o=>o.kind==='reg'?o.name+' ('+o.size*8+' bit)':o.kind==='mem'?'la memoria':'il numero';
  function check(known,ops){
    const forms=known.operands.split(' ');
    const wanted=[...new Set(forms.map(f=>f.length))];
    if(!wanted.includes(ops.length))fail(known.name+' richiede '+(wanted.length===1&&wanted[0]===0?'nessun operando':wanted.map(n=>n===0?'nessuno':n).join(' o ')+(wanted.at(-1)===1?' operando':' operandi'))+', qui ce ne sono '+ops.length+'.');
    if(ops[0]?.kind==='imm'&&['mul','div','idiv','imul'].includes(known.name))fail(known.name+' non accetta un numero come operando: mettilo prima in un registro, per esempio mov rbx, '+(ops[0].label?'…':ops[0].value)+' e poi '+known.name+' rbx.');
    if(ops[0]?.kind==='imm'&&ops[0].label&&!forms.some(f=>f[0]==='i'||f[0]==='l'))fail('Un’etichetta da sola è un indirizzo, cioè un numero. Per scrivere nella memoria servono la dimensione e le parentesi quadre, per esempio '+known.name+' qword [etichetta], …');
    if(ops[0]?.kind==='imm'&&!forms.some(f=>f[0]==='i'||f[0]==='l'))fail('Il primo operando di '+known.name+' è la destinazione: non può essere un numero.');
    if(ops.filter(o=>o.kind==='mem').length>1)fail('Due operandi in memoria nella stessa istruzione non sono ammessi: passa da un registro.');
    if(!forms.some(f=>f.length===ops.length&&[...f].every((letter,i)=>accepts(letter,ops[i]))))fail('Combinazione di operandi non ammessa per '+known.name+'.');
  }
  // The size of the operation: from the registers, or from the word written before the address.
  function sizes(known,ops){
    const {name}=known,[a,b]=ops;
    if(known.string)return known.string;
    if(!ops.length)return 8;
    if(known.operands.startsWith('l')&&(a.kind==='imm'))return 8;
    if(name==='jmp'||name==='call'){if(a.size&&a.size!==8)fail('L’indirizzo di destinazione occupa 64 bit.');return 8;}
    if(name==='push'||name==='pop'){
      if(a.kind==='reg'&&a.size!==8&&a.size!==2||a.size===4||a.size===1)fail(name+' lavora con registri a 64 bit: usa '+(a.kind==='reg'?[...REGISTERS.values()].find(r=>r.reg===a.reg&&r.size===8).name:'qword')+'.');
      return a.size===2?2:8;
    }
    if(name==='lea'){if(a.size===1)fail('lea richiede un registro di almeno 16 bit.');return a.size;}
    if(name==='movzx'||name==='movsx'||name==='movsxd'){
      if(!b.size)fail('Indica quanti byte leggere: byte, word'+(name==='movsxd'?' o dword':'')+' davanti all’indirizzo.');
      if(b.size>=a.size)fail(name+' copia da una dimensione minore a una maggiore: qui '+b.size*8+' bit vanno in '+a.size*8+'.');
      if(b.size===4&&name==='movzx')fail('Per estendere con zeri da 32 a 64 bit basta mov su un registro a 32 bit, per esempio mov eax, ebx.');
      if(b.size===4)known.name==='movsx'&&fail('Per estendere il segno da 32 a 64 bit si usa movsxd.');
      return a.size;
    }
    if(['shl','sal','shr','sar','rol','ror'].includes(name)){if(!a.size)fail('Dimensione ambigua: scrivi byte, word, dword o qword davanti all’indirizzo.');return a.size;}
    if(known.family==='set'){if(a.size&&a.size!==1)fail(name+' scrive un byte: usa un registro come al.');a.size=1;return 1;}
    const fixed=ops.filter(o=>o.kind!=='imm'&&o.size),size=fixed[0]?.size;
    if(!size)fail('Dimensione ambigua: scrivi byte, word, dword o qword davanti all’indirizzo.');
    const other=fixed.find(o=>o.size!==size);
    if(other)fail('Gli operandi hanno dimensioni diverse: '+text(fixed[0])+' e '+text(other)+(other.kind==='mem'?' ('+other.size*8+' bit)':'')+'.');
    if(['bsf','bsr','popcnt','bswap','bt'].includes(name)&&size===1||known.family==='cmov'&&size===1||name==='imul'&&ops.length>1&&size===1)fail(name+' non lavora con registri a 8 bit.');
    return size;
  }
  function immediate(known,op,size,ops){
    if(op.kind!=='imm'||known.operands.startsWith('l'))return op;
    const {name}=known,wide=name==='mov'&&ops[0].kind==='reg'&&size===8;
    const shift=['shl','sal','shr','sar','rol','ror','bt'].includes(name);
    if(shift){if(op.value<0n||op.value>255n)fail('Il numero di posti deve stare fra 0 e 255.');return op;}
    const bits=BigInt(size*8);
    if(op.value>=1n<<bits||op.value<-(1n<<(bits-1n)))fail('Il numero '+op.value+' non entra in '+size*8+' bit.');
    const signed=BigInt.asIntN(Number(bits),op.value);
    if(size===8&&!wide&&(signed>=1n<<31n||signed<-(1n<<31n)))fail(name+' accetta numeri fino a 32 bit con segno. Metti prima il valore in un registro con mov.');
    return {...op,value:BigInt.asUintN(64,signed)};
  }
  const instructions=[];
  for(const item of pending){
    line=item.line;parent=item.parent;pendingAddress=item.address;
    try{
      const known=item.known,ops=item.operands.map((o,i)=>operand(o,known,i,item.operands.length));
      if(['shl','sal','shr','sar','rol','ror'].includes(known.name)&&ops[1]?.kind==='reg'&&ops[1].name!=='cl')fail('Il numero di posti può essere una costante o il registro cl.');
      check(known,ops);
      const size=sizes(known,ops);
      for(const o of ops)if(o.kind==='mem'&&!o.size&&known.name!=='lea')o.size=size;
      if(ops.some(o=>o.kind==='reg'&&o.high)&&ops.some(o=>o.kind==='reg'&&(o.size===8||o.reg>7||o.size===1&&!o.high&&o.reg>=4)))fail('ah, bh, ch e dh non si combinano con i registri a 64 bit o con r8-r15.');
      instructions.push({line,address:item.address,name:known.name==='sal'?'shl':known.name,family:known.family,condition:known.condition,string:known.string??0,prefix:item.prefix,size,ops:ops.map(o=>immediate(known,o,size,ops)),source:lines[line-1].trim()});
    }catch(e){errors.push({line,message:e.message});if(errors.length>=20)break;}
  }
  const data=new Uint8Array(sections.data.size);
  for(const chunk of sections.data.chunks){
    line=chunk.line;parent=chunk.parent;
    try{
      const bytes=chunk.write(DATA+BigInt(chunk.at));
      if(chunk.zero&&bytes.some(Boolean))fail('La sezione .bss contiene soltanto spazio a zero, da riservare con '+(gnu?'.zero':'resb, resw, resd o resq')+'. I valori iniziali vanno nella sezione .data.');
      data.set(bytes,chunk.at);
    }catch(e){errors.push({line,message:e.message});if(errors.length>=20)break;}
  }
  if(errors.length)return {errors:errors.sort((a,b)=>a.line-b.line)};
  if(!instructions.length)return {errors:[{line:1,message:'Il programma non contiene istruzioni.'}]};
  const entry=symbols.get('_start')??symbols.get('main')??TEXT;
  return {errors:[],text:source,instructions,data,symbols,cells,readonly,entry,gnu,hasStart:symbols.has('_start')||symbols.has('main'),uninitialised:MASK};
}
