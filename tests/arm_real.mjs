// Random instructions of AArch64 in every form that the assembler accepts, each executed once by the
// simulator from a state that depends only on its number: `node tests/arm_real.mjs SEED HOW_MANY` writes them,
// one per line, for tests/arm_real.py, which compares them with a reference assembler and emulator.
import {assemble} from '../assets/lab/arm/assembler.mjs';
import {Machine} from '../assets/lab/arm/machine.mjs';
import {STACK_TOP} from '../assets/lab/asm/computer.mjs';

const CONDITIONS=['eq','ne','cs','cc','mi','pl','vs','vc','hi','ls','ge','lt','gt','le'];
export function* instructions(seed,many){
  const next=()=>seed=(Math.imul(seed,1103515245)+12345)>>>0,rnd=n=>Math.floor(next()/4294967296*n),pick=list=>list[rnd(list.length)];
  const X=()=>{const r=rnd(32);return r===31?'xzr':'x'+r;},W=()=>X().replace('x','w'),reg=s=>s===8?X():W(),real=s=>(s===8?'x':'w')+rnd(31),sp=s=>rnd(4)?real(s):s===8?'sp':'wsp';
  // A number that an instruction of the bits accepts: ones in a row, rotated and repeated.
  const mask=s=>{const wide=pick([2,4,8,16,32,...(s===8?[64]:[])]),ones=(1n<<BigInt(1+rnd(wide-1)))-1n,turn=BigInt(rnd(wide)),all=(1n<<BigInt(wide))-1n,part=(ones>>turn|ones<<BigInt(wide)-turn)&all;let value=0n;for(let k=0;k<s*8;k+=wide)value|=part<<BigInt(k);return '#0x'+value.toString(16);};
  const shift=(s,names)=>rnd(2)?'':`, ${pick(names)} #${rnd(s*8)}`,to=()=>'0x'+(0x401000+4*(rnd(4000)-2000)).toString(16);
  const place=size=>{const base=rnd(4)?real(8):'sp',log=Math.log2(size);return [()=>`[${base}]`,()=>`[${base}, #${rnd(256)*size}]`,()=>`[${base}, #${rnd(512)-256}]`,()=>`[${base}, #${rnd(512)-256}]!`,()=>`[${base}], #${rnd(512)-256}`,()=>`[${base}, ${X()}${rnd(2)?`, ${pick(['lsl','sxtx'])} #${pick([0,log])}`:''}]`,()=>`[${base}, ${W()}, ${pick(['uxtw','sxtw'])}${rnd(2)?` #${pick([0,log])}`:''}]`][rnd(7)]();};
  const FORMS=[
    s=>`${pick(['add','sub'])} ${sp(s)}, ${sp(s)}, #${rnd(4096)}${rnd(3)?'':', lsl #12'}`,s=>`${pick(['add','sub'])} ${sp(s)}, ${sp(s)}, #${pick([-1,1])*(1+rnd(4095))}`,s=>`${pick(['adds','subs'])} ${reg(s)}, ${sp(s)}, #${rnd(4096)}`,s=>`${pick(['cmp','cmn'])} ${sp(s)}, #${rnd(4096)}`,
    s=>`${pick(['add','sub','adds','subs'])} ${reg(s)}, ${reg(s)}, ${reg(s)}${shift(s,['lsl','lsr','asr'])}`,s=>`${pick(['cmp','cmn','neg','negs'])} ${reg(s)}, ${reg(s)}${shift(s,['lsl','lsr','asr'])}`,
    s=>`${pick(['add','sub'])} ${sp(s)}, ${sp(s)}, ${W()}, ${pick(['uxtb','uxth','sxtb','sxth','uxtw','sxtw'])} #${rnd(5)}`,()=>`${pick(['add','sub'])} ${sp(8)}, ${sp(8)}, ${X()}, ${pick(['uxtx','sxtx'])} #${rnd(5)}`,()=>`add sp, sp, ${X()}`,()=>`cmp sp, ${X()}`,
    s=>`${pick(['and','orr','eor'])} ${sp(s)}, ${reg(s)}, ${mask(s)}`,s=>`ands ${reg(s)}, ${reg(s)}, ${mask(s)}`,s=>`tst ${reg(s)}, ${mask(s)}`,
    s=>`${pick(['and','ands','orr','eor','bic','bics','orn','eon'])} ${reg(s)}, ${reg(s)}, ${reg(s)}${shift(s,['lsl','lsr','asr','ror'])}`,s=>`${pick(['tst','mvn'])} ${reg(s)}, ${reg(s)}${shift(s,['lsl','lsr','asr','ror'])}`,
    s=>`mov ${reg(s)}, ${reg(s)}`,()=>`mov ${real(8)}, sp`,s=>`mov ${reg(s)}, #${rnd(65536)}`,s=>`mov ${real(s)}, #-${1+rnd(65536)}`,s=>`mov ${real(s)}, #0x${(rnd(65535)+1).toString(16)}0000`,s=>`mov ${real(s)}, ${mask(s)}`,s=>`${pick(['movz','movn','movk'])} ${reg(s)}, #${rnd(65536)}${rnd(2)?'':`, lsl #${16*rnd(s/2)}`}`,
    s=>`${pick(['adc','adcs','sbc','sbcs','mul','mneg','sdiv','udiv','lsl','lsr','asr','ror'])} ${reg(s)}, ${reg(s)}, ${reg(s)}`,s=>`${pick(['madd','msub'])} ${reg(s)}, ${reg(s)}, ${reg(s)}, ${reg(s)}`,()=>`${pick(['smull','umull'])} ${X()}, ${W()}, ${W()}`,()=>`${pick(['smulh','umulh'])} ${X()}, ${X()}, ${X()}`,
    s=>`${pick(['lsl','lsr','asr','ror'])} ${reg(s)}, ${reg(s)}, #${rnd(s*8)}`,s=>`extr ${reg(s)}, ${reg(s)}, ${reg(s)}, #${rnd(s*8)}`,s=>{const at=rnd(s*8);return `${pick(['ubfx','sbfx','ubfiz','sbfiz','bfi','bfxil'])} ${reg(s)}, ${reg(s)}, #${at}, #${1+rnd(s*8-at)}`;},
    s=>`${pick(['sxtb','sxth'])} ${reg(s)}, ${W()}`,()=>`sxtw ${X()}, ${W()}`,()=>`${pick(['uxtb','uxth'])} ${W()}, ${W()}`,s=>`${pick(['clz','cls','rbit','rev','rev16'])} ${reg(s)}, ${reg(s)}`,()=>`rev32 ${X()}, ${X()}`,
    s=>`${pick(['csel','csinc','csinv','csneg'])} ${reg(s)}, ${reg(s)}, ${reg(s)}, ${pick(CONDITIONS)}`,s=>`${pick(['cset','csetm'])} ${reg(s)}, ${pick(CONDITIONS)}`,s=>`${pick(['cinc','cinv','cneg'])} ${reg(s)}, ${reg(s)}, ${pick(CONDITIONS)}`,s=>`${pick(['ccmp','ccmn'])} ${reg(s)}, ${rnd(2)?'#'+rnd(32):reg(s)}, #${rnd(16)}, ${pick(CONDITIONS)}`,
    ()=>`${pick(['b','bl',...CONDITIONS.map(name=>'b.'+name)])} ${to()}`,s=>`${pick(['cbz','cbnz'])} ${reg(s)}, ${to()}`,s=>`${pick(['tbz','tbnz'])} ${reg(s)}, #${rnd(s*8)}, ${to()}`,()=>`${pick(['br','blr','ret'])} ${X()}`,()=>pick(['ret','nop']),()=>`adr ${X()}, 0x${(0x401000+4*rnd(20000)).toString(16)}`,
    s=>`${pick(['ldr','str'])} ${reg(s)}, ${place(s)}`,()=>`${pick(['ldrb','strb'])} ${W()}, ${place(1)}`,()=>`${pick(['ldrh','strh'])} ${W()}, ${place(2)}`,s=>`ldrsb ${reg(s)}, ${place(1)}`,s=>`ldrsh ${reg(s)}, ${place(2)}`,()=>`ldrsw ${X()}, ${place(4)}`,s=>`${pick(['ldur','stur'])} ${reg(s)}, [${rnd(4)?real(8):'sp'}, #${rnd(512)-256}]`,
    s=>{const base=rnd(4)?real(8):'sp',n=(rnd(128)-64)*s;return `${pick(['ldp','stp'])} ${reg(s)}, ${reg(s)}, ${[`[${base}]`,`[${base}, #${n}]`,`[${base}, #${n}]!`,`[${base}], #${n}`][rnd(4)]}`;},
  ];
  for(let k=0;k<many;k++)yield FORMS[k%FORMS.length](rnd(2)?8:4);
}
// The state before instruction number k: registers with values of every kind, or addresses when it uses the
// memory, whose bytes follow a rule.
const SPECIAL=[0n,1n,2n,0x7fffffffn,0x80000000n,0xffffffffn,0x7fffffffffffffffn,1n<<63n,0xffffffffffffffffn,1n<<32n],mix=n=>{n=BigInt.asUintN(64,(n^n>>30n)*0xbf58476d1ce4e5b9n);n=BigInt.asUintN(64,(n^n>>27n)*0x94d049bb133111ebn);return n^n>>31n;};
export const MEMORY=8192,LOW=STACK_TOP-BigInt(MEMORY)*2n,byteAt=k=>(k*167+(k>>8)*31+11)&255;
export function before(text,k){
  const memory=/^(?:ld|st)/.test(text),index=/\[\w+, ([xw])(\d+)/.exec(text),regs=Array.from({length:31},(_,r)=>{const n=mix(BigInt(k*64+r+1));return memory?0x405000n+n%256n*16n:n%3n?mix(n):n%2n?SPECIAL[Number(n%10n)]:n%200n;});
  if(index&&memory)regs[Number(index[2])]=/sxt/.test(text)&&k%2?BigInt.asUintN(64,-BigInt(1+k%60)):BigInt(k%60);
  return {regs:[...regs,LOW+BigInt(MEMORY)],flags:mix(BigInt(k))&15n};
}
// What the instruction does: the registers that change, the flags and the next address, or the fault.
export function outcome(text,k){
  const program=assemble('.data\n.zero '+MEMORY+'\n.text\n_start:\n'+text);if(program.errors.length)return {error:program.errors[0].message};
  const machine=new Machine(program),{regs,flags}=before(text,k),start=machine.stack.length-2*MEMORY;
  regs.forEach((value,r)=>{machine.regs[r]=value;});[machine.n,machine.z,machine.c,machine.v]=[8n,4n,2n,1n].map(bit=>(flags&bit)!==0n);
  for(let b=0;b<MEMORY;b++)machine.data[b]=byteAt(b);for(let b=0;b<2*MEMORY;b++)machine.stack[start+b]=byteAt(b);
  machine.step(true);const changed={};machine.regs.forEach((value,r)=>{if(value!==regs[r])changed[r]=value.toString(16);});
  const written=(machine.last?.writes??[]).map(([,,old,address,value])=>[address.toString(16),value.toString(16),old.length]);
  return {code:Number(program.instructions[0].code).toString(16).padStart(8,'0'),changed,flags:machine.n*8+machine.z*4+machine.c*2+machine.v*1,pc:machine.fault?null:machine.pc.toString(16),written};
}
if(import.meta.url===`file://${process.argv[1]}`){let k=0;for(const text of instructions(Number(process.argv[2]??1),Number(process.argv[3]??5000))){const {regs,flags}=before(text,k),result=outcome(text,k);console.log(JSON.stringify([text,regs.map(value=>value.toString(16)),Number(flags),result]));k++;}}
