// The page of a language: it connects the files, the editor, the engine and the lessons.
import {$,el,button,download,formatSize,scrollable} from './dom.mjs';
import {LANGUAGES,LAST_KEY,languageOf,loadLanguage} from './languages/index.mjs';
import {Project,encode,decode,unitOf,unitFiles} from './project.mjs';
import {Editor} from './editor.mjs';
import {OutputView,explanation} from './output.mjs';
import {MachineView,showVariables} from './inspector.mjs';
import {Study} from './study.mjs';
import {Saver,read,eraseAll} from './store.mjs';
import {execute} from './session.mjs';
import {evaluate} from './checks.mjs';
import {themeButton} from './theme.mjs';
import {makeZip} from '../zip.mjs';
import {readArchive} from './archive.mjs';

if(window.top!==window.self){document.body.replaceChildren('Apri il laboratorio in una scheda propria.');throw Error('Il laboratorio non si apre dentro un’altra pagina.');}
const requested=new URLSearchParams(location.search).get('linguaggio'),info=languageOf(requested);
if(!info){location.replace('./');await new Promise(()=>{/* the entry page is about to replace this one */});}
try{localStorage.setItem(LAST_KEY,info.id);}catch{}

const language=await loadLanguage(info.id);
const engine=language.engine();
let project,saver,editor,output,study,machineView,packages={},session=null;
const state={running:false,paused:false,exercises:new Map()};
const message=error=>error instanceof Error?error.message:String(error);
const say=(text,error=false)=>{$('status').textContent=text;$('status').dataset.error=String(error);};

// ---- Page
document.title=`${language.name} · Laboratorio di programmazione`;
$('title').textContent='Laboratorio di '+language.name;
$('languages').append(...LANGUAGES.map(item=>el('a',{href:item.href,'aria-current':item.id===info.id?'page':null},item.name)));
themeButton($('theme'));
function area(name,focus){
  $('lab').dataset.area=name;
  for(const item of document.querySelectorAll('.areas-bar button'))item.setAttribute('aria-pressed',String(item.dataset.area===name));
  if(focus)$(focus)?.focus({preventScroll:true});
}
for(const item of document.querySelectorAll('.areas-bar button'))item.onclick=()=>area(item.dataset.area);
// Tabs: one at a time in the order of the keyboard, the arrows move between them.
for(const list of document.querySelectorAll('[role=tablist]')){
  const tabs=()=>[...list.querySelectorAll('[role=tab]')].filter(tab=>!tab.hidden);
  list.addEventListener('click',event=>{const tab=event.target.closest('[role=tab]');if(tab)show(tab.id);});
  list.addEventListener('keydown',event=>{
    const all=tabs(),at=all.indexOf(document.activeElement);if(at<0)return;
    const next={ArrowRight:at+1,ArrowLeft:at-1,Home:0,End:all.length-1}[event.key];if(next===undefined)return;
    event.preventDefault();const tab=all[(next+all.length)%all.length];show(tab.id);tab.focus();
  });
}
function show(id){
  const chosen=$(id);
  for(const tab of chosen.closest('[role=tablist]').querySelectorAll('[role=tab]')){const active=tab===chosen;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;$(tab.getAttribute('aria-controls')).hidden=!active;}
}
function controls(){
  $('run').disabled=state.running||!project.active||!isSource(project.active);
  $('stop').hidden=!state.running&&!state.paused;
  $('check').hidden=!exerciseOf(project.active);$('check').disabled=state.running;
  if(language.debug){$('step').disabled=state.running||!isSource(project.active);$('back').disabled=state.running||!engine.machine?.history.length;$('resume').disabled=state.running||!state.paused;for(const copy of $('near-steps').children)copy.disabled=$(copy.dataset.for).disabled;}
  $('console').hidden=!language.console||state.running||!$('answer').hidden;
}
const isSource=path=>new RegExp('\\.(?:'+language.extensions.join('|')+')$','i').test(path??'');

