// An x86-64 processor with memory, stack and the few Linux services a first program needs. It executes
// the instructions of assembler.mjs; nothing here touches the page or the network.
import {REGISTER_NAMES,RSP} from './isa.mjs';
import {TEXT,DATA} from './assembler.mjs';

const M64=0xffffffffffffffffn,PAGE=4096;
export const STACK_TOP=0x7ffffffff000n;
const STACK_SIZE=1<<20,HISTORY=20000,MOST_READS=64;
export const EXIT=0x7ffff7a00000n;
const RAX=0,RCX=1,RDX=2,RBP=5,RSI=6,RDI=7;
const MASK={1:0xffn,2:0xffffn,4:0xffffffffn,8:M64},SIGN={1:0x80n,2:0x8000n,4:0x80000000n,8:0x8000000000000000n};
export const hex=value=>'0x'+BigInt.asUintN(64,BigInt(value)).toString(16);
const signed=(value,size)=>BigInt.asIntN(size*8,value);

export class Fault extends Error{constructor(kind,message){super(message);this.kind=kind;}}

export class Machine{
  // options.input: bytes already typed; options.output(fd, bytes); options.registers: initial values by name;
  // options.call: label of a function to call instead of starting the program.
  constructor(program,options={}){
    this.program=program;this.options=options;
    this.regs=new BigUint64Array(16);
    this.cf=this.pf=this.af=this.zf=this.sf=this.of=this.df=false;
    this.data=new Uint8Array(Math.max(PAGE,Math.ceil((program.data.length+1)/PAGE)*PAGE));this.data.set(program.data);
    this.stack=new Uint8Array(STACK_SIZE);
    this.dataView=new DataView(this.data.buffer);this.stackView=new DataView(this.stack.buffer);
    this.input=options.input??new Uint8Array(0);this.inputAt=0;this.inputClosed=Boolean(options.inputClosed);
    this.status='pronto';this.exitCode=null;this.fault=null;this.steps=0;this.notices=[];this.history=[];this.writes=this.reads=null;this.service=null;this.printed=[];this.last=null;this.executed=null;
    const name=options.call,entry=name?program.symbols.get(name):program.entry;
    if(entry===undefined)throw new Fault('entry','Manca l’etichetta «'+name+'».');
    this.rip=entry;
    this.regs[RSP]=STACK_TOP-64n;
    if(name||program.symbols.get('main')===entry&&!program.symbols.has('_start'))this.push(EXIT,8);
    else{const path=STACK_TOP-24n;new TextEncoder().encode('./programma\0').forEach((byte,i)=>this.stackView.setUint8(Number(path+BigInt(i)-STACK_TOP)+STACK_SIZE,byte));this.store(this.regs[RSP],8,1n);this.store(this.regs[RSP]+8n,8,path);}
    for(const [register,value] of Object.entries(options.registers??{}))this.regs[REGISTER_NAMES.indexOf(register)]=BigInt.asUintN(64,BigInt(value));
    this.instruction=this.at(this.rip);
  }

