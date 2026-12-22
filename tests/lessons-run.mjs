// Runs in the page of a language, with its engine and its policy: every example must give the output
// written in the lesson, every solution must pass and every wrong answer must be refused.
import {loadLanguage} from '../assets/lab/languages/index.mjs';
import {examples,readLesson} from '../assets/lab/lesson.mjs';
import {evaluate,sameOutput} from '../assets/lab/checks.mjs';
import {execute} from '../assets/lab/session.mjs';
import {encode} from '../assets/lab/project.mjs';
import {Recording} from '../assets/lab/trace/recording.mjs';
import {Tale} from '../assets/lab/trace/tale.mjs';
import {VOICES} from '../assets/lab/trace/voice.mjs';
import {Board} from '../assets/lab/trace/board.mjs';
import {PROGRAMS} from './execution-programs.mjs';

export async function verify(id,only=''){
  const language=await loadLanguage(id),engine=language.engine(),problems=[],count={lessons:0,examples:0,exercises:0,wrong:0};
  await engine.start({progress(){}});
  const run=request=>execute(engine,request);
  const index=await(await fetch(`assets/lab/lessons/${id}/indice.json`)).json();
  for(const {file,titolo} of index){
    if(!file.includes(only))continue;
    const lesson=readLesson(await(await fetch(`assets/lab/lessons/${id}/${file}`)).text(),language,file.slice(0,-3));
    count.lessons++;
    if(titolo!==lesson.title)problems.push(`${file}: il titolo dell’indice è «${titolo}», quello della lezione «${lesson.title}».`);
    for(const [i,example] of examples(lesson).entries()){
      const name=`${file}, esempio ${i+1}`,fails=example.attributes.errore;
      if(example.output===null&&!example.registers&&!fails){problems.push(name+': manca l’uscita.');continue;}
      const files=[[language.file,encode(example.code)],...Object.entries(example.files).map(([path,text])=>[path,encode(text)])];
      const result=await run({files,entry:language.file,input:example.input,closed:true});
      count.examples++;
      const text=fails?(result.output??'')+(result.messages??'')+(result.error??''):result.output;
      if(fails?!text.includes(fails):result.status!=='ok'||!sameOutput(example.output??'',text))problems.push(`${name}: ${result.status}\n--- uscita\n${text}\n${result.messages??''}${result.error??''}`);
      for(const [register,value] of Object.entries(example.registers??{}))if(BigInt.asIntN(64,result.registers?.[register]??0n)!==value)problems.push(`${name}: ${register} vale ${BigInt.asIntN(64,result.registers?.[register]??0n)}, nel testo ${value}.`);
      if(result.status==='ok'&&result.messages&&!fails&&!example.attributes.avviso)problems.push(`${name}: avvisi del compilatore\n${result.messages}`);
    }
    for(const exercise of lesson.exercises){
      const test=code=>evaluate({exercise,entry:language.file,grammar:language.grammar,run,files:[[language.file,encode(code)],...Object.entries(exercise.files).map(([path,text])=>[path,encode(text)])]});
      const name=`${file}, ${exercise.id}`,good=await test(exercise.solution);
      count.exercises++;
      if(!good.passed)problems.push(`${name}: la soluzione non passa.\n${JSON.stringify(good,(key,value)=>key==='check'?value.label:typeof value==='bigint'?String(value):value,1)}`);
      for(const [i,code] of [exercise.start,...exercise.wrong].entries()){
        const bad=await test(code);count.wrong++;
        if(bad.passed)problems.push(i?`${name}: la risposta sbagliata ${i} viene accettata.`:`${name}: il codice di partenza è già accettato.`);
        else if(i&&bad.kind==='compile'&&!exercise.compile)problems.push(`${name}: la risposta sbagliata ${i} non si compila.\n${bad.messages}`);
      }
      if(!exercise.hints.length)problems.push(name+': mancano i suggerimenti.');
      if(!exercise.wrong.length)problems.push(name+': manca una risposta sbagliata.');
    }
  }
  engine.stop();
  return {count,problems};
}

// The same programs, recorded one step at a time: they must end and write as in an ordinary run, and every
// step must have a sentence and a drawing, on a wide screen and on a phone.
export async function follow(id,only=''){
  const language=await loadLanguage(id),engine=language.engine(),problems=[],count={programs:0,steps:0,longest:0},programs=[];
  await engine.start({progress(){}});
  const index=await(await fetch(`assets/lab/lessons/${id}/indice.json`)).json(),input='3\n4\n5\n6\n7\n';
  for(const {file} of index){
    const lesson=readLesson(await(await fetch(`assets/lab/lessons/${id}/${file}`)).text(),language,file.slice(0,-3));
    examples(lesson).forEach((example,i)=>programs.push({name:`${file}, esempio ${i+1}`,...example}));
    for(const {id:name,solution,files} of lesson.exercises)programs.push({name:`${file}, ${name}`,code:solution,files,input});
  }
  programs.push(...PROGRAMS[id]);
  const boards=drawings();
  for(const {name,code,files={},input=''} of programs){
    if(!name.includes(only))continue;
    const request={files:[[language.file,encode(code)],...Object.entries(files).map(([path,text])=>[path,encode(text)])],entry:language.file,input,closed:true},began=performance.now();
    const collect=async type=>{let text='';const result=await engine[type](request,{output:(stream,part)=>{text+=part;}});return {...result,text};};
    const plain=await collect('run'),traced=await collect('trace');count.programs++;
    const wrong=message=>problems.push(`${name}: ${message}`);
    if(traced.status==='oltre'?!plain.text.startsWith(traced.text):plain.status!==traced.status||plain.text!==traced.text||(plain.messages??'')!==(traced.messages??''))wrong(`${plain.status} e ${traced.status}\n--- esecuzione\n${plain.text.slice(-600)}\n--- registrazione\n${traced.text.slice(-600)}`);
    if(!traced.recording?.before){if(plain.status!=='compile'&&!plain.text.includes('SyntaxError'))wrong('non viene seguito');continue;}
    const sources=new Map(request.files.map(([path,bytes])=>[path,new TextDecoder().decode(bytes)])),recording=new Recording(traced.recording,sources,traced.text),tale=new Tale(recording,VOICES[language.trace]);
    count.steps+=recording.steps.length;count.longest=Math.max(count.longest,Math.round(performance.now()-began));
    try{draw(recording,tale,boards);}catch(error){wrong(String(error.stack??error).slice(0,500));}
  }
  engine.stop();
  return {count,problems};
}