// ---- Files
function keep(){if(project.active&&project.files.has(project.active)&&!state.binary)project.files.set(project.active,encode(editor.value));}
function changed(){keep();$('saved').textContent=saver.elsewhere?'Salvataggio sospeso':'Salvataggio…';saver.schedule();}
function openFile(path,line=0){
  keep();project.show(path);showActive();
  if(line)editor.reveal(line);
}
function showActive(){
  const path=project.active,bytes=project.files.get(path),text=bytes?decode(bytes):'';
  state.binary=text===null;
  editor.area.disabled=!path||text===null;
  editor.open(!path?'':text??'File non testuale: '+formatSize(bytes.length),isSource(path)||language.related?.some(ext=>path.endsWith('.'+ext))?language.grammar:'',path||'nessun file');
  forgetRun();renderFiles();controls();saver.schedule();recognise(path);
}
// Examples and exercises have the same file name: the tab says which one it is.
function label(path){
  const unit=unitOf(path),name=path.slice(unit.length);if(!unit)return name;
  const example=/^lezioni\/(\d+)-.*-(\d+)\/$/.exec(unit),title=example?`Esempio ${Number(example[1])}.${example[2]}`:'Esercizio '+(exerciseOf(path)?.exercise.title??unit.split('/')[1].replace(/^\d+-/,''));
  return name===language.file?title:title+' · '+name;
}
function fileRow([path,bytes]){
  return el('li',{},
    button(path.slice(unitOf(path).length),()=>{openFile(path);area('code');},{class:'file-name',title:path,'aria-label':'Apri '+path,'aria-current':path===project.active?'true':null}),el('span',{class:'size'},formatSize(bytes.length)),
    button('Scarica',()=>{keep();download(project.files.get(path),path.split('/').at(-1));},{'aria-label':'Scarica '+path}),
    button('Rinomina',()=>rename(path),{'aria-label':'Rinomina '+path}),
    button('Elimina',()=>{if(confirm('Eliminare '+path+'?'))discard([path]);},{'aria-label':'Elimina '+path}));
}
function discard(paths){keep();for(const path of paths)project.remove(path);if(!project.active&&project.files.size)project.show([...project.files.keys()][0]);showActive();}
function renderFiles(){
  $('file-tabs').replaceChildren(...project.open.map(path=>el('span',{class:'file-tab','aria-current':path===project.active?'true':null},
    button(label(path),()=>openFile(path),{title:path}),button('×',()=>{keep();project.close(path);if(!project.active&&project.files.size)project.show([...project.files.keys()][0]);showActive();},{'aria-label':'Chiudi '+label(path)}))));
  const groups=new Map();
  for(const item of [...project.files].sort(([a],[b])=>a.localeCompare(b,'it'))){const unit=unitOf(item[0]);if(!groups.has(unit))groups.set(unit,[]);groups.get(unit).push(item);}
  const list=unit=>el('ul',{class:'files'},...groups.get(unit).map(fileRow));
  const units=[...groups.keys()].filter(Boolean);
  $('file-list').replaceChildren(groups.has('')?list(''):el('p',{class:'empty'},'Nessun file nel progetto libero.'),
    ...units.map(unit=>el('details',{open:unit===unitOf(project.active)},el('summary',{},label(unit+language.file)),list(unit),button('Elimina la cartella',()=>{if(confirm('Eliminare i file di '+label(unit+language.file)+'?'))discard(groups.get(unit).map(([path])=>path));}))));
}
const attempt=action=>{try{return action();}catch(error){say(message(error),true);}};
function rename(path){const name=prompt('Nuovo nome',path);if(name&&name!==path)attempt(()=>{keep();project.rename(path,name);showActive();});}
$('file-new').onclick=()=>{
  const name=prompt('Nome del nuovo file','nuovo.'+language.extensions[0]);if(!name)return;
  attempt(()=>{keep();if(project.files.has(name))throw Error('Esiste già un file con questo nome.');project.show(project.write(name,encode('')));showActive();area('code','editor');});
};
$('file-upload').onclick=()=>$('file-picker').click();
async function upload(list){
  const unit=unitOf(project.active);keep();let last='';
  for(const file of list){
    const path=unit+file.name.normalize('NFC');
    if(project.files.has(path)&&!confirm('Sostituire '+path+'?'))continue;
    try{if(file.size>32*1048576)throw Error(file.name+' supera 32 MiB.');last=project.write(path,new Uint8Array(await file.arrayBuffer()));}catch(error){say(message(error),true);}
  }
  if(last&&isSource(last))project.show(last);
  showActive();if(last)say(list.length===1?'Caricato: '+last:'File caricati nella cartella del programma.');
}
$('file-picker').onchange=event=>{const list=[...event.target.files];event.target.value='';upload(list);};
for(const type of ['dragover','drop'])$('panel-files').addEventListener(type,event=>{if(!event.dataTransfer?.types.includes('Files'))return;event.preventDefault();if(type==='drop')upload([...event.dataTransfer.files]);});
$('project-download').onclick=()=>attempt(()=>{keep();if(!project.files.size)throw Error('Il progetto non contiene file.');download(makeZip([...project.files]),`laboratorio-${language.id}.zip`);});
$('project-open').onclick=()=>$('project-picker').click();
$('project-picker').onchange=async event=>{
  const file=event.target.files[0];event.target.value='';if(!file)return;
  try{
    if(file.size>110*1048576)throw Error('L’archivio supera la dimensione massima di un progetto.');
    const files=await readArchive(await file.arrayBuffer());
    if(!confirm(`Aprire il progetto? I ${project.files.size} file presenti verranno sostituiti da ${files.size} file. Nessun programma viene eseguito.`))return;
    project=new Project({files:[...files],open:[[...files.keys()].find(isSource)??[...files.keys()][0]].filter(Boolean)});showActive();say('Progetto aperto.');
  }catch(error){say(message(error),true);}
};

