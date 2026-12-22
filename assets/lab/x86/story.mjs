// What happens inside the computer during one instruction, told in the phases of the course on computer
// architecture: fetch, decode, execute, memory, write back, PC. Everything comes from what the simulator
// recorded for that instruction: nothing is invented for the drawing. A real processor overlaps many
// instructions and keeps copies of the memory in its caches; here they follow one another.
import {REGISTER_NAMES,CONDITION,RSP} from './isa.mjs';
import {TEXT,DATA} from './assembler.mjs';
import {STACK_TOP,EXIT} from './machine.mjs';

const RAX=0,RCX=1,RDX=2,RBP=5,RSI=6,RDI=7,STACK_LOW=STACK_TOP-(1n<<20n);
const signed=(value,size)=>BigInt.asIntN(size*8,value);
const OPERATORS={add:'+',adc:'+',sub:'−',sbb:'−',cmp:'−',and:'AND',or:'OR',xor:'XOR',test:'AND',imul:'×',shl:'<<',shr:'>>',sar:'>>',rol:'rol',ror:'ror'};
const FLAG_NAMES={cf:'CF',pf:'PF',zf:'ZF',sf:'SF',of:'OF'};
// The flags each condition looks at.
const TESTS={e:['zf'],ne:['zf'],l:['sf','of'],ge:['sf','of'],le:['zf','sf','of'],g:['zf','sf','of'],b:['cf'],ae:['cf'],be:['cf','zf'],a:['cf','zf'],s:['sf'],ns:['sf'],o:['of'],no:['of'],p:['pf'],np:['pf']};
const list=items=>items.length<2?items.join(''):items.slice(0,-1).join(', ')+' e '+items.at(-1);
// The last digits are enough to tell apart two addresses of the stack.
const brief=value=>'…'+BigInt.asUintN(64,value).toString(16).slice(-4);
export const hex=value=>'0x'+BigInt.asUintN(64,value).toString(16);

// Where an address points: the part of the memory and the closest label of the program.
export function place(program,address){
  if(address===EXIT)return {area:'istruzioni',name:'fine del programma'};
  if(address>=STACK_LOW&&address<STACK_TOP)return {area:'stack',name:'stack'};
  if(address>=DATA&&address<DATA+BigInt(program.data.length||1)){
    let name='',at=-1n;
    for(const [label,where] of program.symbols)if(where>=DATA&&where<=address&&where>at){name=label.replace(/^.+(?=\.)/,'');at=where;}
    return {area:'dati',name:at<0n?'dati':at===address?name:`${name} + ${address-at}`};
  }
  const step=address-TEXT;
  if(step>=0n&&step%4n===0n&&step/4n<BigInt(program.instructions.length)){
    const label=[...program.symbols].find(([,where])=>where===address)?.[0].replace(/^.+(?=\.)/,''),{line}=program.instructions[Number(step/4n)];
    return {area:'istruzioni',name:label?`${label}, riga ${line}`:`riga ${line}`};
  }
  return null;
}
// A number for a reader: an address in hexadecimal, anything else in decimal with its sign.
export function short(program,value,size=8){
  if(size===8&&place(program,value))return hex(value);
  const number=signed(value,size);
  return number>-(10n**12n)&&number<10n**12n?number.toString().replace('-','−'):hex(value);
}
export function long(program,value,size=8){
  const where=size===8?place(program,value):null;
  return where?`${hex(value)} (${where.name})`:short(program,value,size);
}

// The state of the registers that an instruction names or uses without naming them.
const register=(regs,o)=>{const mask=(1n<<BigInt(o.size*8))-1n;return (o.high?regs[o.reg]>>8n:regs[o.reg])&mask;};