const drawings=()=>[880,400].map(width=>{const host=document.createElement('div');host.style.cssText=`position:absolute;left:0;top:0;width:${width}px`;document.body.append(host);const board=new Board(host);board.fit();return board;});
// Every step has its scenes, and those of forty steps are drawn. strange: what a sentence never says.
function draw(recording,tale,boards,strange=/undefined|NaN|\[object/){
  for(let n=recording.first;n<=recording.last;n++){
    const scenes=tale.scenes(n),state=recording.state(n);
    if(n>recording.first&&!scenes.length)throw Error(`passaggio ${n}: nessuna scena`);
    for(const scene of scenes)if(strange.test(scene.text+scene.formula+JSON.stringify(scene.moves)))throw Error(`passaggio ${n}: ${scene.text} {${scene.formula}}`);
    if(n%Math.ceil(recording.last/40+1)&&n!==recording.last)continue;
    for(const board of boards){
      for(let k=0;k<=scenes.length;k++)board.show({recording,n,state,scenes,index:k,whole:k===scenes.length,still:true});
      const drawn=board.svg.outerHTML;if(/undefined|NaN|null/.test(drawn.replace(/>[^<]*</g,'><')))throw Error(`passaggio ${n}: disegno non valido`);
    }
  }
}
// The scripts of R, in an engine of their own: console, variables, random numbers and plots must be those of
// an ordinary run. The script is followed while it runs once, so here it runs twice from the same start.
export async function followScripts(only=''){
  const [{WebR,ChannelType},{recorder},{ScriptRecording},{EXAMPLES,BASE}]=await Promise.all([import('../vendor/webr/webr.mjs'),import('../assets/lab/trace/replay.mjs'),import('../assets/lab/trace/r.mjs'),import('../assets/core.mjs')]);
  const r=new WebR({baseUrl:BASE,channelType:ChannelType.PostMessage}),problems=[],count={programs:0,steps:0,longest:0},boards=drawings();
  await r.init();await r.evalRVoid(await recorder());
  const programs=[...PROGRAMS.r,...Object.entries(EXAMPLES).filter(([,code])=>!/install\.packages|read\.csv/.test(code)).map(([name,code])=>({name,code}))];
  const said=async output=>{const lines=[];for(const {type,data} of output)lines.push(type+': '+(typeof data==='string'?data:(await(await data.get('message')).toJs()).values.join('')));return lines.join('\n');};
  const left=`base::local({paste(c(vapply(ls(globalenv()),function(n){v<-get(n,globalenv());paste(n,if(is.function(v))paste(deparse(v),collapse=' ') else paste(utils::capture.output(utils::str(v)),collapse=' '))},''),paste(utils::head(get0('.Random.seed',globalenv()),5),collapse=' ')),collapse='\n')})`;
  for(const {name,code} of programs){
    if(!name.includes(only))continue;
    const runs=[],wrong=message=>problems.push(`${name}: ${message}`);count.programs++;let data,longest=0;
    for(const followed of [false,true]){
      await r.evalRVoid('rm(list=ls(globalenv(),all.names=TRUE),envir=globalenv());set.seed(1);options(warn=0,digits=7)');
      const shelter=await new r.Shelter(),began=performance.now(),capture=await shelter.captureR(followed?'base::getOption("lab.passi")$esegui(code)':code,{...(followed?{env:{code}}:{}),withAutoprint:true,throwJsException:false});
      longest=performance.now()-began;runs.push([await said(capture.output),await r.evalRString(left),capture.images.length+' grafici']);
      if(followed)data=JSON.parse(await r.evalRString('base::getOption("lab.passi")$dati()'));
      await shelter.purge();
    }
    count.longest=Math.max(count.longest,Math.round(longest));
    runs[0].forEach((text,i)=>{if(text!==runs[1][i])wrong(`${['console','variabili','grafici'][i]}\n--- esecuzione\n${text.slice(-600)}\n--- passo passo\n${runs[1][i].slice(-600)}`);});
    if(data.fault)wrong('registrazione: '+data.fault);
    if(!data.events.length){wrong('non viene seguito');continue;}
    const recording=new ScriptRecording(data,code);count.steps+=recording.last;
    try{draw(recording,recording.tale(),boards,/undefined(?! columns)|\[object/);}catch(error){wrong(String(error.stack??error).slice(0,500));}
  }
  r.close();
  return {count,problems};
}