$('erase').onclick=async()=>{
  if(!confirm('Cancellare da questo browser i file di Python, C++, Java e assembly? Scarica prima ciò che vuoi conservare: l’operazione non si può annullare.'))return;
  saver.closed=true;engine.stop();
  try{
    await eraseAll();
    for(const key of [LAST_KEY,'lab-tema'])localStorage.removeItem(key);
    if('caches' in window)for(const key of await caches.keys())if(key.startsWith('lab-r-shell-'+new URL('./',location.href).pathname+':')&&key.endsWith(':laboratori'))await caches.delete(key);
    location.replace('./');
  }catch(error){saver.closed=false;say('Cancellazione non riuscita: '+message(error),true);}
};

// ---- Execution
async function prepare(){
  if(engine.started&&state.ready)return;
  say(language.start+'…');
  await engine.start({progress:({label,loaded,total})=>say(total?`Primo avvio: scarico ${label||'i file'}, ${Math.round(100*loaded/total)}%`:label?label+'…':language.start+'…')}).then(async()=>{state.ready=true;});
}
const request=()=>{keep();const unit=unitOf(project.active);return {unit,files:unitFiles(project.files,project.active),entry:project.active.slice(unit.length)};};
const progress=({label})=>{if(label&&label!=='steps')say(label+'…');else if(label)say('In esecuzione, '+engine.machine.steps.toLocaleString('it-IT')+' istruzioni…');};
let watch;
function begin(){state.running=true;output.clear();editor.marks.error.clear();editor.marks.current=0;editor.drawMarks();show('tab-output');controls();if(matchMedia('(max-width:900px)').matches)area('result');clearTimeout(watch);watch=setTimeout(()=>{if(state.running&&!output.answer)say('Il programma è in esecuzione da dieci secondi. Se un ciclo non termina, premi Ferma.');},10000);}
function end(){state.running=false;clearTimeout(watch);controls();}
function forgetRun(){if(state.paused||engine.machine){state.paused=false;engine.machine=null;machineView?.show(null);}}

async function run(){
  if(state.running||!isSource(project.active))return;
  begin();
  try{
    await prepare();
    if(language.debug)await debugRun();
    else{
      const {unit,...program}=request();say('In esecuzione…');
      const result=await execute(engine,{...program,input:readyInput()},{output:(stream,text)=>output.write(stream,text),image:png=>output.image(png),progress,ask});
      finish(result,unit);
    }
  }catch(error){failed(error);}
  finally{end();}
}
const readyInput=()=>{const text=$('input-field').value;return text&&!text.endsWith('\n')?text+'\n':text;};
async function ask(){say('Il programma aspetta un valore.');const answer=output.ask();controls();if(matchMedia('(max-width:900px)').matches)area('result');const line=await answer;if(line!==undefined)say('In esecuzione…');return line;}
function failed(error){state.ready=engine.started&&state.ready;output.line('err',message(error));say(message(error),true);}
const seconds=value=>value>=1000?(value/1000).toFixed(1).replace('.',',')+' s':Math.max(1,Math.round(value))+' ms';

