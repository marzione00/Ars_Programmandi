// The values of a simulated processor as a reader finds them: an address with the name of the place where it
// points, any other number in decimal. Every text about the processor writes them in this way.
import {DATA} from './text.mjs';
import {STACK_TOP,EXIT} from './computer.mjs';

const STACK_LOW=STACK_TOP-(1n<<20n);
export const hex=value=>'0x'+BigInt.asUintN(64,value).toString(16);
export const list=items=>items.length<2?items.join(''):items.slice(0,-1).join(', ')+' e '+items.at(-1);
export const bytesText=n=>n===1?'un byte':n+' byte';
// The last digits are enough to tell apart two addresses of the stack.
export const brief=value=>'…'+BigInt.asUintN(64,value).toString(16).slice(-4);

// Where an address points: the part of the memory and the closest label of the program.
export function place(program,address){
  if(address===EXIT)return {area:'istruzioni',name:'fine del programma'};
  if(address>=STACK_LOW&&address<STACK_TOP)return {area:'stack',name:'stack'};
  // One position beyond the last value is where a pointer stops at the end of a loop.
  if(address>=DATA&&address<=DATA+BigInt(program.data.length)){
    let name='',at=-1n;
    for(const [label,where] of program.symbols)if(where>=DATA&&where<=address&&where>at){name=label.replace(/^.+(?=\.)/,'');at=where;}
    return {area:'dati',name:at<0n?'dati':at===address?name:`${name} + ${address-at}`};
  }
  const instruction=program.at.get(address);
  if(instruction){
    const label=[...program.symbols].find(([,where])=>where===address)?.[0].replace(/^.+(?=\.)/,''),{line}=instruction;
    return {area:'istruzioni',name:label?`${label}, riga ${line}`:`riga ${line}`};
  }
  // The constants that the assembler of ARM keeps after the instructions.
  if(program.pool?.length&&address>=program.poolAt&&address<program.poolAt+BigInt(program.pool.length))return {area:'istruzioni',name:'costanti dopo le istruzioni'};
  return null;
}
// A number for a reader: an address in hexadecimal, anything else in decimal with its sign.
export function short(program,value,size=8){
  if(size===8&&place(program,value))return hex(value);
  const number=BigInt.asIntN(size*8,value);
  return number>-(10n**12n)&&number<10n**12n?number.toString().replace('-','−'):hex(value);
}
export function long(program,value,size=8){
  const where=size===8?place(program,value):null;
  return where?`${hex(value)} (${where.name})`:short(program,value,size);
}
