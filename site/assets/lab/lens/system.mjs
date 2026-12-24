// The drawing of the operating system: above the border the program and its library, in user mode; below the
// kernel, the only one that reaches the devices. An exception of the language stays above and goes back along
// the calls; one of the processor crosses the border.
import {LOCALE,it} from '../../i18n.mjs';
import {s,colour,cut} from '../draw.mjs';
import {Sketch} from './sketch.mjs';
import {DEVICES} from './calls.mjs';

const PROGRAM=[6,20,182],BETWEEN=[208,20,186],ALONE=[6,20,388],KERNEL=[6,112,388],BORDER=90,ROOM=78;
// Under each device, in the order of DEVICES.
const NAMES=[it`schermo`,it`tastiera`,'file',it`memoria`,it`processi`];

export class SystemDrawing extends Sketch{
  constructor(){super('system');}
  get parts(){return this.view?.events.length??1;}
  // view: {events, waiting, host, source}: what calls.mjs says of the step, and the text of the line.
  show(view){this.set(view,view.events.map(({said})=>said).join(' '));}
  get event(){return this.view.events[this.index];}
  draw(){
    this.size(400,240);const {event}=this;
    if(event.type==='errore'){this.climb(event);return;}
    this.border(BORDER);
    const {view}=this,{host}=view,alone=!host.between,program=alone?ALONE:PROGRAM,call=event.type==='chiamata',down=300,up=150,device=DEVICES.indexOf(event.device),kill=event.over||event.type==='eccezione',calm=!call&&event.type!=='eccezione';
    // The program and who asks for it.
    const mine=this.sheet(program,it`Il tuo programma`);
    this.write(mine,program,event.start&&event.name==='execve'?[[0,''],[.86,it`pronto a partire`]]:kill?[[0,view.source],[.97,it`processo chiuso`]]:view.source||it`non ancora partito`);
    let library=null;
    if(!alone){
      const last=this.index===this.parts-1,text=event.buffer?'buffer: '+event.buffer:event.type==='attesa'||last&&view.waiting?`buffer: ${view.waiting.replace(/\n/g,'↵')}`:event.type==='memoria'?it`gestore della memoria`:'';
      library=this.sheet(BETWEEN,host.between);this.write(library,BETWEEN,text);
    }
    const kernel=this.sheet(KERNEL,'Kernel',call?event.name:event.type==='eccezione'?event.mark:'',calm?'over':''),centre=ROOM/2+device*ROOM+4;
    this.write(kernel,KERNEL,calm?it`non interviene`:event.type==='eccezione'?[[0,''],[.42,event.title+it`, segnale `+event.signal]]:[[0,''],[.42,event.asks??'']]);
    const cubes=DEVICES.map((name,k)=>{const x=ROOM/2+k*ROOM+4;this.lane([x,158],[x,184]);const cube=this.cube(x,188,20,'');const text=this.label(x,230,NAMES[k],{'text-anchor':'middle'});if(calm||k!==device){cube.classList.add('over');text.classList.add('over');}return cube;});
    const into=alone?null:this.lane([PROGRAM[0]+PROGRAM[2],43],[BETWEEN[0],43]),ask=this.lane([down,66],[down,112]),answer=this.lane([up,112],[up,66]),reach=[[centre,158],[centre,184]];
    const at=(from,node,phase)=>this.lights.push([from,node,'lit',colour(phase)]);
    if(event.type==='attesa'||event.type==='memoria'){at(.7,library.firstChild,event.type==='attesa'?'Stampa':'Crea');this.send(into,event.type==='attesa'?'Stampa':'Crea',[.1,.65]);return;}
    if(event.type==='eccezione'){
      at(0,mine.firstChild,'Errore');at(.4,kernel.firstChild,'Errore');this.send(ask,'Errore',[.1,.38],event.vector,'value',true);this.send(answer,'Errore',[.6,.94],event.signal,'address',true);return;
    }
    if(!call)return;
    if(event.start&&event.name==='execve'){
      // The program comes from the disk: the kernel puts it in memory.
      const disk=DEVICES.indexOf('file'),x=ROOM/2+disk*ROOM+4;cubes[disk].classList.remove('over');at(.02,cubes[disk],'Legge');at(.4,kernel.firstChild,'Chiama');at(.88,mine.firstChild,'Assegna');
      this.send([[x,184],[x,158]],'Legge',[.06,.36]);this.send(answer,'Assegna',[.5,.86],it`istruzioni`,'value',true);return;
    }
    if(library)at(.1,library.firstChild,'Legge');at(.4,kernel.firstChild,event.refused?'Errore':'Chiama');at(.62,cubes[device],event.refused?'Errore':'Stampa');
    if(into)this.send(into,'Legge',[.01,.12]);
    this.send(ask,'Legge',[.14,.38],cut(event.asks??'',16),'address',true);if(!event.refused)this.send(reach,'Chiama',[.44,.62]);
    if(!event.over){at(.95,mine.firstChild,event.refused?'Errore':'Assegna');this.send(answer,event.refused?'Errore':'Assegna',[.68,.94],cut(event.answers??'',16),'value',true);}
  }
  border(y){this.label(8,12,it`modalità utente`);this.svg.append(s('path',{class:'gate',d:`M4 ${y}H396`}));this.label(8,y+15,it`modalità kernel`);}
  // An exception of the language, from the function where it is born back to the one that takes it.
  climb({name,phase,frames,at,hidden}){
    // Of many calls: the first one, those around the exception, and how many are not shown.
    const open=frames.slice(0,at+1),away=open.length>3||hidden?hidden+Math.max(0,open.length-3):0,shown=[...open.slice(0,1),...(away?[{gap:away}]:[]),...(open.length>3?open.slice(-2):open.slice(1))].map(frame=>({...frame})),last=shown.length-1;
    shown.push(...frames.slice(at+1,at+1+Math.max(1,5-shown.length)).map(frame=>({...frame,gone:true})));
    this.label(8,12,it`modalità utente: funzioni in corso`);
    const x=250,row=k=>33+k*30,here=at<0?14:row(last),taken=phase==='raccolta'?'Assegna':'Errore',arrives=phase==='risale'?.8:0;
    shown.forEach((frame,k)=>{
      if(frame.gap){this.label(22,row(k)+4,frame.gap===1?it`un’altra chiamata`:it`altre ${frame.gap.toLocaleString(LOCALE)} chiamate`);return;}
      const mark=frame.gone?it`tolta`:k<last?it`in attesa`:{nasce:it`qui nasce`,risale:it`la riceve`,raccolta:it`la raccoglie`}[phase],group=this.sheet([6,row(k)-13,222,26],cut(frame.name,k===last?13:18),'',frame.gone?'over':'');
      group.append(s('text',{x:218,y:row(k)+4,'text-anchor':'end',class:'road-note'},mark));
      if(k===last)this.lights.push([arrives||.2,group.firstChild,'lit',colour(taken)]);
    });
    this.lane([x,20],[x,Math.max(row(shown.length-1)+11,46)]);this.label(x+20,here+4,cut(name,16),{class:'row-text'});
    if(phase==='risale')this.send([[x,here+30],[x,here]],'Errore',[.1,.8]);
    this.lights.push([arrives,this.cube(x,here-6,14),'lit',colour(taken)]);
    const y=Math.max(180,28+shown.length*30);this.svg.append(s('path',{class:'gate',d:`M4 ${y}H396`}));this.label(8,y+15,it`modalità kernel`);
    const kernel=this.sheet([140,y+8,254,26],'Kernel','','over');kernel.append(s('text',{x:384,y:y+25,'text-anchor':'end',class:'road-note'},it`non interviene`));
  }
}
