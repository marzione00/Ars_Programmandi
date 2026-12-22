// The path of lessons, with examples to try and exercises that are checked by running them.
import {el,button,markup,scrollable,symbol} from './dom.mjs';
import {readLesson,examples} from './lesson.mjs';
import {highlight} from './highlight.mjs';

const BASE=new URL('./lessons/',import.meta.url).href;
async function text(path){const answer=await fetch(BASE+path);if(!answer.ok)throw Error('Lezione non raggiungibile. Controlla la connessione e riprova.');return answer.text();}

export class Study{
  // options: host, language, openExample(lesson,number,example), openExercise(lesson,exercise,restart),
  // check(lesson,exercise), stop(), solved: Set of the exercises solved since the page was opened
  constructor(options){Object.assign(this,options);
    scrollable(this.host);
    this.lessons=null;this.cache=new Map();this.solved=new Set();this.current=null;}
  async index(){
    try{this.lessons??=JSON.parse(await text(this.language.id+'/indice.json'));}
    catch(error){this.host.replaceChildren(el('p',{class:'empty'},error.message),button('Riprova',()=>this.index()));return;}
    this.current=null;
    this.host.replaceChildren(
      el('p',{class:'eyebrow'},'Percorso di studio'),el('h2',{tabIndex:-1},this.language.name),
      el('p',{},'Puoi cominciare da qualunque lezione. Gli esempi si aprono nell’editor e gli esercizi vengono controllati eseguendo il tuo programma.'),
      el('ol',{class:'lesson-list'},...this.lessons.map((item,i)=>el('li',{},this.card(item,i+1)))));
  }
  card({file,titolo,obiettivo,simbolo},number){
    const id=file.replace(/\.md$/,''),solved=[...this.solved].filter(key=>key.startsWith(id+'/')).length;
    return el('button',{type:'button',class:solved?'card done':'card',onclick:()=>this.open(file)},symbol(simbolo),
      el('span',{},el('span',{class:'k'},`LEZIONE ${number}`+(solved?` · ${solved===1?'UN ESERCIZIO RISOLTO':solved+' ESERCIZI RISOLTI'}`:'')),el('span',{class:'v'},titolo),el('span',{class:'w'},obiettivo)));
  }
  async lesson(file){
    if(!this.cache.has(file))this.cache.set(file,readLesson(await text(this.language.id+'/'+file),this.language,file.replace(/\.md$/,'')));
    return this.cache.get(file);
  }
  async open(file,focus=true){
    let lesson;
    try{this.lessons??=JSON.parse(await text(this.language.id+'/indice.json'));lesson=await this.lesson(file);}
    catch(error){this.host.replaceChildren(el('p',{class:'empty'},error.message),button('Torna al percorso',()=>this.index()));return;}
    this.current=lesson;
    const at=this.lessons.findIndex(item=>item.file===file),list=examples(lesson);let number=0;
    const title=el('h2',{tabIndex:-1},lesson.title);
    this.host.replaceChildren(
      el('nav',{class:'lesson-nav','aria-label':'Lezioni'},button('← Percorso',()=>this.index()),at>0&&button('Precedente',()=>this.open(this.lessons[at-1].file)),at<this.lessons.length-1&&button('Successiva',()=>this.open(this.lessons[at+1].file))),
      el('div',{class:'lesson-head'},el('span',{class:'stand'},symbol(this.lessons[at]?.simbolo??'terminale',58)),el('div',{},el('p',{class:'eyebrow'},`Lezione ${at+1} di ${this.lessons.length}`),title,el('p',{},lesson.goal))),
      el('div',{class:'prose'},...lesson.body.flatMap(part=>{
        if(part.kind==='testo')return [markup(part.text)];
        if(part.kind==='esempio'){const example=list[number++],index=number;return [el('div',{class:'example'},this.code(part.text),button('Prova nell’editor',()=>this.openExample(lesson,index,example),{'aria-label':`Prova nell’editor l’esempio ${index}`}))];}
        if(part.kind==='file')return [el('div',{class:'example'},el('p',{class:'caption'},'File '+part.attributes.nome),this.code(part.text,''))];
        return [this.block(part)];
      })),
      ...lesson.exercises.map((exercise,i)=>this.exercise(lesson,exercise,i+1)));
    this.host.closest('.panel')?.scrollTo?.(0,0);
    if(focus)title.focus({preventScroll:true});
  }
  code(text,grammar=this.language.grammar){return el('pre',{class:'sample'},el('code',{},...(grammar?highlight(text,grammar):[['',text]]).map(([kind,piece])=>kind?el('span',{class:'k-'+kind},piece):piece)));}
  block(part){
    if(part.kind==='codice')return this.code(part.text);
    return el('div',{class:'sample-output'},el('p',{class:'caption'},{uscita:'Uscita',ingresso:'Ingresso',registri:'Registri alla fine'}[part.kind]),el('pre',{class:'sample'},part.text));
  }
  key(lesson,exercise){return lesson.id+'/'+exercise.id;}
  exercise(lesson,exercise,number){
    const result=el('div',{class:'check-result',role:'status'}),hints=el('ul',{class:'hints'}),solution=el('div',{});let shown=0;
    const hint=exercise.hints.length&&button('Suggerimento',()=>{
      hints.append(el('li',{},markup(exercise.hints[shown++])));
      if(shown===exercise.hints.length)hint.disabled=true;else hint.textContent=`Altro suggerimento (${exercise.hints.length-shown})`;
    });
    const show=button('Mostra la soluzione',()=>{
      const open=!solution.childNodes.length;show.textContent=open?'Nascondi la soluzione':'Mostra la soluzione';show.setAttribute('aria-expanded',String(open));
      solution.replaceChildren(...(open?[this.code(exercise.solution.trimEnd())]:[]));
    },{'aria-expanded':'false'});
    const section=el('section',{class:'exercise'},el('p',{class:'eyebrow'},'Esercizio '+number),el('h3',{},exercise.title),el('div',{class:'prose'},...exercise.text.map(part=>part.kind==='testo'?markup(part.text):this.block(part))),
      el('div',{class:'tools'},button('Apri nell’editor',()=>this.openExercise(lesson,exercise,false),{class:'primary'}),button('Verifica',()=>this.verify(lesson,exercise,result)),hint,show,button('Ricomincia',()=>this.openExercise(lesson,exercise,true))),result,hints,solution);
    if(this.solved.has(this.key(lesson,exercise)))result.append(el('p',{class:'passed'},'Risolto.'));
    exercise.view=result;
    return section;
  }
  async verify(lesson,exercise,view=exercise.view){
    view.className='check-result';view.replaceChildren(el('p',{},'Verifica in corso…'),button('Ferma la verifica',()=>this.stop()));
    const report=await this.check(lesson,exercise,(done,total)=>view.replaceChildren(el('p',{},`Verifica in corso, prova ${done+1} di ${total}…`),button('Ferma la verifica',()=>this.stop())));
    if(report)this.report(lesson,exercise,view,report);else view.replaceChildren();
    view.scrollIntoView({block:'nearest'});
  }
  report(lesson,exercise,view,report){
    if(report.passed){
      this.solved.add(this.key(lesson,exercise));
      view.replaceChildren(el('p',{class:'passed'},`Esercizio risolto: ${report.count===1?'la prova è superata':'tutte le '+report.count+' prove sono superate'}.`));
      return;
    }
    const {check,difference}=report,call=check?.call&&check.call[0]!=='_'&&`${check.call}(${Object.entries(check.registers??{}).map(([name,value])=>name+' = '+value).join(', ')})`;
    const told=(report.messages||report.errors||report.output||'').trim();
    const pair=(title,value)=>el('div',{},el('p',{class:'caption'},title),el('pre',{class:'sample'},value===''?'(niente)':value));
    view.replaceChildren(...[el('p',{class:'failed'},report.message),
      check?.label?el('p',{},check.label):null,call?el('p',{},'Chiamata: ',el('code',{},call)):null,
      report.kind==='output'?el('div',{class:'compare'},check.input?pair('Ingresso',check.input.trimEnd()):null,pair('Atteso',check.output),pair('Ottenuto',report.output.trimEnd())):null,
      report.kind==='output'&&difference&&(check.output+report.output).split('\n').length>4?el('p',{},`La prima differenza è alla riga ${difference.line}.`):null,
      report.kind==='error'&&check.input?pair('Ingresso',check.input.trimEnd()):null,
      report.explanation?el('p',{},el('strong',{},report.explanation.title+'. '),report.explanation.text):null,
      (report.kind==='error'||report.kind==='compile')&&told?pair('Messaggio'+(report.line?', riga '+report.line:''),told.slice(-1500)):null].filter(Boolean));
  }
}