  // Memory
  locate(address,size,writing){
    const offset=address-DATA;
    if(offset>=0n&&offset+BigInt(size)<=BigInt(this.data.length)){
      const at=Number(offset);
      if(writing&&this.program.readonly?.some(([from,to])=>at<to&&at+size>from))throw new Fault('segfault',`L’indirizzo ${hex(address)} si trova nella sezione .rodata, che si può soltanto leggere. I dati da modificare vanno in .data o in .bss.`);
      return [this.dataView,at];
    }
    const below=address-(STACK_TOP-BigInt(STACK_SIZE));
    if(below>=0n&&below+BigInt(size)<=BigInt(STACK_SIZE))return [this.stackView,Number(below)];
    const action=writing?'scrivere':'leggere';
    if(address<BigInt(PAGE))throw new Fault('segfault',`Il programma ha tentato di ${action} all’indirizzo ${hex(address)}. Un indirizzo così piccolo indica quasi sempre un registro usato come puntatore senza averci messo un indirizzo.`);
    if(address>=TEXT&&address<TEXT+BigInt(this.program.instructions.length*4+PAGE))throw new Fault('segfault',`L’indirizzo ${hex(address)} appartiene alle istruzioni: il simulatore non permette di ${action} lì.`);
    if(below<0n&&below>=-BigInt(PAGE*16))throw new Fault('segfault',`Lo stack è esaurito (${hex(address)}). La causa più comune è una ricorsione che non si ferma.`);
    if(address>=STACK_TOP)throw new Fault('segfault',`Il programma ha tentato di ${action} oltre l’inizio dello stack (${hex(address)}): ci sono più pop che push.`);
    throw new Fault('segfault',`Il programma ha tentato di ${action} all’indirizzo ${hex(address)}, che non appartiene né ai dati né allo stack.`);
  }
  load(address,size){
    const [view,at]=this.locate(address,size,false);
    const value=size===8?view.getBigUint64(at,true):BigInt(size===4?view.getUint32(at,true):size===2?view.getUint16(at,true):view.getUint8(at));
    if(this.reads&&this.reads.length<MOST_READS)this.reads.push({address,size,value});
    return value;
  }
  store(address,size,value){
    const [view,at]=this.locate(address,size,true);
    if(this.writes)this.writes.push([view,at,new Uint8Array(view.buffer).slice(at,at+size),address,value]);
    if(size===8)view.setBigUint64(at,value,true);else if(size===4)view.setUint32(at,Number(value),true);else if(size===2)view.setUint16(at,Number(value),true);else view.setUint8(at,Number(value));
  }
  push(value,size=8){const address=BigInt.asUintN(64,this.regs[RSP]-BigInt(size));this.store(address,size,value);this.regs[RSP]=address;}
  pop(size=8){const value=this.load(this.regs[RSP],size);this.regs[RSP]+=BigInt(size);return value;}

  // Operands
  address(o){
    let value=o.disp;
    if(o.base>=0)value+=this.regs[o.base];
    if(o.index>=0)value+=this.regs[o.index]*o.scale;
    return value&M64;
  }
  getReg(r,size,high=false){return high?(this.regs[r]>>8n)&0xffn:this.regs[r]&MASK[size];}
  setReg(r,size,value,high=false){
    if(size===8)this.regs[r]=value;
    else if(size===4)this.regs[r]=value&0xffffffffn; // A 32-bit write clears the upper half.
    else if(high)this.regs[r]=(this.regs[r]&~0xff00n)|((value&0xffn)<<8n);
    else this.regs[r]=(this.regs[r]&~MASK[size]&M64)|(value&MASK[size]);
  }
  read(o,size=o.size){
    if(o.kind==='imm')return o.value&MASK[size];
    if(o.kind==='reg')return this.getReg(o.reg,o.size,o.high);
    return this.load(this.address(o),size);
  }
  write(o,value,size=o.size){if(o.kind==='reg')this.setReg(o.reg,o.size,value,o.high);else this.store(this.address(o),size,value&MASK[size]);}

  // Flags
  result(value,size){
    this.zf=value===0n;this.sf=(value&SIGN[size])!==0n;
    let bits=Number(value&0xffn);bits^=bits>>4;bits^=bits>>2;bits^=bits>>1;this.pf=(bits&1)===0;
  }
  add(a,b,size,carry=0n){
    const wide=a+b+carry,value=wide&MASK[size];
    this.cf=wide>MASK[size];this.of=((a^value)&(b^value)&SIGN[size])!==0n;this.af=((a^b^value)&16n)!==0n;
    this.result(value,size);return value;
  }
  sub(a,b,size,borrow=0n){
    const value=(a-b-borrow)&MASK[size];
    this.cf=a<b+borrow;this.of=((a^b)&(a^value)&SIGN[size])!==0n;this.af=((a^b^value)&16n)!==0n;
    this.result(value,size);return value;
  }
  logic(value,size){this.cf=this.of=this.af=false;this.result(value,size);return value;}
  condition(name){
    switch(name){
      case 'e':return this.zf;case 'ne':return !this.zf;
      case 'l':return this.sf!==this.of;case 'ge':return this.sf===this.of;
      case 'le':return this.zf||this.sf!==this.of;case 'g':return !this.zf&&this.sf===this.of;
      case 'b':return this.cf;case 'ae':return !this.cf;case 'be':return this.cf||this.zf;case 'a':return !this.cf&&!this.zf;
      case 's':return this.sf;case 'ns':return !this.sf;case 'o':return this.of;case 'no':return !this.of;case 'p':return this.pf;case 'np':return !this.pf;
    }
  }
  flagsWord(){return BigInt(2|this.cf|this.pf<<2|this.af<<4|this.zf<<6|this.sf<<7|1<<9|this.df<<10|this.of<<11);}

