// The commands that move along the recording of a script of R. The script has already run: here nothing is
// executed, and going back is always possible.
import {$} from '../dom.mjs';
import {ScriptRecording,VOICE} from './r.mjs';
import {TraceView} from './view.mjs';

// R code that records a script, from the same release as the page.
export async function recorder(){
  const answer=await fetch(new URL('../engines/observe.R',import.meta.url));
  if(!answer.ok)throw Error('Il file che segue lo script non è disponibile. Controlla la rete e riprova.');
  return answer.text();
}

export class Replay{
  #turn=0;
  // moved(line): the line that runs next, or 0 when there is none.
  constructor(moved){
    this.moved=moved;this.recording=null;this.steps=0;this.playing=false;
    this.view=new TraceView($('trace-view'),{voice:VOICE,seek:n=>{this.pause();this.#at(n);},title:()=>''});
    $('trace-play').onclick=()=>this.playing?this.pause():this.play();
    $('trace-step').onclick=()=>{this.pause();if(this.steps<this.recording.last){this.#at(this.steps+1);this.view.play();}};
    $('trace-back').onclick=()=>{this.pause();this.#at(this.steps-1);};
    $('trace-first').onclick=()=>{this.pause();this.#at(0);};
    $('trace-last').onclick=()=>{this.pause();this.#at(this.recording.last);};
    this.#buttons();
  }
  load(data,source){this.pause();this.recording=new ScriptRecording(data,source);this.#at(0);}
  clear(){this.pause();this.recording=null;this.steps=0;this.view.show(null);this.moved(0);this.#buttons();}
  #at(n){
    const {recording}=this;if(!recording)return;
    this.steps=Math.max(0,Math.min(n,recording.last));
    const end=this.steps===recording.last,failed=recording.step(recording.last)?.error;
    this.view.show({steps:this.steps,recording,status:!end?'pronto':failed?'errore':'finito',note:end&&recording.more?`La registrazione si ferma dopo ${recording.last.toLocaleString('it-IT')} passaggi. Lo script è andato avanti fino alla fine: i risultati sono nella console.`:''},recording.last);
    this.moved(end?0:recording.following(this.steps)?.line??0);this.#buttons();
  }
  async play(){
    if(!this.recording)return;
    const turn=++this.#turn;this.playing=true;if(this.steps===this.recording.last)this.#at(0);this.#buttons();
    while(turn===this.#turn&&this.steps<this.recording.last){this.#at(this.steps+1);await this.view.play(0,undefined,false);}
    if(turn===this.#turn){this.playing=false;this.#buttons();}
  }
  pause(){this.#turn++;this.playing=false;this.view.hurry();this.#buttons();}
  #buttons(){
    const {recording,steps,playing}=this,none=!recording;
    $('trace-play').textContent=playing?'❚❚ Pausa':'▶ Riproduci';$('trace-play').disabled=none||!recording.last;
    for(const [id,off] of [['trace-step',steps===recording?.last],['trace-last',steps===recording?.last],['trace-back',!steps],['trace-first',!steps]])$(id).disabled=none||off;
  }
}
