// The panel of a recorded program: the drawing with its commands, and below names and objects as text.
import {el} from '../dom.mjs';
import {Player} from '../player.mjs';
import {Board} from './board.mjs';
import {PHASES,Tale,cut} from './tale.mjs';

export class TraceView extends Player{
  // title(path): the name of another file of the program, to say where a line is.
  constructor(host,{voice,seek,title}){
    super(host,{unit:'Passaggio',phases:voice.phases??PHASES,seek,drawing:stage=>new Board(stage),empty:[
      ...voice.empty.map(text=>el('p',{},text)),
      voice.hint?el('p',{},voice.hint):el('p',{},el('strong',{},'Al rallentatore'),' percorre il programma una fase alla volta. ',el('strong',{},'Passo'),' esegue una riga e si ferma. La barra del tempo riporta a qualunque passaggio. ',el('strong',{},'Esegui'),' va fino in fondo e mostra qui il valore finale delle variabili.')]});
    this.voice=voice;this.name=title;this.machine=null;this.results=el('div');host.append(this.results);
    this.stage.after(el('p',{class:'outline'},voice.outline));
  }
  show(machine,reached){
    this.hurry();
    if(this.recording!==machine?.recording){this.recording=machine?.recording??null;this.tale=this.recording&&(this.recording.tale?.()??new Tale(this.recording,this.voice));}
    this.machine=machine;this.empty.hidden=Boolean(machine)||Boolean(this.results.childElementCount);this.body.hidden=!machine;this.results.hidden=Boolean(machine);
    if(!machine)return;
    this.scenes=this.tale.scenes(machine.steps);
    this.clock(machine.steps,this.recording.first,Math.max(reached,machine.steps));
    this.whole();this.fill();
  }
  // The table that follows an ordinary run, without a drawing.
  outcome(node){this.results.replaceChildren(...(node?[node]:[]));this.empty.hidden=Boolean(this.machine)||Boolean(node);}
  scene(index,still){this.drawing.show({recording:this.recording,heading:this.voice.heading,n:this.machine.steps,state:this.recording.state(this.machine.steps),scenes:this.scenes,index,still});}
  where({path,line}){const file=this.name(path);return `riga ${line}`+(file?` di ${file}`:'');}
  title(){const done=this.recording.step(this.machine.steps),statement=done&&this.recording.statement(done.at);this.heading(statement&&cut(this.recording.source(statement),90),statement&&this.where(statement));}
  whole(){
    const {machine,recording,scenes}=this,{steps,status}=machine,next=status==='pronto'||status==='ingresso'?recording.following(steps):null;
    this.drawing.show({recording,heading:this.voice.heading,n:steps,state:recording.state(steps),scenes,index:scenes.length,whole:true});this.title();this.chips(-1);
    const failed=scenes.some(({phase})=>phase==='Errore');
    // At rest only what has changed is told: what was read is already in the drawing.
    const told=scenes.filter(({told})=>told),texts=(told.length?told:scenes).map(({text})=>text);
    this.say(texts.join(' ')||(steps===recording.first&&steps?'La registrazione comincia da questo punto del programma.':this.voice.start),failed);
    this.next.hidden=false;this.next.replaceChildren(...(next?[el('strong',{},status==='ingresso'?'Aspetta un valore: ':'Prossima: '),this.where(next)+', ',el('code',{},cut(recording.source(next),80))]:machine.note?[machine.note]:[el('strong',{},(this.voice.program??'Programma')+(status==='errore'?' interrotto da un errore.':status==='limite'?' fermato: troppa uscita.':' terminato.'))]));
  }
  // The same state as text: every name with its value, every object with its content.
  fill(){
    const state=this.recording.state(this.machine.steps),rows=item=>item.map(({label,text})=>el('tr',{},el('th',{scope:'row'},label||'·'),el('td',{class:'value'},text)));
    const content=({form,items,size})=>{const said=items.slice(0,40).map(({label,text})=>form==='tabella'?`${label}: ${text.split('\u001f').join(' ')}`:form==='campi'||form==='chiavi'?`${label}: ${text}`:text).join(form==='tabella'?'; ':', ');return (said||'vuoto')+(size>items.length?` … altri ${(size-items.length).toLocaleString('it-IT')}`:'');};
    this.tables.replaceChildren(
      ...state.stack.toReversed().map(({name,vars,rest})=>el('table',{class:'data'},el('caption',{},name),el('tbody',{},...(vars.length?rows(vars):[el('tr',{},el('td',{},'Nessun nome.'))]),rest?el('tr',{},el('td',{colSpan:2},`Altri ${rest} nomi.`)):null))),
      state.heap.size?el('table',{class:'data'},el('caption',{},this.voice.heading??'Oggetti in memoria'),el('tbody',{},...[...state.heap.values()].map(object=>el('tr',{},el('th',{scope:'row'},object.title+(object.where?', '+object.where.split('\u001f').join(' '):'')),el('td',{class:'value'},content(object)))))):el('span'));
  }
}