  // Execution
  at(address){
    if(address===EXIT)return null;
    const offset=address-TEXT,count=BigInt(this.program.instructions.length);
    return offset>=0n&&offset%4n===0n&&offset/4n<count?this.program.instructions[Number(offset/4n)]:null;
  }
  jump(address){this.rip=address;}
  // One instruction. Returns the state of the machine: pronto, ingresso (waits for input), finito, errore.
  step(record=false){
    if(this.status!=='pronto'&&this.status!=='ingresso')return this.status;
    const i=this.instruction;
    const before=record?{regs:this.regs.slice(),flags:this.flags(),rip:this.rip,inputAt:this.inputAt,notices:this.notices.length,steps:this.steps}:null;
    this.writes=record?[]:null;this.reads=record?[]:null;this.service=null;this.status='pronto';
    try{
      if(this.rip===EXIT){this.finish(Number(this.regs[RAX]&0xffn));return this.status;}
      if(!i){
        const end=TEXT+BigInt(this.program.instructions.length*4);
        const {executed}=this;
        if(executed?.name==='ret'&&this.program.hasStart&&this.program.symbols.has('_start')&&this.regs[RSP]===STACK_TOP-56n)throw new Fault('segfault','Il programma comincia da _start, che nessuno ha chiamato: ret non trova un punto a cui tornare. Per terminare serve la syscall exit: mov rax, 60, poi il codice in rdi, poi syscall.');
        throw new Fault('segfault',this.rip===end?'L’esecuzione ha superato l’ultima istruzione. Un programma termina con la syscall exit (rax = 60), una funzione con ret.'
          :`L’esecuzione è saltata a ${hex(this.rip)}, che non è l’indirizzo di un’istruzione. Se è successo con ret, lo stack non era nello stato di partenza: ogni push deve avere la sua pop.`);
      }
      this.rip=i.address+4n;
      this.execute(i);
      if(this.status==='ingresso'){this.rip=i.address;if(before)this.restoreWrites();return this.status;}
      this.steps++;this.executed=i;
      if(this.rip===EXIT&&this.status==='pronto')this.finish(Number(this.regs[RAX]&0xffn));
      this.instruction=this.status==='pronto'?this.at(this.rip):i;
      if(before){Object.assign(before,{writes:this.writes,reads:this.reads,service:this.service,instruction:i,next:this.rip});this.history.push(before);if(this.history.length>2*HISTORY)this.history.splice(0,HISTORY);this.last=before;}
    }catch(e){
      if(!(e instanceof Fault))throw e;
      this.status='errore';this.fault={kind:e.kind,message:e.message,line:(i??this.executed)?.line??0};
      if(i)this.rip=i.address;
    }finally{this.writes=this.reads=null;}
    return this.status;
  }
  restoreWrites(){for(const [view,at,old] of this.writes.reverse())new Uint8Array(view.buffer).set(old,at);}
  // Steps back over the last recorded instruction. Text already written stays on the screen.
  back(){
    const before=this.history.pop();
    if(!before)return false;
    this.writes=before.writes;this.restoreWrites();this.writes=null;
    this.regs.set(before.regs);Object.assign(this,before.flags);this.rip=before.rip;this.inputAt=before.inputAt;this.steps=before.steps;while(this.printed.at(-1)?.step>=this.steps)this.printed.pop();
    this.notices.length=before.notices;this.status='pronto';this.fault=null;this.exitCode=null;this.instruction=this.at(this.rip);this.last=this.history.at(-1)??null;
    return true;
  }
  // What is on the screen, typed text included. now: with what the last instruction has added.
  show(bytes){if(bytes.length)this.printed.push({step:this.steps,bytes});}
  screen(now=true){
    const decoder=new TextDecoder();let text='';
    for(const {step,bytes} of this.printed.slice(-200))if(now||step<this.steps-1)text+=decoder.decode(bytes,{stream:true});
    return text;
  }
  flags(){const {cf,pf,af,zf,sf,of,df}=this;return {cf,pf,af,zf,sf,of,df};}
  finish(code){this.status='finito';this.exitCode=code;}

