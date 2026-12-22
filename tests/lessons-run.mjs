// Runs in the page of a language, with its engine and its policy: every example must give the output
// written in the lesson, every solution must pass and every wrong answer must be refused.
import {loadLanguage} from '../assets/lab/languages/index.mjs';
import {examples,readLesson} from '../assets/lab/lesson.mjs';
import {evaluate,sameOutput} from '../assets/lab/checks.mjs';
import {execute} from '../assets/lab/session.mjs';
import {encode} from '../assets/lab/project.mjs';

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
