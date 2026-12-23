// An AArch64 processor. It executes the instructions of assembler.mjs; memory, steps and services are those of
// asm/computer.mjs.
import {REGISTER_NAMES,SP,LR} from './isa.mjs';
import {Computer,Fault,hex,signed,M64,MASK,SIGN,STACK_TOP,EXIT} from '../asm/computer.mjs';

const ARCH={registers:32,sp:SP,result:0,overrun:'il programma ha tolto dallo stack più di quanto vi ha messo',exitCall:'svc',services:{63:'read',64:'write',93:'exit',94:'exit',172:'pid'},
  call:[8,0,1,2,0],names:['x8','x0','x1','x2'],offered:'63 (read), 64 (write) e 93 (exit)'};
const unsigned=(value,size)=>BigInt.asUintN(size*8,value);

export class Machine extends Computer{
  constructor(program,options={}){
    super(program,options,ARCH);
    this.n=this.z=this.c=this.v=false;
    this.poolView=new DataView((program.pool??new Uint8Array(0)).slice().buffer);
    if(this.called)this.regs[LR]=EXIT;else this.start();
    for(const [register,value] of Object.entries(options.registers??{}))this.regs[REGISTER_NAMES.indexOf(register)]=BigInt.asUintN(64,BigInt(value));
    this.instruction=this.at(this.pc);
  }
  flags(){const {n,z,c,v}=this;return {n,z,c,v};}
  // The constants written with ldr x0, =value: they can be read, like the instructions they follow.
  pool(address,size,writing){
    const at=address-(this.program.poolAt??0n);
    return !writing&&at>=0n&&at+BigInt(size)<=BigInt(this.poolView.byteLength)?[this.poolView,Number(at)]:null;
  }
  lost(){
    if(this.executed?.name==='ret'&&this.program.symbols.has('_start')&&this.pc===0n)return 'Il programma comincia da _start, che nessuno ha chiamato: x30 vale 0 e ret non trova un punto a cui tornare. Per terminare serve il servizio exit: mov x8, #93, poi il codice in x0, poi svc #0.';
    if(this.executed?.name==='ret')return `ret ha portato a ${hex(this.pc)}, che non è l’indirizzo di un’istruzione. x30 contiene l’indirizzo di ritorno soltanto fino alla chiamata seguente: una funzione che ne chiama un’altra lo salva prima sullo stack.`;
    return this.pc===this.program.end?'L’esecuzione ha superato l’ultima istruzione. Un programma termina con il servizio exit (x8 = 93), una funzione con ret.'
      :`L’esecuzione è saltata a ${hex(this.pc)}, che non è l’indirizzo di un’istruzione.`;
  }

  // Registers: number 31 is the stack pointer or a register that is always zero, as the operand says.
  get(o,size=o.size){return o.zero?0n:this.regs[o.reg]&MASK[size];}
  set(o,value){if(!o.zero)this.regs[o.reg]=unsigned(value,o.size);} // A 32-bit write clears the upper half.
  // The last operand, moved or extended before the ALU uses it.
  second(o,more,size){
    if(o.kind==='imm')return unsigned(more?o.value<<more.amount:o.value,size);
    let value=this.get(o,size===8&&o.size===8?8:4);if(!more)return value;
    const extension=/^([us])xt([bhwx])$/.exec(more.name),bits=BigInt(size*8),n=more.amount;
    if(extension){const width={b:8,h:16,w:32,x:64}[extension[2]];value=extension[1]==='s'?BigInt.asIntN(width,value):BigInt.asUintN(width,value);return unsigned(value<<n,size);}
    return this.shifted(more.name,value,n%bits,size);
  }
  shifted(name,value,n,size){
    const bits=BigInt(size*8);
    return unsigned(name==='lsl'?value<<n:name==='lsr'?value>>n:name==='asr'?signed(value,size)>>n:n?value>>n|value<<(bits-n):value,size);
  }
  // Sums with the flags as the processor computes them: a subtraction is a sum with the inverted operand.
  sum(x,y,carry,size,set){
    const wide=x+y+carry,value=wide&MASK[size];
    if(set){this.c=wide>MASK[size];this.v=((x^value)&(y^value)&SIGN[size])!==0n;this.nz(value,size);}
    return value;
  }
  minus(x,y,size,set){return this.sum(x,~y&MASK[size],1n,size,set);}
  nz(value,size){this.n=(value&SIGN[size])!==0n;this.z=value===0n;}
  bits(value,size,set){if(set){this.nz(value,size);this.c=this.v=false;}return value;}
  condition(name){return Machine.holds(this,name);}
  static holds({n,z,c,v},name){
    switch(name){
      case 'eq':return z;case 'ne':return !z;case 'cs':return c;case 'cc':return !c;case 'mi':return n;case 'pl':return !n;case 'vs':return v;case 'vc':return !v;
      case 'hi':return c&&!z;case 'ls':return !c||z;case 'ge':return n===v;case 'lt':return n!==v;case 'gt':return !z&&n===v;case 'le':return z||n!==v;
    }
  }
  // Memory. The address, and the base as it will be afterwards.
  place(o){
    const base=this.regs[o.base.reg];
    if(o.base.reg===SP&&base&15n)throw new Fault('align',`sp vale ${hex(base)}: su ARM deve essere un multiplo di 16 quando si usa per leggere o scrivere. Sposta sp di 16 byte per volta, anche per salvare un solo registro.`);
    const more=o.index?this.second(o.index,o.extend??{name:'lsl',amount:0n},8):o.disp;
    return {address:o.mode==='post'?base:unsigned(base+more,8),after:o.mode==='offset'?null:unsigned(base+o.disp,8)};
  }
  update(o,after){if(after!==null)this.regs[o.base.reg]=after;}