export function story(machine,describe=()=>''){
  const failed=machine.status==='errore',before=failed?null:machine.last,i=failed?machine.instruction:before?.instruction,scenes=[];
  if(!i)return scenes;
  const {program}=machine,regs=before?.regs??machine.regs,after=machine.regs,flags=before?.flags??machine.flags(),reads=before?.reads??[],writes=(before?.writes??[]).map(([,,old,address,value])=>({address,value,size:old.length,old})),{service}=before??{};
  const {name,size,ops,ops:[a,b,c]}=i,S=(value,n=8)=>short(program,value,n),L=(value,n=8)=>long(program,value,n);
  const scene=(phase,text,{moves=[],lit=[],alu='',done=[],tags=[]}={})=>scenes.push({phase,text,moves,lit,alu,done,tags});
  const reg=r=>'reg:'+r,called=r=>REGISTER_NAMES[r],areaOf=address=>place(program,address)?.area??'dati';
  const mem=ops.find(o=>o.kind==='mem'),valueOf=(o,n=o.size||size)=>o.kind==='reg'?register(regs,o):o.kind==='imm'?o.value&((1n<<BigInt(n*8))-1n):reads[0]?.value??0n;
  const addressOf=o=>(o.disp+(o.base>=0?regs[o.base]:0n)+(o.index>=0?regs[o.index]*o.scale:0n))&0xffffffffffffffffn;

  // Fetch
  scene('Fetch',`rip contiene ${hex(i.address)}, l’indirizzo della prossima istruzione. La CPU lo invia alla RAM e riceve l’istruzione della riga ${i.line}.`,
    {moves:[{from:'controllo',to:'istruzioni',tag:hex(i.address),kind:'address',at:[0,.45]},{from:'istruzioni',to:'controllo',tag:name,kind:'code',at:[.5,1]}],lit:['istruzioni','controllo']});

  // Decode: the registers that will be read, with the value they hold now.
  const reading=new Map(),need=(r,n=8,shown=called(r))=>{if(r>=0&&!reading.has(r))reading.set(r,{shown,value:n===8?regs[r]:regs[r]&((1n<<BigInt(n*8))-1n),n});};
  const operand=o=>{if(o?.kind==='reg')need(o.reg,o.high?8:o.size,o.high?called(o.reg):o.name);else if(o?.kind==='mem'){need(o.base);need(o.index);}};
  const COPIES=['mov','movzx','movsx','movsxd','lea','pop','bsf','bsr','popcnt'],target=COPIES.includes(name)||i.family==='set'||c&&name==='imul';
  ops.forEach((o,k)=>{if(o.kind==='mem'||k||!target)operand(o);});
  if(['push','pop','call','ret'].includes(name))need(RSP);
  if(name==='leave')need(RBP);
  if(['mul','div','idiv'].includes(name)||name==='imul'&&!b)need(RAX,size,{1:'al',2:'ax',4:'eax',8:'rax'}[size]);
  if(['div','idiv'].includes(name)&&size>1)need(RDX,size,{2:'dx',4:'edx',8:'rdx'}[size]);
  if(name==='loop'||name==='jrcxz')need(RCX);
  if(['cbw','cwde','cdqe','cwd','cdq','cqo'].includes(name))need(RAX);
  if(name==='syscall'){need(RAX);need(RDI);if(service&&(service.number===0||service.number===1)){need(RSI);need(RDX);}}
  if(i.string){const kind=name.slice(0,-1);if(kind!=='stos'&&kind!=='scas')need(RSI);if(kind!=='lods')need(RDI);if(kind==='stos'||kind==='scas')need(RAX,i.string,{1:'al',2:'ax',4:'eax',8:'rax'}[i.string]);if(i.prefix)need(RCX);}
  const values=[...reading.values()].map(({shown,value,n})=>`${shown} = ${L(value,n)}`);
  scene('Decode',`${describe(name)||name}${values.length?` Legge ${list(values)}.`:''}`,{lit:['controllo',...[...reading.keys()].map(reg)],tags:[...reading].map(([r,{value,n}])=>({at:reg(r),text:S(value,n)}))});

  // Execute: first the address, when the instruction computes one.
  const where=mem&&addressOf(mem),calculated=mem&&(mem.base>=0||mem.index>=0);
  if(calculated){
    const parts=[];
    if(mem.base>=0)parts.push(S(regs[mem.base]));
    if(mem.index>=0)parts.push(S(regs[mem.index])+(mem.scale>1n?` · ${mem.scale}`:''));
    const shift=signed(mem.disp,8);
    let formula=parts.join(' + ');if(shift)formula+=shift<0n?` − ${-shift}`:` + ${S(mem.disp)}`;
    if(parts.length>1||shift||mem.scale>1n)scene('Execute',name==='lea'?`Calcola ${formula} = ${L(where)}. La memoria non viene letta.`:`Calcola l’indirizzo fra parentesi: ${formula} = ${L(where)}.`,
      {moves:[mem.base,mem.index].filter(r=>r>=0).map((r,k)=>({from:reg(r),to:k?'alu.b':'alu.a',tag:S(regs[r]),kind:'address',at:[0,.6]})),lit:['alu'],alu:`${formula} = ${S(where)}`});
  }

  if(failed){
    scene('Errore',machine.fault.message,{lit:[machine.fault.kind==='divide'?'errore:alu':machine.fault.kind==='segfault'&&(mem||['push','pop','call','ret','leave'].includes(name)||i.string)?'errore:ram':'errore:controllo']});
    return scenes;
  }

  const source=o=>o.kind==='reg'?reg(o.reg):o.kind==='imm'?'controllo':'porta';
  // Memory, reading.
  const shownBytes=n=>n===1?'un byte':n+' byte';
  function fetchData({address,size:n,value},text=''){
    scene('Memory',text||`La RAM riceve l’indirizzo ${L(address)} e risponde con ${shownBytes(n)}: ${L(value,n)}.`,
      {moves:[{from:'porta',to:areaOf(address)+':'+address,tag:hex(address),kind:'address',at:[0,.45]},{from:areaOf(address)+':'+address,to:'porta',tag:S(value,n),kind:'value',at:[.5,1]}],lit:[areaOf(address)+':'+address]});
  }
  // Memory, writing.
  function storeData({address,size:n,value},from='alu.r',text=''){
    scene('Memory',text||`Scrive ${L(value,n)} nella RAM all’indirizzo ${L(address)}, ${shownBytes(n)}.`,
      {moves:[{from,to:areaOf(address)+':'+address,tag:S(value,n),kind:'value',at:[0,.9]}],lit:['scritto:'+areaOf(address)+':'+address],done:['memory']});
  }
  // Write back: the registers that receive a value, even when it is the one they already had.
  function writeBack(items){
    const changes=items.map(({r})=>regs[r]===after[r]?`${called(r)} resta ${L(after[r])}`:`${called(r)} passa da ${L(regs[r])} a ${L(after[r])}`);
    scene('Write back',changes.length>1?list(changes)+'.':`Il valore entra nel registro: ${changes[0]}.`,
      {moves:items.filter(({from})=>from).map(({r,from,tag})=>({from,to:reg(r),tag:tag??S(after[r]),kind:'value',at:[0,.85]})),lit:items.map(({r})=>'scritto:'+reg(r)),done:items.map(({r})=>reg(r)),tags:items.map(({r})=>({at:reg(r),text:S(after[r]),done:true}))});
  }
  const now=machine.flags(),changed=Object.keys(FLAG_NAMES).filter(key=>now[key]!==flags[key]);
  const flagText=()=>' '+(changed.length?`Flag modificati: ${list(changed.map(key=>`${FLAG_NAMES[key]} = ${Number(now[key])}`))}.`:'I flag non cambiano.');
  const flagLights=()=>changed.map(key=>'scritto:flag:'+key);
  // Execute, in the ALU.
  function compute(formula,inputs,text,{withFlags=true}={}){
    scene('Execute',text+(withFlags?flagText():''),{moves:inputs.slice(0,2).map(({from,tag},k)=>({from,to:k?'alu.b':'alu.a',tag,kind:'value',at:[0,.6]})),lit:['alu',...(withFlags?flagLights():[])],alu:formula,done:withFlags?['flags']:[]});
  }
  const input=(o,n=size)=>({from:source(o),tag:S(valueOf(o,n),n)});
  function condition(alias){
    const {test,text}=CONDITION.get(alias),holds=machine.condition(test),looked=TESTS[test];
    scene('Execute',`Il controllo legge ${looked.length>1?'i flag':'il flag'} ${list(looked.map(key=>`${FLAG_NAMES[key]} = ${Number(flags[key])}`))}. La condizione «${text}» ${holds?'è vera':'è falsa'}.`,
      {moves:looked.map(key=>({from:'flag:'+key,to:'controllo',tag:`${FLAG_NAMES[key]} ${Number(flags[key])}`,kind:'value',at:[0,.7]})),lit:looked.map(key=>'flag:'+key)});
    return holds;
  }
  const destination=(o,from,value)=>{if(o.kind==='reg')writeBack([{r:o.reg,from,tag:value}]);else storeData(writes.at(-1),from);};
  const loaded=()=>{if(mem&&reads.length&&name!=='lea')fetchData(reads[0]);};

  if(name==='mov'){loaded();if(a.kind==='mem')storeData(writes[0],source(b));else writeBack([{r:a.reg,from:source(b),tag:S(valueOf(b,size),size)}]);}
  else if(['movzx','movsx','movsxd'].includes(name)){loaded();const value=register(after,a);compute(`${S(valueOf(b),b.size)} → ${S(value,a.size)}`,[input(b,b.size)],`Il valore passa da ${b.size*8} a ${a.size*8} bit e ${name==='movzx'?'i bit aggiunti valgono 0':'i bit aggiunti ripetono il segno'}: ${S(value,a.size)}.`,{withFlags:false});writeBack([{r:a.reg,from:'alu.r'}]);}
  else if(name==='lea')writeBack([{r:a.reg,from:calculated?'alu.r':'controllo'}]);
  else if(name==='xchg'){
    loaded();
    const registers=ops.filter(o=>o.kind==='reg');
    if(mem){storeData(writes.at(-1),reg(registers[0].reg));writeBack([{r:registers[0].reg,from:'porta'}]);}
    else writeBack([{r:a.reg,from:reg(b.reg)},{r:b.reg,from:reg(a.reg)}]);
  }
  else if(name==='push'||name==='call'){
    if(mem&&reads.length)loaded();
    const top=after[RSP],by=regs[RSP]-top;
    compute(`rsp − ${by} = ${brief(top)}`,[{from:reg(RSP),tag:hex(regs[RSP])}],`Lo stack cresce verso indirizzi più bassi: rsp − ${by} = ${hex(top)}.`,{withFlags:false});
    storeData(writes.at(-1),name==='call'?'controllo':source(a),name==='call'?`Scrive in cima allo stack l’indirizzo di ritorno ${L(writes.at(-1).value)}: ret lo userà per tornare qui.`:'');
    writeBack([{r:RSP,from:'alu.r'}]);
  }
  else if(name==='pop'||name==='ret'){
    fetchData(reads[0],name==='ret'?`Legge in cima allo stack l’indirizzo di ritorno: ${L(reads[0].value)}.`:'');
    const top=regs[RSP]+BigInt(reads[0].size);
    compute(`rsp + ${reads[0].size} = ${brief(top)}`,[{from:reg(RSP),tag:hex(regs[RSP])}],`Il valore letto esce dallo stack: rsp + ${reads[0].size} = ${hex(top)}. I byte restano nella RAM, sotto la cima.`,{withFlags:false});
    if(name==='pop'&&a.kind==='mem'){storeData(writes.at(-1),'porta');writeBack([{r:RSP,from:'alu.r'}]);}
    else writeBack([...(name==='pop'&&a.reg!==RSP?[{r:a.reg,from:'porta',tag:S(reads[0].value,a.size)}]:[]),{r:RSP,from:name==='pop'&&a.reg===RSP?'porta':'alu.r'}]);
  }
  else if(name==='leave'){fetchData(reads[0],`Legge dallo stack, all’indirizzo contenuto in rbp, il valore precedente di rbp: ${L(reads[0].value)}.`);writeBack([{r:RBP,from:'porta'},{r:RSP,from:reg(RBP)}]);}
  else if(OPERATORS[name]&&b){
    loaded();
    const shifts=['shl','shr','sar','rol','ror'].includes(name),[x,y]=c?[b,c]:[a,b],n=shifts?1:size,left=valueOf(x,size),right=valueOf(y,n),operator=OPERATORS[name],borrow=name==='adc'||name==='sbb'?` ${operator} CF (${Number(flags.cf)})`:'';
    const result=name==='cmp'?(left-right)&((1n<<BigInt(size*8))-1n):name==='test'?left&right:a.kind==='reg'?register(after,a):writes.at(-1).value;
    const formula=`${S(left,size)} ${operator} ${S(right,n)}${borrow} = ${S(result,size)}`;
    compute(formula,[input(x,size),{from:source(y),tag:S(right,n)}],`${name==='cmp'||name==='test'?'La ALU calcola':'La ALU esegue'} ${formula}.${name==='cmp'||name==='test'?' Il risultato non viene conservato: servono i flag.':''}`);
    if(name!=='cmp'&&name!=='test')destination(a,'alu.r',S(result,size));
  }
  else if(['shl','shr','sar','rol','ror','inc','dec','neg','not','bswap','popcnt','bsf','bsr','bt'].includes(name)){
    loaded();
    const from=['popcnt','bsf','bsr'].includes(name)?b:a,x=S(valueOf(from,size),size),result=name==='bt'?0n:a.kind==='reg'?register(after,a):writes.at(-1).value,r=S(result,size);
    const formula={inc:`${x} + 1 = ${r}`,dec:`${x} − 1 = ${r}`,neg:`0 − ${x} = ${r}`,not:`NOT ${x} = ${r}`,bswap:`byte invertiti: ${r}`,popcnt:`bit a 1 in ${x}: ${r}`,bsf:`primo bit a 1 di ${x}: ${r}`,bsr:`ultimo bit a 1 di ${x}: ${r}`,bt:name==='bt'?`bit ${S(valueOf(b,1),1)} di ${x} = ${Number(now.cf)}`:''}[name]??`${x} ${OPERATORS[name]} 1 = ${r}`;
    compute(formula,[input(from,size)],`La ALU esegue ${formula}.`,{withFlags:!['not','bswap'].includes(name)});
    if(name!=='bt')destination(a,'alu.r',r);
  }
  else if(name==='mul'||name==='imul'){
    loaded();
    const high=size>1&&register(after,{reg:RDX,size}),low=register(after,{reg:RAX,size:size===1?2:size}),sign=name==='imul',product=sign?signed(register(regs,{reg:RAX,size}),size)*signed(valueOf(a,size),size):register(regs,{reg:RAX,size})*valueOf(a,size);
    const formula=`${S(register(regs,{reg:RAX,size}),size)} × ${S(valueOf(a,size),size)} = ${product.toString().length<14?product.toString().replace('-','−'):hex(product)}`;
    compute(formula,[{from:reg(RAX),tag:S(register(regs,{reg:RAX,size}),size)},input(a,size)],`La ALU esegue ${formula}.`);
    writeBack([{r:RAX,from:'alu.r',tag:S(low,size===1?2:size)},...(size>1?[{r:RDX,from:'alu.r',tag:S(high,size)}]:[])]);
  }
  else if(name==='div'||name==='idiv'){
    loaded();
    const sign=name==='idiv',bits=BigInt(size*8);let dividend=size===1?register(regs,{reg:RAX,size:2}):register(regs,{reg:RDX,size})<<bits|register(regs,{reg:RAX,size});if(sign)dividend=BigInt.asIntN(size*16,dividend);
    const by=sign?signed(valueOf(a,size),size):valueOf(a,size),text=v=>{const t=v.toString();return t.length<14?t.replace('-','−'):hex(v);};
    compute(`${text(dividend)} ÷ ${text(by)} = ${text(dividend/by)}, resto ${text(dividend%by)}`,[{from:reg(RAX),tag:text(dividend)},input(a,size)],`${size>1?'rdx e rax insieme contengono il dividendo. ':''}La ALU divide ${text(dividend)} per ${text(by)}: quoziente ${text(dividend/by)}, resto ${text(dividend%by)}.`,{withFlags:false});
    writeBack([{r:RAX,from:'alu.r',tag:text(dividend/by)},...(size>1?[{r:RDX,from:'alu.r',tag:text(dividend%by)}]:[])]);
  }
  else if(['cbw','cwde','cdqe','cwd','cdq','cqo'].includes(name)){const into=name.startsWith('cw')&&name!=='cwde'||name==='cdq'||name==='cqo'?RDX:RAX;compute('bit del segno ripetuto',[{from:reg(RAX),tag:S(regs[RAX])}],'Ripete il bit del segno per occupare lo spazio più grande.',{withFlags:false});writeBack([{r:into,from:'alu.r'}]);}
  else if(i.family==='set'){const holds=condition(name.slice(3));destination(a,'controllo',holds?'1':'0');}
  else if(i.family==='cmov'){loaded();const holds=condition(name.slice(4));writeBack([{r:a.reg,from:holds?source(b):null}]);}
  else if(i.family==='j')condition(name.slice(1));
  else if(name==='loop'){compute(`${S(regs[RCX])} − 1 = ${S(after[RCX])}`,[{from:reg(RCX),tag:S(regs[RCX])}],`rcx conta i giri che mancano: ${S(regs[RCX])} − 1 = ${S(after[RCX])}.${after[RCX]?' Non è zero: il ciclo continua.':' È zero: il ciclo termina.'}`,{withFlags:false});writeBack([{r:RCX,from:'alu.r'}]);}
  else if(name==='jrcxz')scene('Execute',`Il controllo guarda rcx: ${regs[RCX]?'non è zero, il salto non avviene.':'è zero, il salto avviene.'}`,{moves:[{from:reg(RCX),to:'controllo',tag:S(regs[RCX]),kind:'value',at:[0,.7]}],lit:[reg(RCX)]});
  else if(name==='jmp')loaded();
  else if(i.string){
    const count=Math.max(reads.length,writes.length),many=i.prefix&&(regs[RCX]-after[RCX]);
    if(i.prefix&&!count)scene('Execute','rcx vale 0: non c’è nulla da ripetere.',{lit:[reg(RCX)]});
    else{
      if(reads.length)fetchData(reads[0],many?`Con ${i.prefix} l’operazione si ripete ${many} ${many===1n?'volta':'volte'}, una per elemento. La prima lettura è all’indirizzo ${L(reads[0].address)}.`:'');
      if(writes.length)storeData(writes[0],reads.length?'porta':reg(RAX),many>1n?`Scrive ${many} elementi da ${shownBytes(writes[0].size)}, a partire da ${L(writes[0].address)}.`:'');
      if(['scas','cmps'].includes(name.slice(0,-1)))compute('confronto',[{from:'porta',tag:S(reads[0].value,reads[0].size)}],'La ALU confronta i valori e conserva soltanto i flag.');
    }
    const moved=[RSI,RDI,RCX,RAX].filter(r=>regs[r]!==after[r]);
    if(moved.length)writeBack(moved.map(r=>({r,from:r===RAX?'porta':'alu.r'})));
  }
  else if(name==='syscall'){
    const asked=n=>({0:'read, leggere dalla tastiera',1:'write, scrivere sullo schermo',60:'exit, terminare il programma',231:'exit_group, terminare il programma'}[n]??'un servizio non disponibile');
    scene('Execute',`La CPU sospende il programma e passa il controllo al sistema operativo. In rax c’è ${service.number}: ${asked(service.number)}.`,{moves:[...reading].slice(0,2).map(([r,{value}])=>({from:reg(r),to:'controllo',tag:S(value),kind:'value',at:[0,.7]})),lit:['controllo']});
    const text=service.bytes&&JSON.stringify(new TextDecoder().decode(service.bytes)).slice(1,-1),area=regs[RSI]&&areaOf(regs[RSI])+':'+regs[RSI];
    if(service.number===1&&service.bytes)scene('Memory',`Il sistema operativo legge dalla RAM ${service.bytes.length} byte a partire da ${L(regs[RSI])} e li scrive sullo schermo: «${text.slice(0,60)}${text.length>60?'…':''}».`,{moves:[{from:area,to:'schermo',tag:text.length>12?text.slice(0,11)+'…':text||'0 byte',kind:'value',at:[0,.9]}],lit:[area,'schermo'],done:['screen']});
    else if(service.number===0&&service.bytes)scene('Memory',service.bytes.length?`Il sistema operativo copia nella RAM, a partire da ${L(regs[RSI])}, i ${service.bytes.length} byte arrivati dalla tastiera: «${text.slice(0,60)}».`:'L’ingresso è finito: non arriva alcun byte.',{moves:service.bytes.length?[{from:'schermo',to:area,tag:text.length>12?text.slice(0,11)+'…':text,kind:'value',at:[0,.9]}]:[],lit:['schermo',...(service.bytes.length?['scritto:'+area]:[])],done:['memory']});
    if(machine.status==='finito')scene('Memory',`Il sistema operativo chiude il programma e ne libera la memoria. Il codice di uscita è ${machine.exitCode}, preso da rdi.`,{moves:[{from:reg(RDI),to:'schermo',tag:'codice '+machine.exitCode,kind:'value',at:[0,.8]}],lit:['schermo']});
    else writeBack([{r:RAX,from:'controllo'},{r:RCX,from:'controllo'},{r:11,from:'controllo'}]);
  }
  else if(name==='nop')scene('Execute','Nessuna unità lavora: l’istruzione occupa soltanto tempo.');
  else if(changed.length||['clc','stc','cmc','cld','std'].includes(name))scene('Execute','Il controllo modifica il flag.'+(changed.length?flagText():''),{lit:flagLights(),done:['flags']});

  // The next instruction.
  if(machine.status!=='finito'||before.next===EXIT){
    const next=before.next,to=place(program,next),straight=next===i.address+4n,back=!straight&&next<i.address,jumps=i.family==='j'||['jmp','call','ret','loop','jrcxz'].includes(name);
    scene('PC',next===EXIT?'L’indirizzo di ritorno conduce alla fine del programma.'
      :straight?`${i.family==='j'||name==='jrcxz'||name==='loop'?'Il salto non avviene: ':''}rip avanza a ${hex(next)}, l’istruzione che segue${to?`, ${to.name.replace(/^.*, /,'')}`:''}.`
      :`${jumps?'Il salto avviene: ':''}rip prende l’indirizzo ${hex(next)}${to?` e l’esecuzione ${back?'torna':'passa'} a ${to.name}`:''}.`,{lit:['controllo'],done:['rip'],tags:[{at:'controllo',text:'rip '+hex(next),done:true}]});
  }
  // What is still to be shown at the end belongs to the last scene, so that nothing remains behind.
  const last=scenes.at(-1),shown=new Set(scenes.flatMap(item=>item.done));
  for(const item of ['flags','memory','screen','rip',...REGISTER_NAMES.map((_,r)=>reg(r))])if(!shown.has(item))last.done.push(item);
  return scenes;
}