function finish(result,unit){
  if(result.status==='stopped'){output.line('note','Programma fermato.');say('Programma fermato.');state.ready=engine.started;return;}
  const text=(result.messages??'')+'\n'+(result.output??'')+'\n'+(result.error??''),bad=['compile','error','limit'].includes(result.status);
  if(result.messages){output.line(result.status==='compile'?'err':'warn',result.messages.trimEnd());}
  if(result.error)output.line('err',result.error);
  for(const notice of result.notices??[])output.line('warn',`Riga ${notice.line}. ${notice.text}`);
  if(result.changed?.length||result.removed?.length){
    keep();const refused=project.apply(unit,result.changed,result.removed);renderFiles();saver.schedule();
    if(result.changed.length)output.line('note','File scritti: '+result.changed.map(([path])=>path).join(', '));
    for(const problem of refused)output.line('warn',problem);
  }
  if(result.variables)showVariables($('inspector'),result.variables);
  if(bad)describe(result,text,unit);
  else if(language.advice&&project.active)for(const note of language.advice(editor.value))output.line('warn',note);
  if(!result.messages&&/warning:/.test(text)===false&&!bad&&!result.output)output.line('note','Il programma è terminato senza scrivere nulla.');
  if(result.missing)offerPackage(result.missing);
  say(result.status==='compile'?'Il programma non è stato eseguito: ci sono errori da correggere.':result.status==='limit'?'Programma fermato: troppa uscita.':result.status==='error'?'Il programma si è interrotto con un errore.':`Programma terminato${result.exit?` con codice ${result.exit}`:''}${result.milliseconds!==undefined?' in '+seconds(result.milliseconds):''}${result.steps?`, ${result.steps.toLocaleString('it-IT')} istruzioni`:''}.`,bad);
}
function describe(result,text,unit){
  const places=(result.errors?.map(({line})=>({path:'',line}))??language.places(text)).filter(place=>place.line&&(!place.path||project.files.has(unit+place.path)));
  if(result.line)places.unshift({path:'',line:result.line});
  const mine=places.filter(place=>!place.path||unit+place.path===project.active);
  for(const place of result.status==='compile'?mine:mine.slice(0,1))editor.marks.error.add(place.line);
  editor.drawMarks();
  // A package that can be downloaded has its own box.
  const known=result.missing?null:explanation(language,text),place=places[0]&&{line:places[0].line,path:places[0].path&&unit+places[0].path!==project.active?places[0].path:''};
  if(known)output.explain({...known,place});
  else if(place&&!result.missing)output.explain({title:result.status==='compile'?'Errore nel testo del programma':'Errore durante l’esecuzione',text:'Il messaggio indica il punto del programma da controllare.',place});
}
function offerPackage(name){
  output.explain({title:'Pacchetto da scaricare',text:`${name} non è incluso nel sito. Si può scaricare dalla distribuzione di Pyodide, ospitata da jsDelivr. Il file viene controllato con l’impronta pubblicata da Pyodide.`,extra:[button('Scarica '+name+' ed esegui di nuovo',async event=>{
    event.target.disabled=true;state.running=true;controls();
    try{await engine.install({name},{progress:({label,loaded,total})=>say(total?`${label} ${Math.round(100*loaded/total)}%`:label)});state.running=false;run();}
    catch(error){failed(error);end();}
  })]});
}
function stop(){
  if(output.answer){output.abandon();return;}
  if(state.running){engine.stop();if(!language.debug)state.ready=false;}
  else if(state.paused){forgetRun();editor.marks.current=0;editor.drawMarks();controls();say('Esecuzione interrotta.');}
}

