// The way of a line from the text to its effect, above the drawing. It differs between a script, whose
// statements an interpreter takes one at a time while the program runs, and a program that a compiler has
// translated as a whole before the start. The strip shows which of the two is at work, at every step of any
// program.
import {s,colour} from '../draw.mjs';
import {Sketch} from './sketch.mjs';

// script: who interprets and executes the text. For the others: who translates it, what comes out, who
// executes that and where it starts. comment: how a line that holds no statement begins.
const WAYS={
  python:{script:'Interprete Python',comment:/^\s*(?:#|$)/},r:{script:'Interprete R',comment:/^\s*(?:#|$)/},
  cpp:{translator:'Compilatore',made:'Eseguibile',runner:'Processore',from:'main',comment:/^\s*(?:\/\/|$)/},
  java:{translator:'Compilatore',made:'Bytecode',runner:'Macchina virtuale',from:'main',comment:/^\s*(?:\/\/|$)/},
  assembly:{translator:'Assemblatore',made:'Codice macchina',runner:'CPU',from:'_start',comment:/^\s*(?:;|$)/},
  arm:{translator:'Assemblatore',made:'Codice macchina',runner:'CPU',from:'_start',comment:/^\s*(?:\/\/|$)/},
};
const BEFORE='prima dell’esecuzione, una volta sola',DURING='durante l’esecuzione';
const WIDE={width:880,h:54,script:{text:[8,20,330],reader:[388,20],out:[606,20,266],height:80},program:{source:[8,20,176],translator:[232,20],made:[446,20,218],runner:[712,20],gate:428,height:80}};
const TALL={width:400,h:50,tall:true,script:{text:[4,18,392],reader:[30,80],out:[214,80,182],height:134},program:{source:[4,18,134],translator:[180,18],made:[4,92,186],runner:[230,92],height:146}};
// On a low screen everything stays on one row, to leave room for the drawing of the program.
const SLIM={width:880,h:32,slim:true,script:{text:[8,16,300],reader:[344,16],out:[556,16,316],height:52},program:{source:[8,16,176],translator:[222,16],made:[420,16,248],runner:[712,16],gate:404,height:52}};
const TICKS=60,low=matchMedia('(max-height:880px)');

export class Road extends Sketch{
  #at=0;#past=new Map();
  constructor(language){
    super('road');this.way=WAYS[language];this.prologue=false;this.node.classList.add('road-scene');
    const fit=()=>{const {width}=this.node.getBoundingClientRect(),layout=width<640?TALL:low.matches?SLIM:WIDE;if(width&&layout!==this.layout){this.layout=layout;this.h=layout.h;if(this.view)this.redraw();}};
    new ResizeObserver(fit).observe(this.node);low.addEventListener('change',fit);
  }
  // view: {key, n, first, file, text, line, place(k), effect, made}. key: the execution; text: the file of the
  // line; place(k): the file and the line of the step k; effect: what the step has changed; failed: it is an
  // error; made: its instructions.
  show(view){
    const {way}=this;
    if(this.view?.key!==view.key||view.n<this.#at){this.#past=new Map();this.#at=view.first;}
    if(way.script)while(this.#at<view.n){const [file,at]=view.place(++this.#at)??[];if(at){if(!this.#past.has(file))this.#past.set(file,new Set());this.#past.get(file).add(at);}}
    const rows=view.text.replace(/\n+$/,'').split('\n'),total=rows.length,{line:at}=view;this.prologue=false;
    this.set({...view,lines:rows.flatMap((row,i)=>way.comment.test(row)?[]:[i+1]),total},
      way.script?at?`${way.script} ha preso la riga ${at} di ${total}, l’ha interpretata e l’ha eseguita.`:`${way.script} comincerà dalla prima riga dello script.`:at?`Il testo è stato tradotto tutto prima della partenza: ora vengono eseguite le istruzioni della riga ${at}.`:`Il testo è già stato tradotto tutto. L’esecuzione comincia da ${way.from}.`);
  }
  // prologue: what comes before the first step.
  pass(time,prologue=false){if(prologue!==this.prologue){this.prologue=prologue;this.time=null;}super.pass(time);}
  rest(){if(this.prologue){this.prologue=false;this.time=0;}super.rest();}
  move(time){super.move(time);if(this.prologue)this.marks?.forEach((mark,k)=>mark.classList.toggle('read',time>=.05+.4*k/this.marks.length));}
  draw(){
    const {layout,way}=this;if(!layout)return;
    const parts=layout[way.script?'script':'program'];this.size(layout.width,parts.height);this.svg.classList.toggle('tall',Boolean(layout.tall));
    if(way.script)this.script(parts);else this.program(parts);
  }
  // On one row the title is followed by what the plate says.
  sheet(place,title,note='',name=''){const {slim}=this.layout,group=super.sheet(place,title,slim&&title!=='Script'?'':note,name);if(slim)for(const text of [...group.children].slice(1))text.setAttribute('y',place[1]+20);return group;}
  write(group,[x,y,w],texts){const {slim}=this.layout,after=slim?group.children[1].textContent.length*7.6+14:0,node=super.write(group,[x+after,y,w-after],texts);if(slim)node.setAttribute('y',y+20);return node;}
  worker([x,y],title,notes,name){const cube=super.worker([x,this.layout.slim?y-8:y],title,notes,name);return cube;}
  // The lines of the text, one small bar each, in their order. look(from,to): how to draw the bar of the lines
  // between the two.
  ticks(group,[x,y,w],look){
    const {lines}=this.view,{slim}=this.layout,room=slim?group.children[1].textContent.length*7.6+10:0;x+=room;w-=room+(slim&&group.children[2]?group.children[2].textContent.length*6.9+8:0);const shown=lines.length>TICKS?Array.from({length:TICKS},(_,k)=>lines[Math.floor(k*lines.length/TICKS)]):lines,step=(w-22)/Math.max(shown.length,10);
    this.marks=shown.map((at,k)=>s('rect',{x:x+11+k*step,y:slim?y+10:y+29,width:Math.max(1.5,step-Math.min(3,step*.35)),height:12,class:'tick '+look(at,shown[k+1]??Infinity)}));group.append(...this.marks);
  }
  // An interpreter takes a statement, finds out what it means and executes it; then it takes the next one.
  script({text,reader,out}){
    const {layout,view,prologue}=this,at=prologue?0:view.line,half=layout.h/2,past=[...this.#past.get(view.file)??[]];
    this.label(text[0]+2,12,at?DURING+', una riga alla volta':'all’inizio');
    const sheet=this.sheet(text,'Script',at?`riga ${at} di ${view.total}`:(view.total===1?'una riga':view.total+' righe')+(layout.slim?'':', nessuna eseguita'));
    this.ticks(sheet,text,(from,to)=>prologue?'':at>=from&&at<to?'now':past.some(row=>row>=from&&row<to)?'read':'');
    const into=layout.tall?this.lane([reader[0],text[1]+layout.h],[reader[0],reader[1]+13]):this.lane([text[0]+text[2],text[1]+half],[reader[0]-20,text[1]+half]);
    const cube=this.worker(reader,this.way.script,prologue?[[0,'legge il testo'],[.5,'ne controlla la forma'],[1,'pronto']]:at?[[0,'legge la riga'],[.36,'la interpreta'],[.54,'la esegue'],[1,'riga eseguita']]:[[0,'pronto']]);
    const way=this.lane([reader[0]+(layout.tall?162:178),out[1]+half],[out[0],out[1]+half]),end=this.sheet(out,'Effetto');
    this.write(end,out,!at?'ancora nessuno':this.time===null?view.effect:[[0,''],[.88,view.effect]]);
    if(prologue){this.lights.push([.45,cube,'lit',colour('Legge')]);this.send(into,'Legge',[.05,.45]);return;}
    if(!at)return;
    this.lights.push([.36,cube,'lit',colour('Valuta')],[.88,end.firstChild,'lit',colour(view.failed?'Errore':'Assegna')]);
    this.send(into,'Legge',[.04,.36]);this.send(way,view.failed?'Errore':'Assegna',[.6,.88]);
  }
  // Before the start the text becomes instructions; from then on only these are at work.
  program({source,translator,made,runner,gate}){
    const {layout,view,way,prologue}=this,at=prologue?0:view.line,half=layout.h/2,over=prologue?'':'over';
    this.label(source[0]+2,12,layout.slim?BEFORE.split(',')[0]:BEFORE);this.label(made[0]+2,layout.tall?made[1]-6:12,DURING);
    if(gate)this.svg.append(s('path',{class:'gate',d:`M${gate} 4V${layout.program.height-4}`}));
    const text=this.sheet(source,'Sorgente',layout.tall?'':view.total===1?'una riga':view.total+' righe',over);this.ticks(text,source,()=>prologue?'':'read');
    const first=this.lane([source[0]+source[2],source[1]+half],[translator[0]-20,source[1]+half]);
    const cube=this.worker(translator,way.translator,prologue?[[0,'legge tutto il testo'],[.45,'lo traduce'],[1,'lavoro finito']]:[[0,'lavoro finito']],over);
    const second=layout.tall?this.lane([translator[0],translator[1]+42],[translator[0],made[1]]):this.lane([translator[0]+168,made[1]+half],[made[0],made[1]+half]);
    const sheet=this.sheet(made,way.made,at?`riga ${at}`:'');this.write(sheet,made,prologue?[[0,'in preparazione'],[.92,'si parte da '+way.from]]:at?view.made:'si parte da '+way.from);
    const last=this.lane([made[0]+made[2],made[1]+half],[runner[0]-20,made[1]+half]),who=this.worker(runner,way.runner,prologue?[[0,'in attesa']]:at?[[0,'le riceve'],[.45,'le esegue'],[1,'riga eseguita']]:[[0,'pronto']]);
    if(prologue){this.lights.push([.45,cube,'lit',colour('Chiama')],[.92,sheet.firstChild,'lit',colour('Assegna')]);this.send(first,'Legge',[.05,.45]);this.send(second,'Assegna',[.6,.92]);return;}
    if(!at)return;
    this.lights.push([.45,who,'lit',colour('Valuta')]);this.send(last,'Legge',[.04,.45]);
  }
}
