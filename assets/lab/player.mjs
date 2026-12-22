// The part shared by the panels that show an execution: the bar of the time, the speed, the phases with
// their text, and the scenes that follow one another. Each panel adds its own drawing and its own words.
import {el,button} from './dom.mjs';
import {colour} from './draw.mjs';
import {Road} from './lens/road.mjs';

// Milliseconds for each scene of a step, or for a whole step. reading: longer texts stay longer.
const SPEEDS=[['lenta','Lenta, per leggere',1500,true],['media','Media',1300],['veloce','Veloce',480],['istruzioni','Un’istruzione alla volta',420],['rapida','Rapida',60]];
const still=matchMedia('(prefers-reduced-motion:reduce)');

export class Player{
  #playing=null;
  // unit: how a step is called. phases: their names, in order. empty: what to say before an execution. lens:
  // what else can be watched, beside the drawing. preface: what happens before the first step.
  constructor(host,{unit,phases,empty,seek,drawing,lens,preface}){
    this.host=host;this.names=phases;this.scenes=[];this.speed='media';this.lens=lens;this.preface=preface;this.road=new Road(lens.language);
    this.count=el('span',{class:'count'});
    this.time=el('input',{type:'range',min:0,max:0,value:0,step:1,class:'time','aria-label':unit+(unit==='Istruzione'?' mostrata':' mostrato'),oninput:()=>{this.hurry();seek(Number(this.time.value));}});
    this.pace=el('select',{'aria-label':'Velocità del rallentatore',onchange:()=>{this.speed=this.pace.value;this.hurry();}},...SPEEDS.map(([id,name])=>el('option',{value:id,selected:id===this.speed},name)));
    this.code=el('p',{class:'step-code'});this.phases=el('div',{class:'phases',role:'group','aria-label':'Fasi dell’istruzione'});this.words=el('p',{class:'step-words'});this.next=el('p',{class:'step-next'});
    this.text=el('div',{class:'step-text','aria-live':'polite'},el('div',{class:'step-head'},this.code,this.phases),this.words,this.next);
    this.stage=el('div',{class:'machine-scene'});this.tables=el('div');
    this.empty=el('div',{class:'empty'},...empty);
    this.body=el('div',{class:'player',hidden:true},el('div',{class:'machine-bar'},el('label',{class:'timeline'},this.count,this.time),el('label',{},'Velocità ',this.pace)),this.text,this.road.node,lens.bar,el('div',{class:'sight-frame'},el('div',{class:'sight'},lens.body,this.stage)),this.tables);
    host.replaceChildren(this.empty,this.body);
    this.unit=unit;this.drawing=drawing(this.stage);
  }
  // first and last: the steps that can be shown.
  clock(now,first,last){
    const number=value=>value.toLocaleString('it-IT');
    this.time.min=first;this.time.max=last;this.time.value=now;this.time.disabled=first===last;
    this.count.textContent=`${this.unit} ${number(now)}`+(last>now?` di ${number(last)}`:'');
    this.time.setAttribute('aria-valuetext',this.count.textContent);
  }
  heading(source,line){this.code.replaceChildren(...(source?[el('code',{},source),el('span',{},' '+line)]:[]));}
  say(text,failed=false){this.words.className='step-words'+(failed?' failed-text':'');this.words.textContent=text;}
  // The phases, each with its colour. Those that this step does not need stay in their place.
  chips(index){
    const items=[],failed=this.scenes.some(({phase})=>phase==='Errore'),place=phase=>this.names.includes(phase)?this.names.indexOf(phase):this.names.findIndex(name=>colour(name)===colour(phase));let next=0;
    const skip=to=>{for(;next<to;next++)if(!failed&&!this.scenes.some(({phase})=>place(phase)===next))items.push(el('span',{class:'phase unused '+colour(this.names[next])},this.names[next],el('span',{class:'sr-only'},', non usata')));};
    this.scenes.forEach(({phase},k)=>{
      skip(place(phase));
      items.push(button(phase,()=>{this.hurry();this.play(k,k+1);},{class:`phase ${colour(phase)}${index<0||k<index?' over':''}`,'aria-pressed':String(k===index)}));
    });
    if(this.scenes.length)skip(this.names.length);
    this.phases.replaceChildren(...items);
    this.text.className='step-text '+(this.scenes[index]?colour(this.scenes[index].phase):'');
  }
  // Plays the scenes of the last step, or one of them. Resolves at the end, or when hurry() cuts it.
  play(from=0,to=this.scenes.length,live=true){
    this.hurry();
    const {scenes}=this,[,,pace,reading]=SPEEDS.find(([id])=>id===this.speed),single=to-from===1&&scenes.length>1;
    this.text.setAttribute('aria-live',live?'polite':'off');
    if(!scenes.length)return Promise.resolve();
    if(!single&&(this.speed==='istruzioni'||this.speed==='rapida'))return this.#wait(pace);
    return new Promise(resolve=>{
      let index=from-1,start=0,length=0,frame=0;
      const enter=now=>{
        index++;start=now;length=(reading?Math.max(pace,scenes[index].text.length*42):pace)*(scenes[index].moves.length?1:.85);
        this.scene(index,still.matches);this.lens.scene(index);this.chips(index);this.say(scenes[index].text,scenes[index].phase==='Errore');this.next.hidden=true;
      };
      const end=rest=>{cancelAnimationFrame(frame);this.#playing=null;this.road.rest();this.lens.rest();if(rest){this.whole();this.lens.scene(-1);}resolve();};
      const tick=now=>{
        // The movement takes the first part of the scene; what remains is for reading.
        const time=(now-start)/Math.min(length,1500)/.8;this.drawing.pass(still.matches?1:Math.min(1,time));
        if(!single&&!still.matches){const whole=(index-from+Math.min(1,(now-start)/length))/(to-from);this.road.pass(whole);this.lens.pass(whole);}
        if(now-start>=length){if(index+1>=to){end(!single);return;}enter(now);}
        frame=requestAnimationFrame(tick);
      };
      this.title();
      this.#playing=end;enter(performance.now());frame=requestAnimationFrame(tick);
    });
  }
  // What comes before the first step: a compiler that translates the whole text, or an interpreter that opens
  // the script. Resolves at the end, or when hurry() cuts it.
  open(){
    this.hurry();
    const [,,pace,reading]=SPEEDS.find(([id])=>id===this.speed);
    if(still.matches||pace<450)return Promise.resolve();
    return new Promise(resolve=>{
      const length=reading?this.preface.length*42:pace*2.6,start=performance.now();let frame=0;
      const end=()=>{cancelAnimationFrame(frame);this.#playing=null;this.road.rest();this.lens.rest();this.whole();resolve();};
      const tick=now=>{const time=(now-start)/length;const part=Math.max(0,Math.min(1,time));this.road.pass(part,true);this.lens.pass(part,true);if(time>=1.2){end();return;}frame=requestAnimationFrame(tick);};
      this.say(this.preface);this.next.hidden=true;this.#playing=end;frame=requestAnimationFrame(tick);
    });
  }
  #wait(time){return new Promise(resolve=>{const timer=setTimeout(()=>{this.#playing=null;resolve();},time);this.#playing=()=>{clearTimeout(timer);this.#playing=null;resolve();};});}
  hurry(){this.#playing?.(true);}
}
