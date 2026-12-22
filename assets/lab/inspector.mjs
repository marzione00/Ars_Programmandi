// The panel beside the output: the variables of Python, or the registers, the stack and the data of the
// simulated processor.
import {el,button} from './dom.mjs';
import {REGISTER_NAMES} from './x86/isa.mjs';
import {DATA} from './x86/assembler.mjs';
import {STACK_TOP} from './x86/machine.mjs';

export function showVariables(host,rows){
  if(!rows?.length){host.replaceChildren(el('p',{class:'empty'},'Dopo l’esecuzione qui compaiono le variabili del programma con il loro valore.'));return;}
  host.replaceChildren(el('table',{class:'data'},el('thead',{},el('tr',{},...['Nome','Tipo','Elementi','Valore'].map(title=>el('th',{scope:'col'},title)))),
    el('tbody',{},...rows.map(([name,type,size,value])=>el('tr',{},el('th',{scope:'row'},name),el('td',{},type),el('td',{},size),el('td',{class:'value'},value))))));
}

const hex=(value,digits=16)=>value.toString(16).padStart(digits,'0');
const FLAGS=[['zf','ZF','zero'],['sf','SF','segno'],['cf','CF','riporto'],['of','OF','traboccamento'],['pf','PF','parità']];
// The instruction without its comment; a semicolon between quotes is a character.
const bare=source=>/^(?:[^;#'"]|'[^']*'|"[^"]*")*/.exec(source)[0].trim()||source;
const printable=byte=>byte>=32&&byte<127?String.fromCharCode(byte):'·';

export class MachineView{
  constructor(host,describe){this.host=host;this.describe=describe;this.base='dec';this.machine=null;}
  show(machine){
    this.machine=machine;
    if(!machine){this.host.replaceChildren(el('p',{class:'empty'},'Premi Passo per eseguire un’istruzione alla volta e vedere qui registri, flag, stack e dati.'));return;}
    const last=machine.last,old=last?.regs,touched=new Set(last?REGISTER_NAMES.filter((name,i)=>old[i]!==machine.regs[i]):[]);
    this.host.replaceChildren(
      el('div',{class:'machine-bar'},el('span',{},'Istruzioni eseguite: '+machine.steps.toLocaleString('it-IT')),button(this.base==='dec'?'Mostra in esadecimale':'Mostra in decimale',()=>{this.base=this.base==='dec'?'hex':'dec';this.show(this.machine);this.host.querySelector('button')?.focus();})),
      this.explain(machine,last,touched),this.registers(machine,touched),this.flags(machine,last),this.stack(machine,last),this.data(machine,last));
  }
  number(value){return this.base==='dec'?BigInt.asIntN(64,value).toString():'0x'+value.toString(16);}
  explain(machine,last,touched){
    const next=machine.status==='pronto'||machine.status==='ingresso'?machine.instruction:null;
    const changes=last?[...touched].map(name=>`${name}: ${this.number(last.regs[REGISTER_NAMES.indexOf(name)])} → ${this.number(machine.regs[REGISTER_NAMES.indexOf(name)])}`):[];
    return el('div',{class:'step-text','aria-live':'polite'},
      last&&el('p',{},el('strong',{},'Eseguita: '),el('code',{},bare(last.instruction.source)),' ',this.describe(last.instruction.name)),
      last&&el('p',{class:'changes'},changes.length?changes.join(' · '):last.writes?.length?'È cambiata la memoria.':'Nessun registro è cambiato.'),
      next&&el('p',{},el('strong',{},'Prossima: '),`riga ${next.line}, `,el('code',{},bare(next.source))),
      machine.status==='finito'&&el('p',{},el('strong',{},'Programma terminato'),` con codice ${machine.exitCode}.`));
  }
  registers(machine,touched){
    return el('table',{class:'data registers'},el('caption',{},'Registri'),el('tbody',{},...REGISTER_NAMES.map((name,i)=>el('tr',{class:touched.has(name)?'touched':''},el('th',{scope:'row'},name),el('td',{class:'value'},this.base==='dec'?BigInt.asIntN(64,machine.regs[i]).toString():hex(machine.regs[i])),touched.has(name)?el('td',{class:'sr-only'},'cambiato'):null))));
  }
  flags(machine,last){
    return el('ul',{class:'flags','aria-label':'Flag'},...FLAGS.map(([key,name,meaning])=>el('li',{class:(machine[key]?'on ':'')+(last&&last.flags[key]!==machine[key]?'touched':'')},el('strong',{},name),` ${machine[key]?1:0} `,el('small',{},meaning))));
  }
  stack(machine,last){
    const top=machine.regs[4],rows=[];
    for(let i=-1n;i<8n;i++){
      const address=top+i*8n;
      if(address>=STACK_TOP||address<STACK_TOP-(1n<<20n))continue;
      let value;try{value=machine.load(address,8);}catch{continue;}
      rows.push(el('tr',{class:i<0n?'past':''},el('th',{scope:'row'},hex(address,12)),el('td',{class:'value'},this.base==='dec'?BigInt.asIntN(64,value).toString():hex(value)),el('td',{},i===0n?'← rsp':address===machine.regs[5]?'← rbp':'')));
    }
    return el('table',{class:'data'},el('caption',{},'Stack, dalla cima'),el('tbody',{},...(rows.length?rows:[el('tr',{},el('td',{},'rsp non indica un punto dello stack.'))])));
  }
  data(machine){
    const size=machine.program.data.length,labels=[...machine.program.symbols].filter(([,at])=>at>=DATA&&at<DATA+BigInt(size)).sort((a,b)=>a[1]<b[1]?-1:1);
    if(!size)return el('span',{});
    const starts=labels.length?labels:[['dati',DATA]];
    return el('table',{class:'data memory'},el('caption',{},'Dati in memoria'),el('tbody',{},...starts.slice(0,40).map(([name,at],i)=>{
      const from=Number(at-DATA),last=i+1<starts.length?Number(starts[i+1][1]-DATA):size,cell=machine.program.cells.get(from)??1,end=Math.min(last,from+(cell>1?32*cell:64)),bytes=[...machine.data.subarray(from,Math.max(end,from+1))];
      // Values are shown with the size they were declared with: db, dw, dd or dq.
      const read={2:'getInt16',4:'getInt32',8:'getBigInt64'}[cell];
      const words=read&&bytes.length>=cell?Array.from({length:Math.floor(bytes.length/cell)},(_,k)=>BigInt(machine.dataView[read](from+cell*k,true))).map(v=>this.base==='dec'?v.toString():'0x'+BigInt.asUintN(8*cell,v).toString(16)).join(', '):'';
      const rest=last-Math.max(end,from+1);
      return el('tr',{},el('th',{scope:'row'},name,el('small',{},' '+hex(at,6))),el('td',{class:'value'},...(cell===1?[bytes.map(b=>b.toString(16).padStart(2,'0')).join(' '),el('br'),el('small',{},bytes.map(printable).join(''))]:[words]),rest>0?el('small',{},` … altri ${rest} byte`):null));
    })));
  }
}