// ---- Execution one instruction at a time
function follow(){
  const {machine}=engine,active=machine&&(machine.status==='pronto'||machine.status==='ingresso');
  editor.marks.current=active?machine.instruction?.line??0:0;editor.drawMarks();
  if(editor.marks.current)editor.reveal(editor.marks.current,false);
  machineView.show(machine);
}
function debugLoad(){
  const {files,entry}=request();
  engine.breakpoints=editor.marks.stop;
  const loaded=engine.load({files,entry,input:readyInput()},{output:(stream,text)=>output.write(stream,text),progress});
  if(loaded.status==='compile'){finish(loaded,unitOf(project.active));return false;}
  return true;
}
async function debugRun(){if(debugLoad())await debugGo();}
async function debugGo(){
  state.paused=false;say('In esecuzione…');
  for(;;){
    const status=await engine.resume({record:true});
    if(status==='ingresso'){
      follow();const line=await ask();
      if(line===undefined){finish({status:'stopped'},'');forgetRun();return;}
      if(line===null)engine.closeInput();else engine.type(line+'\n');
      continue;
    }
    if(status==='pausa'){state.paused=true;follow();show('tab-inspector');say('Fermo alla riga '+engine.machine.instruction?.line+'. Premi Passo o Riprendi.');return;}
    follow();debugFinish(status);return;
  }
}
function debugFinish(status){
  state.paused=false;
  const result=engine.result(status);
  if(result.status==='ok'&&!output.size)output.line('note','Il programma è terminato senza scrivere nulla: il risultato è nei registri.');
  finish({...result,output:' '},unitOf(project.active));
}
async function step(){
  if(state.running||!isSource(project.active))return;
  if(!engine.machine||!state.paused){output.clear();editor.marks.error.clear();if(!debugLoad())return;state.paused=true;follow();show('tab-inspector');say('Pronto. La riga evidenziata è la prossima istruzione.');controls();if(matchMedia('(max-width:900px)').matches)area('result');return;}
  let status=engine.step();
  if(status==='ingresso'){show('tab-output');const line=await ask();if(line===undefined){stop();controls();return;}if(line===null)engine.closeInput();else engine.type(line+'\n');status=engine.step();show('tab-inspector');}
  follow();
  if(status!=='pronto')debugFinish(status);else say('Fermo alla riga '+engine.machine.instruction?.line+'.');
  controls();
}

// ---- Exercises and examples
const folder=(kind,lesson,name)=>`${kind}/${lesson.id}-${name}/`;
function exerciseOf(path){return state.exercises.get(unitOf(path??''))??null;}
// An exercise of an earlier visit is found again from the name of its folder.
async function recognise(path){
  const unit=unitOf(path??''),match=/^esercizi\/(\d\d-[a-z0-9-]+?)-([a-z0-9_]+)\/$/.exec(unit);
  if(!match||state.exercises.has(unit)||!study)return state.exercises.has(unit);
  try{
    const lesson=await study.lesson(match[1]+'.md'),exercise=lesson.exercises.find(item=>item.id===match[2]);
    if(exercise){state.exercises.set(unit,{lesson,exercise});renderFiles();}
  }catch{/* the lesson no longer exists: the file stays */}
  controls();
  return state.exercises.has(unit);
}
function place(unit,files,replace){
  keep();
  for(const [name,text] of Object.entries(files))if(replace||!project.files.has(unit+name))project.write(unit+name,encode(text));
  project.show(unit+Object.keys(files)[0]);showActive();area('code');
}
function openExample(lesson,number,example){
  const unit=folder('lezioni',lesson,'esempio-'+number),path=unit+language.file,old=project.files.get(path);
  if(old&&decode(old)!==example.code&&!confirm('Hai modificato questo esempio. Sostituirlo con il testo della lezione?')){project.show(path);showActive();area('code');return;}
  for(const open of [...project.open])if(open.startsWith('lezioni/')&&!open.startsWith(unit)){keep();project.close(open);}
  place(unit,{[language.file]:example.code,...example.files},true);
  $('input-field').value=example.input;project.input=example.input;say('Esempio aperto. Premi Esegui.');
}
function openExercise(lesson,exercise,restart){
  const unit=folder('esercizi',lesson,exercise.id);
  if(restart&&project.files.has(unit+language.file)&&!confirm('Ricominciare l’esercizio? Il codice scritto finora verrà sostituito.'))return;
  state.exercises.set(unit,{lesson,exercise});
  place(unit,{[language.file]:exercise.start,...exercise.files},restart);
  $('input-field').value=project.input='';say('Esercizio aperto. Quando sei pronto premi Verifica esercizio.');controls();editor.area.focus({preventScroll:true});
}
async function check(lesson,exercise,progressOf=()=>{}){
  if(state.running)return null;
  const unit=folder('esercizi',lesson,exercise.id),path=unit+language.file;
  if(!project.files.has(path)){openExercise(lesson,exercise,false);return null;}
  keep();state.running=true;forgetRun();controls();
  try{
    await prepare();
    const report=await evaluate({exercise,files:unitFiles(project.files,path),entry:language.file,grammar:language.grammar,progress:progressOf,run:item=>execute(engine,item)});
    if(!report.passed&&(report.kind==='error'||report.kind==='compile'))report.explanation=explanation(language,(report.messages??'')+'\n'+(report.output??''));
    say(report.passed?'Esercizio risolto.':report.message,!report.passed);
    return report;
  }catch(error){say(message(error),true);return {passed:false,kind:'engine',message:message(error)};}
  finally{state.running=false;forgetRun();controls();}
}
$('check').onclick=async()=>{
  const current=exerciseOf(project.active);if(!current)return;
  show('tab-path');area('study');
  if(study.current!==current.lesson)await study.open(current.lesson.id+'.md',false);
  current.exercise.view.scrollIntoView({block:'center'});study.verify(current.lesson,current.exercise);
};

