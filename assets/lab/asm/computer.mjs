// What the simulated processors have in common: registers, memory, one instruction at a time forwards and
// backwards, the screen and the few Linux services a first program needs. Nothing here touches the page or
// the network. A processor adds its instructions with execute(), its flags with flags(), and says in arch:
//   registers: how many; sp: the stack pointer; result: the register of the value of a function;
//   overrun, exitCall: how its programs go wrong; services: {number: 'read'|'write'|'exit'|'pid'}, call: [number,
//   first, second, third, answer], the registers of a request, and names for the messages.
import {TEXT,DATA} from './text.mjs';

const PAGE=4096;
export const M64=0xffffffffffffffffn,STACK_TOP=0x7ffffffff000n,EXIT=0x7ffff7a00000n;
const STACK_SIZE=1<<20,HISTORY=20000,MOST_READS=64;
export const MASK={1:0xffn,2:0xffffn,4:0xffffffffn,8:M64},SIGN={1:0x80n,2:0x8000n,4:0x80000000n,8:0x8000000000000000n};
export const hex=value=>'0x'+BigInt.asUintN(64,BigInt(value)).toString(16);
export const signed=(value,size)=>BigInt.asIntN(size*8,value);

export class Fault extends Error{constructor(kind,message){super(message);this.kind=kind;}}

export class Computer{
  // options.input: bytes already typed; options.output(fd, bytes); options.registers: initial values by name;
  // options.call: label of a function to call instead of starting the program.
  constructor(program,options,arch){
    this.program=program;this.options=options;this.arch=arch;
    this.regs=new BigUint64Array(arch.registers);
    this.data=new Uint8Array(Math.max(PAGE,Math.ceil((program.data.length+1)/PAGE)*PAGE));this.data.set(program.data);
    this.stack=new Uint8Array(STACK_SIZE);
    this.dataView=new DataView(this.data.buffer);this.stackView=new DataView(this.stack.buffer);
    this.input=options.input??new Uint8Array(0);this.inputAt=0;this.inputClosed=Boolean(options.inputClosed);
    this.status='pronto';this.exitCode=null;this.fault=null;this.steps=0;this.notices=[];this.history=[];this.writes=this.reads=null;this.service=null;this.printed=[];this.last=null;this.executed=null;
    const name=options.call,entry=name?program.symbols.get(name):program.entry;
    if(entry===undefined)throw new Fault('entry','Manca l’etichetta «'+name+'».');
    this.pc=entry;
    this.regs[arch.sp]=STACK_TOP-64n;
  }
  // Someone has called the program, or one of its functions, and waits for it.
  get called(){return Boolean(this.options.call)||this.program.symbols.get('main')===this.program.entry&&!this.program.symbols.has('_start');}
  // What Linux leaves on the stack of a new program: how many arguments, and the first one, its name.
  start(){
    const path=STACK_TOP-24n,top=this.regs[this.arch.sp];new TextEncoder().encode('./programma\0').forEach((byte,i)=>this.stackView.setUint8(Number(path+BigInt(i)-STACK_TOP)+STACK_SIZE,byte));
    this.store(top,8,1n);this.store(top+8n,8,path);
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
    if(address>=TEXT&&address<this.program.end+BigInt(PAGE)){const pool=this.pool(address,size,writing);if(pool)return pool;throw new Fault('segfault',`L’indirizzo ${hex(address)} appartiene alle istruzioni: il simulatore non permette di ${action} lì.`);}
    if(below<0n&&below>=-BigInt(PAGE*16))throw new Fault('segfault',`Lo stack è esaurito (${hex(address)}). La causa più comune è una ricorsione che non si ferma.`);
    if(address>=STACK_TOP)throw new Fault('segfault',`Il programma ha tentato di ${action} oltre l’inizio dello stack (${hex(address)}): ${this.arch.overrun}.`);
    throw new Fault('segfault',`Il programma ha tentato di ${action} all’indirizzo ${hex(address)}, che non appartiene né ai dati né allo stack.`);
  }
  // The constants that an assembler keeps after the instructions: see the machine of ARM.
  pool(){return null;}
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