  execute(i){
    const {ops:[a,b,c],size}=i;
    if(i.family==='j'){if(this.condition(i.condition))this.jump(a.value);return;}
    if(i.family==='set'){this.write(a,this.condition(i.condition)?1n:0n,1);return;}
    if(i.family==='cmov'){const value=this.read(b);this.write(a,this.condition(i.condition)?value:this.read(a));return;}
    if(i.string){this.string(i);return;}
    switch(i.name){
      case 'mov':this.write(a,b.kind==='imm'?b.value&MASK[size]:this.read(b));break;
      case 'movzx':this.write(a,this.read(b));break;
      case 'movsx':case 'movsxd':this.write(a,BigInt.asUintN(size*8,signed(this.read(b),b.size)));break;
      case 'lea':this.write(a,this.address(b)&MASK[size]);break;
      case 'xchg':{const x=this.read(a),y=this.read(b);this.write(a,y);this.write(b,x);break;}
      case 'push':this.push(a.kind==='imm'?a.value&M64:this.read(a),size);break;
      case 'pop':{const value=this.pop(size);this.write(a,value);break;}
      case 'add':this.write(a,this.add(this.read(a),this.read(b,size),size));break;
      case 'adc':this.write(a,this.add(this.read(a),this.read(b,size),size,BigInt(this.cf)));break;
      case 'sub':this.write(a,this.sub(this.read(a),this.read(b,size),size));break;
      case 'sbb':this.write(a,this.sub(this.read(a),this.read(b,size),size,BigInt(this.cf)));break;
      case 'cmp':this.sub(this.read(a),this.read(b,size),size);break;
      case 'inc':{const {cf}=this;this.write(a,this.add(this.read(a),1n,size));this.cf=cf;break;}
      case 'dec':{const {cf}=this;this.write(a,this.sub(this.read(a),1n,size));this.cf=cf;break;}
      case 'neg':this.write(a,this.sub(0n,this.read(a),size));break;
      case 'and':this.write(a,this.logic(this.read(a)&this.read(b,size),size));break;
      case 'or':this.write(a,this.logic(this.read(a)|this.read(b,size),size));break;
      case 'xor':this.write(a,this.logic(this.read(a)^this.read(b,size),size));break;
      case 'test':this.logic(this.read(a)&this.read(b,size),size);break;
      case 'not':this.write(a,~this.read(a)&MASK[size]);break;
      case 'mul':this.multiply(this.read(a),size,false);break;
      case 'imul':
        if(!b)this.multiply(this.read(a),size,true);
        else{
          const [x,y]=c?[b,c]:b.kind==='imm'?[a,b]:[a,b];
          const product=signed(this.read(x,size),size)*signed(this.read(y,size),size),value=BigInt.asUintN(size*8,product);
          this.write(a,value);this.cf=this.of=signed(value,size)!==product;
        }
        break;
      case 'div':case 'idiv':this.divide(this.read(a),size,i.name==='idiv');break;
      case 'cbw':this.setReg(RAX,2,BigInt.asUintN(16,signed(this.getReg(RAX,1),1)));break;
      case 'cwde':this.setReg(RAX,4,BigInt.asUintN(32,signed(this.getReg(RAX,2),2)));break;
      case 'cdqe':this.setReg(RAX,8,BigInt.asUintN(64,signed(this.getReg(RAX,4),4)));break;
      case 'cwd':this.setReg(RDX,2,this.getReg(RAX,2)&SIGN[2]?0xffffn:0n);break;
      case 'cdq':this.setReg(RDX,4,this.getReg(RAX,4)&SIGN[4]?0xffffffffn:0n);break;
      case 'cqo':this.setReg(RDX,8,this.regs[RAX]&SIGN[8]?M64:0n);break;
      case 'shl':case 'shr':case 'sar':case 'rol':case 'ror':this.shift(i.name,a,b?this.read(b,1):1n,size);break;
      case 'bt':{
        let index=this.read(b,b.kind==='imm'?1:size);const bits=BigInt(size*8);
        if(a.kind==='mem'&&b.kind==='reg'){const at=signed(index,size);this.cf=(this.load((this.address(a)+(at>>3n))&M64,1)>>(at&7n)&1n)===1n;}
        else this.cf=(this.read(a)>>(index%bits)&1n)===1n;
        break;
      }
      case 'bsf':case 'bsr':{
        const value=this.read(b);this.zf=value===0n;
        if(value){let n=0n;if(i.name==='bsf')while(!(value>>n&1n))n++;else n=BigInt(value.toString(2).length-1);this.write(a,n);}
        else if(size===4)this.write(a,this.read(a));
        break;
      }
      case 'popcnt':{const value=this.read(b);let n=0n;for(let v=value;v;v&=v-1n)n++;this.write(a,n);this.cf=this.of=this.sf=this.af=this.pf=false;this.zf=value===0n;break;}
      case 'bswap':{let value=this.read(a),out=0n;for(let k=0;k<size;k++){out=out<<8n|value&0xffn;value>>=8n;}this.write(a,out);break;}
      case 'jmp':this.jump(a.kind==='imm'?a.value:this.read(a));break;
      case 'call':{const target=a.kind==='imm'?a.value:this.read(a);this.push(this.rip);this.jump(target);break;}
      case 'ret':this.jump(this.pop());break;
      case 'leave':this.regs[RSP]=this.regs[RBP];this.regs[RBP]=this.pop();break;
      case 'loop':this.regs[RCX]-=1n;if(this.regs[RCX])this.jump(a.value);break;
      case 'jrcxz':if(!this.regs[RCX])this.jump(a.value);break;
      case 'clc':this.cf=false;break;case 'stc':this.cf=true;break;case 'cmc':this.cf=!this.cf;break;
      case 'cld':this.df=false;break;case 'std':this.df=true;break;
      case 'nop':break;
      case 'hlt':this.finish(0);break;
      case 'syscall':this.system();break;
      default:throw new Fault('illegal','Istruzione non disponibile nel simulatore: '+i.name+'.');
    }
  }
  multiply(factor,size,withSign){
    const a=this.getReg(RAX,size),bits=BigInt(size*8);
    const product=withSign?signed(a,size)*signed(factor,size):a*factor,wide=BigInt.asUintN(size*16,product);
    const low=wide&MASK[size],high=wide>>bits;
    if(size===1)this.setReg(RAX,2,wide);else{this.setReg(RAX,size,low);this.setReg(RDX,size,high);}
    this.cf=this.of=withSign?signed(low,size)!==product:high!==0n;
  }
  divide(divisor,size,withSign){
    const bits=BigInt(size*8);
    if(divisor===0n)throw new Fault('divide','Divisione per zero.');
    let dividend=size===1?this.getReg(RAX,2):this.getReg(RDX,size)<<bits|this.getReg(RAX,size),by=divisor;
    if(withSign){dividend=BigInt.asIntN(size*16,dividend);by=signed(divisor,size);}
    const quotient=dividend/by,rest=dividend%by;
    const fits=withSign?quotient>=-SIGN[size]&&quotient<SIGN[size]:quotient<=MASK[size];
    if(!fits)throw new Fault('divide','Il quoziente non entra nel registro. '+(withSign?'Prima di idiv usa cqo (o cdq a 32 bit) per preparare rdx.':'Prima di div azzera rdx, per esempio con xor edx, edx.'));
    const q=quotient&MASK[size],r=rest&MASK[size];
    if(size===1)this.setReg(RAX,2,r<<8n|q);else{this.setReg(RAX,size,q);this.setReg(RDX,size,r);}
  }
  shift(name,target,places,size){
    const bits=size*8,count=Number(places&(size===8?63n:31n)),value=this.read(target);
    if(!count){if(size===4)this.write(target,value);return;}
    const n=BigInt(count),top=SIGN[size];
    if(name==='rol'||name==='ror'){
      const turn=BigInt(count%bits),out=turn?(name==='rol'?value<<turn|value>>(BigInt(bits)-turn):value>>turn|value<<(BigInt(bits)-turn))&MASK[size]:value;
      this.write(target,out);
      this.cf=name==='rol'?(out&1n)===1n:(out&top)!==0n;
      this.of=name==='rol'?((out&top)!==0n)!==this.cf:((out&top)!==0n)!==((out&(top>>1n))!==0n);
      return;
    }
    let out;
    if(name==='shl'){out=value<<n&MASK[size];this.cf=count<=bits&&(value>>BigInt(bits-count)&1n)===1n;this.of=((out&top)!==0n)!==this.cf;}
    else if(name==='shr'){out=value>>n;this.cf=(value>>(n-1n)&1n)===1n;this.of=(value&top)!==0n;}
    else{const s=signed(value,size);out=s>>n&MASK[size];this.cf=(s>>(n-1n)&1n)===1n;this.of=false;}
    this.write(target,out);this.af=false;this.result(out,size);
  }
  string(i){
    const {string:size}=i,kind=i.name.slice(0,-1),repeat=i.prefix&&i.prefix!=='lock';
    const move=r=>{this.regs[r]=this.regs[r]+(this.df?-BigInt(size):BigInt(size));};
    while(!repeat||this.regs[RCX]){
      if(kind==='movs'){this.store(this.regs[RDI],size,this.load(this.regs[RSI],size));move(RSI);move(RDI);}
      else if(kind==='stos'){this.store(this.regs[RDI],size,this.getReg(RAX,size));move(RDI);}
      else if(kind==='lods'){this.setReg(RAX,size,this.load(this.regs[RSI],size));move(RSI);}
      else if(kind==='scas'){this.sub(this.getReg(RAX,size),this.load(this.regs[RDI],size),size);move(RDI);}
      else{this.sub(this.load(this.regs[RSI],size),this.load(this.regs[RDI],size),size);move(RSI);move(RDI);}
      if(!repeat)return;
      this.regs[RCX]-=1n;
      if((kind==='scas'||kind==='cmps')&&this.zf!==!i.prefix.startsWith('repn'))return;
    }
  }

