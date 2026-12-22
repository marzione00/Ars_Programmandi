// The panel beside the output: the variables of Python, or the simulated processor with its memory.
import {el,button} from './dom.mjs';
import {REGISTER_NAMES} from './x86/isa.mjs';
import {DATA} from './x86/assembler.mjs';
import {STACK_TOP} from './x86/machine.mjs';
import {story,place,short} from './x86/story.mjs';
import {Scene,PHASES,bare,colour} from './scene.mjs';

export function showVariables(host,rows){
  if(!rows?.length){host.replaceChildren(el('p',{class:'empty'},'Dopo l’esecuzione qui compaiono le variabili del programma con il loro valore.'));return;}
  host.replaceChildren(el('table',{class:'data'},el('thead',{},el('tr',{},...['Nome','Tipo','Elementi','Valore'].map(title=>el('th',{scope:'col'},title)))),
    el('tbody',{},...rows.map(([name,type,size,value])=>el('tr',{},el('th',{scope:'row'},name),el('td',{},type),el('td',{},size),el('td',{class:'value'},value))))));
}

const hex=(value,digits=16)=>value.toString(16).padStart(digits,'0');
const FLAGS=[['zf','ZF','zero'],['sf','SF','segno'],['cf','CF','riporto'],['of','OF','traboccamento'],['pf','PF','parità']];
const printable=byte=>byte>=32&&byte<127?String.fromCharCode(byte):'·';

// Milliseconds for each scene of an instruction, or for a whole instruction. reading: longer texts stay longer.
const SPEEDS=[['lenta','Lenta, per leggere',1500,true],['media','Media',1300],['veloce','Veloce',480],['istruzioni','Un’istruzione alla volta',420],['rapida','Rapida',60]];
const still=matchMedia('(prefers-reduced-motion:reduce)');