  // Execution
  at(address){
    return this.program.at.get(address)??null;
  }
  jump(address){this.pc=address;}
  // One instruction. Returns the state of the machine: pronto, ingresso (waits for input), finito, errore.
  step(record=false){
    if(this.status!=='pronto'&&this.status!=='ingresso')return this.status;
    const i=this.instruction;
    const before=record?{regs:this.regs.slice(),flags:this.flags(),pc:this.pc,inputAt:this.inputAt,notices:this.notices.length,steps:this.steps}:null;
    this.writes=record?[]:null;this.reads=record?[]:null;this.service=null;this.status='pronto';
    try{
      if(this.pc===EXIT){this.finish(Number(this.regs[this.arch.result]&0xffn));return this.status;}
      if(!i){
        throw new Fault('segfault',this.lost());
      }
      this.pc=i.next;
      this.execute(i);
      if(this.status==='ingresso'){this.pc=i.address;if(before)this.restoreWrites();return this.status;}
      this.steps++;this.executed=i;
      if(this.pc===EXIT&&this.status==='pronto')this.finish(Number(this.regs[this.arch.result]&0xffn));
      this.instruction=this.status==='pronto'?this.at(this.pc):i;
      if(before){Object.assign(before,{writes:this.writes,reads:this.reads,service:this.service,instruction:i,next:this.pc});this.history.push(before);if(this.history.length>2*HISTORY)this.history.splice(0,HISTORY);this.last=before;}
    }catch(e){
      if(!(e instanceof Fault))throw e;
      this.status='errore';this.fault={kind:e.kind,message:e.message,line:(i??this.executed)?.line??0};
      if(i)this.pc=i.address;
    }finally{this.writes=this.reads=null;}
    return this.status;
  }
  restoreWrites(){for(const [view,at,old] of this.writes.reverse())new Uint8Array(view.buffer).set(old,at);}
  // Steps back over the last recorded instruction. Text already written stays on the screen.
  back(){
    const before=this.history.pop();
    if(!before)return false;
    this.writes=before.writes;this.restoreWrites();this.writes=null;
    this.regs.set(before.regs);Object.assign(this,before.flags);this.pc=before.pc;this.inputAt=before.inputAt;this.steps=before.steps;while(this.printed.at(-1)?.step>=this.steps)this.printed.pop();
    this.notices.length=before.notices;this.status='pronto';this.fault=null;this.exitCode=null;this.instruction=this.at(this.pc);this.last=this.history.at(-1)??null;
    return true;
  }
  // What is on the screen, typed text included. now: with what the last instruction has added.
  show(bytes){if(bytes.length)this.printed.push({step:this.steps,bytes});}
  screen(now=true){
    const decoder=new TextDecoder();let text='';
    for(const {step,bytes} of this.printed.slice(-200))if(now||step<this.steps-1)text+=decoder.decode(bytes,{stream:true});
    return text;
  }
  finish(code){this.status='finito';this.exitCode=code;}

  // Linux services: read, write, exit. The others answer as a kernel without them, with a notice. Returns the
  // answer, or null when the program ends or waits for the keyboard.
  serve(){
    const {services,call,names,exitCall}=this.arch,number=Number(this.regs[call[0]]),[first,second,third]=call.slice(1,4).map(r=>this.regs[r]),kind=services[number];
    const notice=text=>{if(this.notices.length<50)this.notices.push({line:this.instruction.line,text});};
    let answer=0n;
    this.service={number,kind,bytes:null,answer:null};
    if(kind==='exit'){this.finish(Number(first&0xffn));return null;}
    const valid=(address,size)=>{try{if(size)this.locate(address,size,false);return true;}catch{return false;}};
    if(kind==='read'||kind==='write'){
      const size=third>(1n<<20n)?Number.MAX_SAFE_INTEGER:Number(third);
      if(kind==='write'&&first!==1n&&first!==2n||kind==='read'&&first!==0n){answer=-9n;notice(`${exitCall}: il descrittore ${first} non è aperto. Per scrivere sul terminale ${names[1]} vale 1, per leggere 0.`);}
      else if(!valid(second,size)){answer=-14n;notice(`${exitCall}: i ${third} byte a partire da ${hex(second)} non sono tutti accessibili. In ${names[2]} va l’indirizzo, in ${names[3]} il numero di byte.`);}
      else if(kind==='write'){const [view,at]=size?this.locate(second,size,false):[this.dataView,0];this.service.bytes=new Uint8Array(view.buffer).slice(at,at+size);this.show(this.service.bytes);this.options.output?.(Number(first),this.service.bytes);answer=BigInt(size);}
      else{
        const left=this.input.length-this.inputAt;
        if(!left&&!this.inputClosed&&size){this.status='ingresso';return null;}
        let n=0;while(n<size&&n<left){const byte=this.input[this.inputAt+n];this.store(second+BigInt(n),1,BigInt(byte));n++;if(byte===10)break;}
        this.service.bytes=this.input.slice(this.inputAt,this.inputAt+n);this.show(this.service.bytes);this.inputAt+=n;answer=BigInt(n);
      }
    }else if(kind==='pid')answer=1000n;
    else{answer=-38n;notice(`${exitCall}: il servizio numero ${this.regs[call[0]]} non è disponibile nel simulatore. Sono previsti ${this.arch.offered}.`);}
    this.service.answer=answer;this.regs[call[4]]=BigInt.asUintN(64,answer);
    return answer;
  }
}