  execute(i){
    const {name,ops:[a,b,c,d],ops,size}=i,more=ops.find(o=>o.kind==='shift'),R=o=>this.get(o),mask=MASK[size],bits=BigInt(size*8);
    if(i.family==='b'){if(this.condition(i.condition))this.jump(a.value);return;}
    switch(name){
      case 'mov':this.set(a,b.kind==='imm'?b.value:R(b));break;
      case 'mvn':this.set(a,~this.second(b,more,size));break;
      case 'movz':this.set(a,b.value<<(more?.amount??0n));break;case 'movn':this.set(a,~(b.value<<(more?.amount??0n)));break;
      case 'movk':{const at=more?.amount??0n;this.set(a,R(a)&~(0xffffn<<at)|b.value<<at);break;}
      case 'adr':this.set(a,b.value);break;case 'adrp':this.set(a,b.value&~4095n);break;
      case 'add':case 'adds':this.set(a,this.sum(R(b),this.second(c,more,size),0n,size,name==='adds'));break;
      case 'sub':case 'subs':this.set(a,this.minus(R(b),this.second(c,more,size),size,name==='subs'));break;
      case 'cmp':this.minus(R(a),this.second(b,more,size),size,true);break;case 'cmn':this.sum(R(a),this.second(b,more,size),0n,size,true);break;
      case 'neg':case 'negs':this.set(a,this.minus(0n,this.second(b,more,size),size,name==='negs'));break;
      case 'adc':case 'adcs':this.set(a,this.sum(R(b),R(c),BigInt(this.c),size,name==='adcs'));break;
      case 'sbc':case 'sbcs':this.set(a,this.sum(R(b),~R(c)&mask,BigInt(this.c),size,name==='sbcs'));break;
      case 'and':case 'ands':this.set(a,this.bits(R(b)&this.second(c,more,size),size,name==='ands'));break;
      case 'orr':this.set(a,R(b)|this.second(c,more,size));break;case 'eor':this.set(a,R(b)^this.second(c,more,size));break;
      case 'bic':case 'bics':this.set(a,this.bits(R(b)&~this.second(c,more,size)&mask,size,name==='bics'));break;
      case 'orn':this.set(a,R(b)|~this.second(c,more,size)&mask);break;case 'eon':this.set(a,R(b)^~this.second(c,more,size)&mask);break;
      case 'tst':this.bits(R(a)&this.second(b,more,size),size,true);break;
      case 'mul':this.set(a,R(b)*R(c));break;case 'mneg':this.set(a,-(R(b)*R(c)));break;
      case 'madd':this.set(a,R(d)+R(b)*R(c));break;case 'msub':this.set(a,R(d)-R(b)*R(c));break;
      case 'smull':this.set(a,signed(R(b),4)*signed(R(c),4));break;case 'umull':this.set(a,R(b)*R(c));break;
      case 'smulh':this.set(a,signed(R(b),8)*signed(R(c),8)>>64n);break;case 'umulh':this.set(a,R(b)*R(c)>>64n);break;
      case 'udiv':case 'sdiv':{
        const by=R(c);if(!by&&this.notices.length<50)this.notices.push({line:i.line,text:name+': il divisore è zero. Un processore ARM non segnala un errore e mette 0 nel registro.'});
        this.set(a,!by?0n:name==='udiv'?R(b)/by:signed(R(b),size)/signed(by,size));break;
      }
      case 'lsl':case 'lsr':case 'asr':case 'ror':this.set(a,this.shifted(name,R(b),(c.kind==='imm'?c.value:R(c))%bits,size));break;
      case 'extr':this.set(a,(R(b)<<bits|R(c))>>d.value);break;
      case 'ubfx':this.set(a,R(b)>>c.value&(1n<<d.value)-1n);break;case 'sbfx':this.set(a,BigInt.asIntN(Number(d.value),R(b)>>c.value));break;
      case 'ubfiz':this.set(a,(R(b)&(1n<<d.value)-1n)<<c.value);break;case 'sbfiz':this.set(a,BigInt.asIntN(Number(d.value),R(b))<<c.value);break;
      case 'bfi':{const field=(1n<<d.value)-1n;this.set(a,R(a)&~(field<<c.value)|(R(b)&field)<<c.value);break;}
      case 'bfxil':{const field=(1n<<d.value)-1n;this.set(a,R(a)&~field|R(b)>>c.value&field);break;}
      case 'sxtb':this.set(a,signed(R(b),1));break;case 'sxth':this.set(a,signed(R(b),2));break;case 'sxtw':this.set(a,signed(R(b),4));break;
      case 'uxtb':this.set(a,R(b)&0xffn);break;case 'uxth':this.set(a,R(b)&0xffffn);break;
      case 'clz':{const value=R(b);this.set(a,value?bits-BigInt(value.toString(2).length):bits);break;}
      case 'cls':{let value=R(b);if(value&SIGN[size])value=~value&mask;this.set(a,(value?bits-BigInt(value.toString(2).length):bits)-1n);break;}
      case 'rbit':{let value=R(b),out=0n;for(let k=0n;k<bits;k++){out=out<<1n|value&1n;value>>=1n;}this.set(a,out);break;}
      case 'rev':case 'rev16':case 'rev32':{const group=name==='rev'?size:name==='rev16'?2:4,value=R(b);let out=0n;for(let k=0;k<size;k++){const to=k-k%group+group-1-k%group;out|=(value>>BigInt(8*k)&0xffn)<<BigInt(8*to);}this.set(a,out);break;}
      case 'csel':this.set(a,this.condition(d.name)?R(b):R(c));break;case 'csinc':this.set(a,this.condition(d.name)?R(b):R(c)+1n);break;
      case 'csinv':this.set(a,this.condition(d.name)?R(b):~R(c));break;case 'csneg':this.set(a,this.condition(d.name)?R(b):-R(c));break;
      case 'cset':this.set(a,this.condition(b.name)?1n:0n);break;case 'csetm':this.set(a,this.condition(b.name)?-1n:0n);break;
      case 'cinc':this.set(a,this.condition(c.name)?R(b)+1n:R(b));break;case 'cinv':this.set(a,this.condition(c.name)?~R(b):R(b));break;case 'cneg':this.set(a,this.condition(c.name)?-R(b):R(b));break;
      case 'ccmp':case 'ccmn':
        if(this.condition(d.name)){const y=b.kind==='imm'?b.value:R(b);if(name==='ccmp')this.minus(R(a),y,size,true);else this.sum(R(a),y,0n,size,true);}
        else [this.n,this.z,this.c,this.v]=[8n,4n,2n,1n].map(bit=>(c.value&bit)!==0n);
        break;
      case 'b':this.jump(a.value);break;case 'bl':this.regs[LR]=i.next;this.jump(a.value);break;
      case 'br':this.jump(R(a));break;case 'blr':{const target=R(a);this.regs[LR]=i.next;this.jump(target);break;}
      case 'ret':this.jump(a?R(a):this.regs[LR]);break;
      case 'cbz':if(R(a)===0n)this.jump(b.value);break;case 'cbnz':if(R(a)!==0n)this.jump(b.value);break;
      case 'tbz':case 'tbnz':if((R(a)>>b.value&1n)===(name==='tbz'?0n:1n))this.jump(c.value);break;
      case 'ldr':case 'ldrb':case 'ldrh':case 'ldrsb':case 'ldrsh':case 'ldrsw':{
        if(b.kind==='literal'){this.set(a,this.load(b.address,size));break;}
        const {address,after}=this.place(b),value=this.load(address,i.width);this.update(b,after);this.set(a,name.startsWith('ldrs')?signed(value,i.width):value);break;
      }
      case 'str':case 'strb':case 'strh':{const {address,after}=this.place(b);this.store(address,i.width,R(a)&MASK[i.width]);this.update(b,after);break;}
      case 'ldp':{const {address,after}=this.place(c),step=BigInt(size),first=this.load(address,size),second=this.load(address+step&M64,size);this.update(c,after);this.set(a,first);this.set(b,second);break;}
      case 'stp':{const {address,after}=this.place(c);this.store(address,size,R(a));this.store(address+BigInt(size)&M64,size,R(b));this.update(c,after);break;}
      case 'svc':this.serve();break;
      case 'nop':break;
      case 'brk':throw new Fault('trap','brk ferma il programma: Linux invia al processo il segnale SIGTRAP. Senza un debugger il programma termina.');
      default:throw new Fault('illegal','Istruzione non disponibile nel simulatore: '+name+'.');
    }
  }
}