// The processor: the drawing of what the last instruction did, its phases in words, and below registers,
// flags, stack and data in full. seek(n) brings the program to its instruction number n.
export class MachineView{
  #playing=null;#index=0;
  constructor(host,{describe,seek}){
    this.host=host;this.describe=describe;this.base='dec';this.machine=null;this.scenes=[];this.speed='media';
    this.count=el('span',{class:'count'});
    this.time=el('input',{type:'range',min:0,max:0,value:0,step:1,class:'time','aria-label':'Istruzione mostrata',oninput:()=>{this.hurry();seek(Number(this.time.value));}});
    this.pace=el('select',{'aria-label':'Velocità del rallentatore',onchange:()=>{this.speed=this.pace.value;this.hurry();}},...SPEEDS.map(([id,name])=>el('option',{value:id,selected:id===this.speed},name)));
    this.code=el('p',{class:'step-code'});this.phases=el('div',{class:'phases',role:'group','aria-label':'Fasi dell’istruzione'});this.words=el('p',{class:'step-words'});this.next=el('p',{class:'step-next'});
    this.text=el('div',{class:'step-text','aria-live':'polite'},el('div',{class:'step-head'},this.code,this.phases),this.words,this.next);
    this.stage=el('div',{class:'machine-scene'});this.scene=new Scene(this.stage);this.tables=el('div');
    this.empty=el('div',{class:'empty'},el('p',{},'Il disegno mostra che cosa succede nella RAM, nella CPU e sullo schermo mentre il tuo programma viene eseguito.'),
      el('p',{},el('strong',{},'Al rallentatore'),' percorre il programma una fase alla volta. ',el('strong',{},'Passo'),' esegue un’istruzione e si ferma. Dopo ',el('strong',{},'Esegui'),' la barra del tempo riporta a qualunque istruzione.'));
    this.body=el('div',{hidden:true},el('div',{class:'machine-bar'},el('label',{class:'timeline'},this.count,this.time),el('label',{},'Velocità ',this.pace)),this.text,this.stage,this.tables);
    host.replaceChildren(this.empty,this.body);
  }
  // The state after the last instruction, without movement. reached: how far the program has already gone.
  show(machine,reached=machine?.steps??0){
    this.hurry();this.machine=machine;this.empty.hidden=Boolean(machine);this.body.hidden=!machine;
    if(!machine)return;
    this.scenes=story(machine,this.describe);this.#index=this.scenes.length;
    this.time.min=machine.steps-machine.history.length;this.time.max=Math.max(reached,machine.steps);this.time.value=machine.steps;this.time.disabled=this.time.min===this.time.max;
    this.count.textContent=`Istruzione ${machine.steps.toLocaleString('it-IT')}`+(Number(this.time.max)>machine.steps?` di ${Number(this.time.max).toLocaleString('it-IT')}`:'');
    this.time.setAttribute('aria-valuetext',this.count.textContent);
    this.whole();this.fill();
  }
  whole(){
    const {machine}=this,{last}=machine,failed=machine.status==='errore',done=failed?machine.instruction:last?.instruction,next=machine.status==='pronto'||machine.status==='ingresso'?machine.instruction:null;
    this.scene.show({machine,scenes:this.scenes,index:this.scenes.length,whole:true});this.heading(done);this.chips(-1);
    this.words.className='step-words'+(failed?' failed-text':'');
    this.words.textContent=failed?machine.fault.message:!last?'Il programma è nella RAM e la prima istruzione è indicata da rip.':this.changes(machine,last);
    this.next.hidden=false;this.next.replaceChildren(...(next?[el('strong',{},'Prossima: '),`riga ${next.line}, `,el('code',{},bare(next.source))]:machine.status==='finito'?[el('strong',{},'Programma terminato'),` con codice ${machine.exitCode}.`]:[]));
  }
  heading(instruction){this.code.replaceChildren(...(instruction?[el('code',{},bare(instruction.source)),el('span',{},` riga ${instruction.line}`)]:[]));}
  changes(machine,last){
    const {service}=last,registers=REGISTER_NAMES.flatMap((name,r)=>last.regs[r]===machine.regs[r]||service&&r!==0?[]:[`${name}: ${this.number(last.regs[r])} → ${this.number(machine.regs[r])}`]);
    if(service?.bytes&&service.number===1)registers.unshift(`Scritti ${service.bytes.length} byte sullo schermo`);
    if(service?.bytes&&service.number===0)registers.unshift(`Letti ${service.bytes.length} byte dalla tastiera`);
    if(!service&&last.writes.length)registers.push(...last.writes.slice(0,2).map(([,,old,address,value])=>`${place(machine.program,address)?.name??hex(address,12)}: ${short(machine.program,value,old.length)}`));
    const flags=FLAGS.filter(([key])=>last.flags[key]!==machine[key]).map(([key,name])=>`${name} = ${machine[key]?1:0}`);
    return [...registers,...flags].join(' · ')||(machine.status==='finito'?'Il sistema operativo chiude il programma.':'Registri, flag e memoria restano come prima.');
  }
  // The phases of the cycle, each with its colour. Those that this instruction does not need stay in their place.
  chips(index){
    const items=[],failed=this.scenes.some(({phase})=>phase==='Errore');let next=0;
    const skip=to=>{for(;next<to;next++)if(!failed&&!this.scenes.some(({phase})=>phase===PHASES[next]))items.push(el('span',{class:'phase unused '+colour(PHASES[next])},PHASES[next],el('span',{class:'sr-only'},', non usata')));};
    this.scenes.forEach(({phase},k)=>{
      skip(PHASES.indexOf(phase));
      items.push(button(phase,()=>{this.hurry();this.play(k,k+1);},{class:`phase ${colour(phase)}${index<0||k<index?' over':''}`,'aria-pressed':String(k===index)}));
    });
    if(this.scenes.length)skip(PHASES.length);
    this.phases.replaceChildren(...items);
    this.text.className='step-text '+(this.scenes[index]?colour(this.scenes[index].phase):'');
  }
  // Plays the scenes of the last instruction, or one of them. Resolves at the end, or when hurry() cuts it.
  play(from=0,to=this.scenes.length,live=true){
    this.hurry();
    const {scenes,machine}=this,[,,pace,reading]=SPEEDS.find(([id])=>id===this.speed),single=to-from===1&&scenes.length>1;
    this.text.setAttribute('aria-live',live?'polite':'off');
    if(!scenes.length)return Promise.resolve();
    if(!single&&(this.speed==='istruzioni'||this.speed==='rapida'))return this.#wait(pace);
    return new Promise(resolve=>{
      let index=from-1,start=0,length=0,frame=0;
      const enter=now=>{
        index++;start=now;this.#index=index;length=(reading?Math.max(pace,scenes[index].text.length*42):pace)*(scenes[index].moves.length?1:.85);
        this.scene.show({machine,scenes,index,still:still.matches});this.chips(index);this.words.className='step-words'+(scenes[index].phase==='Errore'?' failed-text':'');this.words.textContent=scenes[index].text;this.next.hidden=true;
      };
      const end=rest=>{cancelAnimationFrame(frame);this.#playing=null;if(rest)this.whole();resolve();};
      const tick=now=>{
        // The movement takes the first part of the scene; what remains is for reading.
        const time=(now-start)/Math.min(length,1500)/.8;this.scene.pass(still.matches?1:Math.min(1,time));
        if(now-start>=length){if(index+1>=to){end(!single);return;}enter(now);}
        frame=requestAnimationFrame(tick);
      };
      this.heading(machine.status==='errore'?machine.instruction:machine.last.instruction);
      this.#playing=end;enter(performance.now());frame=requestAnimationFrame(tick);
    });
  }
  #wait(time){return new Promise(resolve=>{const timer=setTimeout(()=>{this.#playing=null;resolve();},time);this.#playing=()=>{clearTimeout(timer);this.#playing=null;resolve();};});}
  hurry(){this.#playing?.(true);}
  fill(){
    const {machine}=this,last=machine.last,touched=new Set(last?REGISTER_NAMES.filter((name,i)=>last.regs[i]!==machine.regs[i]):[]);
    this.tables.replaceChildren(this.registers(machine,touched),
      button(this.base==='dec'?'Mostra in esadecimale':'Mostra in decimale',()=>{this.base=this.base==='dec'?'hex':'dec';this.fill();this.tables.querySelector('.base').focus();},{class:'base'}),
      this.flags(machine,last),this.stack(machine,last),this.data(machine,last));
  }
  number(value){return this.base==='dec'?short(this.machine.program,value):'0x'+value.toString(16);}
  registers(machine,touched){
    return el('table',{class:'data registers'},el('caption',{},'Registri'),el('tbody',{},...REGISTER_NAMES.map((name,i)=>{
      const target=place(machine.program,machine.regs[i]);
      return el('tr',{class:touched.has(name)?'touched':''},el('th',{scope:'row'},name),el('td',{class:'value'},this.base==='dec'?BigInt.asIntN(64,machine.regs[i]).toString():hex(machine.regs[i])),target?el('td',{class:'target'},'→ '+(target.area==='stack'?'stack':target.name)):null,touched.has(name)?el('td',{class:'sr-only'},'cambiato'):null);
    })));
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