  // Linux services: read, write, exit. The others answer as a kernel without them, with a notice.
  system(){
    const number=Number(this.regs[RAX]),[first,second,third]=[this.regs[RDI],this.regs[RSI],this.regs[RDX]];
    const notice=text=>{if(this.notices.length<50)this.notices.push({line:this.instruction.line,text});};
    let answer=0n;
    this.service={number,bytes:null,answer:null};
    if(number===60||number===231){this.finish(Number(first&0xffn));return;}
    const valid=(address,size)=>{try{if(size)this.locate(address,size,false);return true;}catch{return false;}};
    if(number===0||number===1){
      const size=third>(1n<<20n)?Number.MAX_SAFE_INTEGER:Number(third);
      if(number===1&&first!==1n&&first!==2n||number===0&&first!==0n){answer=-9n;notice(`syscall: il descrittore ${first} non è aperto. Per scrivere sul terminale rdi vale 1, per leggere 0.`);}
      else if(!valid(second,size)){answer=-14n;notice(`syscall: i ${third} byte a partire da ${hex(second)} non sono tutti accessibili. In rsi va l’indirizzo, in rdx il numero di byte.`);}
      else if(number===1){const [view,at]=size?this.locate(second,size,false):[this.dataView,0];this.service.bytes=new Uint8Array(view.buffer).slice(at,at+size);this.show(this.service.bytes);this.options.output?.(Number(first),this.service.bytes);answer=BigInt(size);}
      else{
        const left=this.input.length-this.inputAt;
        if(!left&&!this.inputClosed&&size){this.status='ingresso';return;}
        let n=0;while(n<size&&n<left){const byte=this.input[this.inputAt+n];this.store(second+BigInt(n),1,BigInt(byte));n++;if(byte===10)break;}
        this.service.bytes=this.input.slice(this.inputAt,this.inputAt+n);this.show(this.service.bytes);this.inputAt+=n;answer=BigInt(n);
      }
    }else if(number===39)answer=1000n;
    else{answer=-38n;notice(`syscall: il servizio numero ${this.regs[RAX]} non è disponibile nel simulatore. Sono previsti 0 (read), 1 (write) e 60 (exit).`);}
    this.service.answer=answer;this.regs[RAX]=BigInt.asUintN(64,answer);this.regs[RCX]=this.rip;this.regs[11]=this.flagsWord();
  }
}