// ---- Console
const history=[];let past=0;
$('console').onsubmit=async event=>{
  event.preventDefault();
  const code=$('console-field').value;if(!code.trim()||state.running)return;
  history.push(code);past=history.length;$('console-field').value='';state.running=true;controls();
  output.write('in','>>> '+code+'\n');output.last=null;
  try{
    await prepare();const {unit,files}=project.active?request():{unit:'',files:[]};
    const consoleEngine={run:(item,handlers)=>engine.evaluate({...item,code},handlers)};
    const result=await execute(consoleEngine,{files},{output:(stream,text)=>output.write(stream,text),image:png=>output.image(png),progress,ask});
    if(result.variables)showVariables($('inspector'),result.variables);
    if(result.changed?.length||result.removed?.length){project.apply(unit,result.changed,result.removed);renderFiles();saver.schedule();}
    if(result.missing)offerPackage(result.missing);
    say(result.status==='error'?'Il comando ha prodotto un errore.':'Pronto.',result.status==='error');
  }catch(error){failed(error);}finally{state.running=false;controls();$('console-field').focus({preventScroll:true});}
};
$('console-field').onkeydown=event=>{if(event.key!=='ArrowUp'&&event.key!=='ArrowDown')return;event.preventDefault();past=Math.max(0,Math.min(history.length,past+(event.key==='ArrowUp'?-1:1)));$('console-field').value=history[past]??'';};

// ---- Guide
function renderGuide(){
  const list=el('div',{}),search=el('input',{type:'search',id:'guide-search',autocomplete:'off',oninput:()=>fill(search.value)});
  const code=text=>study.code(text);
  const fill=query=>{
    const words=query.toLowerCase().split(/\s+/).filter(Boolean),fits=text=>words.every(word=>text.toLowerCase().includes(word));
    const cards=language.guide.filter(item=>fits(item.join(' '))).map(([title,sample,text])=>el('article',{class:'entry'},el('h3',{},title),code(sample),el('p',{},text)));
    const tables=(language.reference??[]).map(([group,rows])=>[group,rows.filter(([name,text])=>fits(name+' '+text))]).filter(([,rows])=>rows.length).map(([group,rows])=>el('table',{class:'data reference'},el('caption',{},group),el('tbody',{},...rows.map(([name,text])=>el('tr',{},el('th',{scope:'row'},name),el('td',{},text))))));
    list.replaceChildren(...(cards.length||tables.length?[...cards,...tables]:[el('p',{class:'empty'},'Nessuna voce corrisponde alla ricerca.')]));
  };
  fill('');scrollable($('panel-guide'));
  $('panel-guide').replaceChildren(el('p',{class:'eyebrow'},'Guida'),el('h2',{},'In breve: '+language.name),el('label',{for:'guide-search'},'Cerca nella guida'),search,list,el('h3',{},'Limiti del laboratorio'),el('p',{},language.limits));
}

