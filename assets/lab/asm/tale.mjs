// What happens inside the computer during one instruction, told in the phases of the course on computer
// architecture: fetch, decode, execute, memory, write back, PC. Everything comes from what the simulator
// recorded for that instruction: nothing is invented for the drawing. A real processor overlaps many
// instructions and keeps copies of the memory in its caches; here they follow one another.
//
// This module holds what is the same for every processor; the story of each one says what its instructions do.
import {EXIT} from './computer.mjs';
import {place,short,long,hex,list,bytesText} from './values.mjs';

// words: {names: the registers, flags: {key: name}, pc: how the processor calls the address of the next
// instruction}. Returns null when nothing has happened yet.
export function begin(machine,{names,flags:FLAGS,pc}){
  const failed=machine.status==='errore',before=failed?null:machine.last,i=failed?machine.instruction:before?.instruction,scenes=[];
  if(!i)return null;
  const {program}=machine,regs=before?.regs??machine.regs,after=machine.regs,flags=before?.flags??machine.flags(),now=machine.flags(),reads=before?.reads??[],writes=(before?.writes??[]).map(([,,old,address,value])=>({address,value,size:old.length,old}));
  const S=(value,n=8)=>short(program,value,n),L=(value,n=8)=>long(program,value,n),reg=r=>'reg:'+r,called=r=>names[r],areaOf=address=>place(program,address)?.area??'dati',spot=address=>areaOf(address)+':'+address;
  const changed=Object.keys(FLAGS).filter(key=>now[key]!==flags[key]),lights=()=>changed.map(key=>'scritto:flag:'+key);
  const flagText=()=>' '+(changed.length?`Flag modificati: ${list(changed.map(key=>`${FLAGS[key]} = ${Number(now[key])}`))}.`:'I flag non cambiano.');
  const scene=(phase,text,{moves=[],lit=[],alu='',done=[],tags=[]}={})=>scenes.push({phase,text,moves,lit,alu,done,tags});
  return {
    failed,before,i,scenes,program,regs,after,flags,now,reads,writes,service:before?.service,S,L,reg,called,areaOf,changed,lights,flagText,scene,
    fetch(){
      scene('Fetch',`${pc} contiene ${hex(i.address)}, l’indirizzo della prossima istruzione. La CPU lo invia alla RAM e riceve l’istruzione della riga ${i.line}.`,
        {moves:[{from:'controllo',to:'istruzioni',tag:hex(i.address),kind:'address',at:[0,.45]},{from:'istruzioni',to:'controllo',tag:i.name,kind:'code',at:[.5,1]}],lit:['istruzioni','controllo']});
    },
    // Decode: the registers that will be read, with the value they hold now. reading: register → {shown, value, n}.
    decode(reading,text){
      const values=[...reading.values()].map(({shown,value,n})=>`${shown} = ${L(value,n)}`);
      scene('Decode',`${text||i.name}${values.length?` Legge ${list(values)}.`:''}`,{lit:['controllo',...[...reading.keys()].map(reg)],tags:[...reading].map(([r,{value,n}])=>({at:reg(r),text:S(value,n)}))});
    },
    // kind: where the instruction has failed.
    failure(where){scene('Errore',machine.fault.message,{lit:['errore:'+where]});return scenes;},
    // Memory, reading.
    fetchData({address,size:n,value},text=''){
      scene('Memory',text||`La RAM riceve l’indirizzo ${L(address)} e risponde con ${bytesText(n)}: ${L(value,n)}.`,
        {moves:[{from:'porta',to:spot(address),tag:hex(address),kind:'address',at:[0,.45]},{from:spot(address),to:'porta',tag:S(value,n),kind:'value',at:[.5,1]}],lit:[spot(address)]});
    },
    // Memory, writing.
    storeData({address,size:n,value},from='alu.r',text=''){
      scene('Memory',text||`Scrive ${L(value,n)} nella RAM all’indirizzo ${L(address)}, ${bytesText(n)}.`,
        {moves:[{from,to:spot(address),tag:S(value,n),kind:'value',at:[0,.9]}],lit:['scritto:'+spot(address)],done:['memory']});
    },
    // Write back: the registers that receive a value, even when it is the one they already had.
    writeBack(items){
      const changes=items.map(({r})=>regs[r]===after[r]?`${called(r)} resta ${L(after[r])}`:`${called(r)} passa da ${L(regs[r])} a ${L(after[r])}`);
      scene('Write back',changes.length>1?list(changes)+'.':`Il valore entra nel registro: ${changes[0]}.`,
        {moves:items.filter(({from})=>from).map(({r,from,tag})=>({from,to:reg(r),tag:tag??S(after[r]),kind:'value',at:[0,.85]})),lit:items.map(({r})=>'scritto:'+reg(r)),done:items.map(({r})=>reg(r)),tags:items.map(({r})=>({at:reg(r),text:S(after[r]),done:true}))});
    },
    // Execute, in the ALU.
    compute(formula,inputs,text,{withFlags=true}={}){
      scene('Execute',text+(withFlags?flagText():''),{moves:inputs.slice(0,2).map(({from,tag},k)=>({from,to:k?'alu.b':'alu.a',tag,kind:'value',at:[0,.6]})),lit:['alu',...(withFlags?lights():[])],alu:formula,done:withFlags?['flags']:[]});
    },
    // Execute, in the control unit: the flags that a condition reads, and its answer.
    condition(text,looked,holds,more=''){
      scene('Execute',`Il controllo legge ${looked.length>1?'i flag':'il flag'} ${list(looked.map(key=>`${FLAGS[key]} = ${Number(flags[key])}`))}. La condizione «${text}» ${holds?'è vera':'è falsa'}.${more}`,
        {moves:looked.map(key=>({from:'flag:'+key,to:'controllo',tag:`${FLAGS[key]} ${Number(flags[key])}`,kind:'value',at:[0,.7]})),lit:looked.map(key=>'flag:'+key)});
      return holds;
    },
    // Execute and Memory of a request to the operating system. number: the register that says which one; asked:
    // what it is; buffer: where the bytes are; code: the register of the exit code.
    system({number,asked,reading,buffer,code}){
      const {service}=before,area=regs[buffer]&&spot(regs[buffer]),text=service.bytes&&JSON.stringify(new TextDecoder().decode(service.bytes)).slice(1,-1),tag=text&&text.length>12?text.slice(0,11)+'…':text;
      scene('Execute',`La CPU sospende il programma e passa il controllo al sistema operativo. In ${number} c’è ${service.number}: ${asked}.`,{moves:[...reading].slice(0,2).map(([r,{value}])=>({from:reg(r),to:'controllo',tag:S(value),kind:'value',at:[0,.7]})),lit:['controllo']});
      if(service.kind==='write'&&service.bytes)scene('Memory',`Il sistema operativo legge dalla RAM ${service.bytes.length} byte a partire da ${L(regs[buffer])} e li scrive sullo schermo: «${text.slice(0,60)}${text.length>60?'…':''}».`,{moves:[{from:area,to:'schermo',tag:tag||'0 byte',kind:'value',at:[0,.9]}],lit:[area,'schermo'],done:['screen']});
      else if(service.kind==='read'&&service.bytes)scene('Memory',service.bytes.length?`Il sistema operativo copia nella RAM, a partire da ${L(regs[buffer])}, i ${service.bytes.length} byte arrivati dalla tastiera: «${text.slice(0,60)}».`:'L’ingresso è finito: non arriva alcun byte.',{moves:service.bytes.length?[{from:'schermo',to:area,tag,kind:'value',at:[0,.9]}]:[],lit:['schermo',...(service.bytes.length?['scritto:'+area]:[])],done:['memory']});
      if(machine.status!=='finito')return true;
      scene('Memory',`Il sistema operativo chiude il programma e ne libera la memoria. Il codice di uscita è ${machine.exitCode}, preso da ${called(code)}.`,{moves:[{from:reg(code),to:'schermo',tag:'codice '+machine.exitCode,kind:'value',at:[0,.8]}],lit:['schermo']});
      return false;
    },
    // The next instruction. may: the instruction jumps only in some cases; jumps: it can jump.
    end({may,jumps}){
      if(machine.status!=='finito'||before.next===EXIT){
        const next=before.next,to=place(program,next),straight=next===i.next,back=!straight&&next<i.address;
        scene('PC',next===EXIT?'L’indirizzo di ritorno conduce alla fine del programma.'
          :straight?`${may?'Il salto non avviene: ':''}${pc} avanza a ${hex(next)}, l’istruzione che segue${to?`, ${to.name.replace(/^.*, /,'')}`:''}.`
          :`${jumps?'Il salto avviene: ':''}${pc} prende l’indirizzo ${hex(next)}${to?` e l’esecuzione ${back?'torna':'passa'} a ${to.name}`:''}.`,{lit:['controllo'],done:['pc'],tags:[{at:'controllo',text:pc+' '+hex(next),done:true}]});
      }
      // What is still to be shown at the end belongs to the last scene, so that nothing remains behind.
      const last=scenes.at(-1),shown=new Set(scenes.flatMap(item=>item.done));
      for(const item of ['flags','memory','screen','pc',...names.map((_,r)=>reg(r))])if(!shown.has(item))last.done.push(item);
      return scenes;
    },
  };
}
