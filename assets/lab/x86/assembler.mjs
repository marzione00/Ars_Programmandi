// From source text to instructions and data. Intel syntax, in the two dialects used in courses: NASM
// (section .data, db, resb) and the GNU assembler (.data, .quad, .intel_syntax noprefix).
import {REGISTERS,instruction,MNEMONICS} from './isa.mjs';
import {encode,lengthOf,near} from './encoder.mjs';
import {TEXT,number as numberOf,nearest} from '../asm/text.mjs';
import {readSource} from '../asm/source.mjs';

const SIZES={byte:1,word:2,dword:4,qword:8};
const GNU=/^[ \t]*\.(?:intel_syntax|globa?l|text|data|bss|section|quad|byte|ascii|asciz|string|long|int|word|zero|skip|space|equ|set)\b(?!\s*:)/m;
const COMMON={
  isRegister:name=>REGISTERS.has(name),make:operands,
  define:{db:1,dw:2,dd:4,dq:8,'.byte':1,'.word':2,'.short':2,'.value':2,'.long':4,'.int':4,'.quad':8,'.8byte':8,'.4byte':4,'.2byte':2},reserve:{resb:1,resw:2,resd:4,resq:8},
};
const NASM={...COMMON,style:'nasm',zeros:'resb, resw, resd o resq'},GAS={...COMMON,style:'gas',zeros:'.zero'};
const FLOATING=/^(?:[xyz]mm\d+|st\d?)$/,FLOATING_NAMES=/^(?:mov|add|sub|mul|div|sqrt|max|min|ucomi|comi|cvt\w*)(?:ss|sd|ps|pd|si2ss|si2sd)$|^v?(?:movap|movup|movdq|p(?:add|sub|mul|xor|or|and)[bwdq]?)|^f(?:ld|st|add|sub|mul|div|sqrt)/;

// The addresses of the instructions depend on how many bytes each of them takes, and the length of a jump on
// how far it goes: the program is read again until nothing moves. A jump that has become long stays long.
export function assemble(source){
  const far=new Set(),dialect=GNU.test(source)?GAS:NASM;let places=null;
  for(;;){
    const program=readSource(source,places,dialect);if(program.errors.length)return program;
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
// The operands of x86-64: which ones an instruction accepts, and how large they are.
function operands({gnu,symbols,fail,split,value,moves}){
  let relative=false;
  function directive(word,rest){
    if(word==='default')relative=rest[0]?.t?.toLowerCase()==='rel';
    if(word==='bits'&&rest[0]?.t!=='64')fail('Il simulatore esegue soltanto codice a 64 bit.');
    if(word==='.att_syntax')fail('Il simulatore legge la sintassi Intel. Scrivi .intel_syntax noprefix.');
    return ['bits','default','cpu','.intel_syntax'].includes(word);
  }
  function statement(word,rest,list){
    let prefix='',name=word,operands=rest;
    if(['rep','repe','repz','repne','repnz','lock'].includes(word)){prefix=word;name=rest[0]?.t?.toLowerCase()??'';operands=rest.slice(1);}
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
    return {known,prefix,operands:split(operands)};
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
    const number=()=>value(items);
    const named=items.some(t=>/^[A-Za-z_.@?~]/.test(t.t)&&t.t!=='string'&&numberOf(t.t)===null&&!/^\d+[bf]$/.test(t.t));
    // In the GNU dialect a bare name is the content of memory at that address, unless offset is written.
    if(gnu&&named&&!isOffset&&!branch&&known.name!=='push'){
      const constant=items.length===1&&symbols.has(items[0].t)&&symbols.get(items[0].t)<TEXT;
      if(!constant)return {kind:'mem',base:-1,index:-1,scale:1n,disp:number(),size,place:moves(items)};
    }
    return {kind:'imm',value:number(),size:sized?size:0,label:named,place:named&&moves(items)};
  }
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
      if(at<0){out.disp+=BigInt(termSign)*value(term);out.place||=moves(term);continue;}
      const name=term[at].t.toLowerCase();
      if(name==='rip'){if(term.length>1)fail('rip può soltanto essere sommato a un’etichetta.');out.rip=true;continue;}
      const reg=REGISTERS.get(name);
      if(reg.size!==8)fail('Negli indirizzi si usano registri a 64 bit: scrivi '+[...REGISTERS.values()].find(r=>r.reg===reg.reg&&r.size===8).name+' al posto di '+name+'.');
      if(termSign<0)fail('In un indirizzo un registro si può sommare, non sottrarre.');
      if(term.length===1){
        if(out.base<0)out.base=reg.reg;else if(out.index<0)out.index=reg.reg;else fail('Un indirizzo contiene al massimo due registri.');
      }else{
        if(term.length!==3||term[1].t!=='*')fail('Forma dell’indirizzo non valida. Lo schema è [base + indice*scala + numero].');
        const scale=value([term[at===0?2:0]]);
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
  function build(item){
    const known=item.known,ops=item.operands.map((o,i)=>operand(o,known,i,item.operands.length));
    if(['shl','sal','shr','sar','rol','ror'].includes(known.name)&&ops[1]?.kind==='reg'&&ops[1].name!=='cl')fail('Il numero di posti può essere una costante o il registro cl.');
    check(known,ops);
    const size=sizes(known,ops);
    for(const o of ops)if(o.kind==='mem'&&!o.size&&known.name!=='lea')o.size=size;
    if(ops.some(o=>o.kind==='reg'&&o.high)&&ops.some(o=>o.kind==='reg'&&(o.size===8||o.reg>7||o.size===1&&!o.high&&o.reg>=4)))fail('ah, bh, ch e dh non si combinano con i registri a 64 bit o con r8-r15.');
    return {name:known.name==='sal'?'shl':known.name,family:known.family,condition:known.condition,string:known.string??0,prefix:item.prefix,size,ops:ops.map(o=>immediate(known,o,size,ops))};
  }
  return {directive,statement,build,knows:name=>Boolean(instruction(name))};
}