// ---- Start
$('run').onclick=run;$('stop').onclick=stop;$('step').onclick=step;
$('back').onclick=()=>{if(engine.back()){state.paused=true;follow();say('Tornato alla riga '+engine.machine.instruction?.line+'.');controls();}};
$('resume').onclick=async()=>{if(!state.paused)return;state.running=true;controls();try{await debugGo();}catch(error){failed(error);}finally{end();}};
$('clear').onclick=()=>output.clear();
$('input-field').oninput=()=>{project.input=$('input-field').value;saver.schedule();};
const toggleStop=line=>{const {stop:lines}=editor.marks;if(lines.has(line))lines.delete(line);else lines.add(line);editor.drawMarks();say(lines.has(line)?`Punto di arresto alla riga ${line}.`:`Tolto il punto di arresto dalla riga ${line}.`);};
$('breakpoint').onclick=()=>{toggleStop(editor.position().line);editor.area.focus();};
$('save-here').onclick=async()=>{
  if(!confirm('Salvare da questa scheda? La pagina si ricarica con l’ultima copia salvata: le modifiche fatte qui andranno perse. Scarica prima il progetto se vuoi conservarle.'))return;
  if(await saver.takeOver()){saver.closed=true;location.reload();}else say('L’altra scheda non risponde. Chiudila e riprova.',true);
};
document.addEventListener('keydown',event=>{
  if(event.key==='F10'&&language.debug){event.preventDefault();step();}
  if(event.key==='F9'&&language.debug){event.preventDefault();$('breakpoint').click();}
});

output=new OutputView({host:$('output'),notes:$('notes'),form:$('answer'),field:$('answer-field'),end:$('answer-end'),reveal:place=>{if(place.path)openFile(unitOf(project.active)+place.path);area('code');editor.reveal(place.line);}});
editor=new Editor($('editor-host'),{language,change:()=>{if(engine.machine)forgetRun();changed();controls();},run:()=>run(),moved:({line,column})=>{$('cursor').textContent=`Riga ${line}, colonna ${column}`;},toggle:language.debug?toggleStop:null});
$('symbols').append(...language.symbols.map(symbol=>button(symbol,()=>editor.type(symbol),{'aria-label':'Inserisci '+symbol,onpointerdown:event=>event.preventDefault()})));
if(language.inspector){$('tab-inspector').hidden=false;$('tab-inspector').textContent=language.inspector==='machine'?'Processore':'Variabili';}
if(language.debug){
  $('debug-tools').hidden=false;$('near-steps').hidden=false;
  // On a phone the editor and the processor are not visible together: the commands are in both places.
  $('near-steps').append(...['step','back','resume'].map(id=>button($(id).textContent,()=>$(id).click(),{data:{for:id}})));
  machineView=new MachineView($('inspector'),language.describe);machineView.show(null);}else if(language.inspector)showVariables($('inspector'),[]);
if(language.console)$('console-field').placeholder=language.console;

saver=new Saver(info.id,()=>{keep();return project.saved();},event=>{
  if(event.elsewhere)$('elsewhere').hidden=false;
  $('saved').textContent=saver.elsewhere?'Salvataggio sospeso':event.error?'Non salvato: scarica il progetto':'Salvato nel browser';
  $('saved').dataset.error=String(Boolean(event.error));
  if(event.error)say('Il browser non ha salvato le modifiche: '+message(event.error)+' Scarica il progetto per conservarle.',true);
});
if(!await saver.claim())$('elsewhere').hidden=false;
let stored;try{stored=await read(info.id);}catch{say('Archivio del browser non disponibile: scarica il progetto prima di chiudere.',true);}
try{project=new Project(stored);}catch{project=new Project();say('La copia salvata non era leggibile ed è stata lasciata da parte.',true);}
if(!project.files.size){project.write(language.file,encode(language.template));project.show(language.file);}
if(!project.active)project.show([...project.files.keys()][0]);
$('input-field').value=project.input;
study=new Study({host:$('panel-path'),language,openExample,openExercise,check});
showActive();renderGuide();
await study.index();
if(await recognise(project.active))await study.open(exerciseOf(project.active).lesson.id+'.md',false);
if(!$('status').dataset.error||$('status').dataset.error==='false')say(`Pronto. Il motore di ${language.name} si carica alla prima esecuzione (${info.size}).`);
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
