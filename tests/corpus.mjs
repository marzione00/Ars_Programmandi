// Runs in the page of a language: a program written by anybody, first as usual and then one step at a time.
// The two runs must agree, and every step must have a sentence, a drawing and all the views.
import {loadLanguage} from '../assets/lab/languages/index.mjs';
import {known} from '../assets/lab/lens/code.mjs';
import {encode} from '../assets/lab/project.mjs';
import {Recording} from '../assets/lab/trace/recording.mjs';
import {Tale} from '../assets/lab/trace/tale.mjs';
import {VOICES} from '../assets/lab/trace/voice.mjs';
import {Lens} from '../assets/lab/lens/lens.mjs';
import {STATUS,draw,drawings,inMain,look,some} from './lessons-run.mjs';

const brief=text=>String(text??'').trim().slice(0,700),clip=text=>text.length>1500?text.slice(0,700)+'\n…\n'+text.slice(-700):text;
let language=null,engine=null,boards=null,R=null;
export async function prepare(id){if(id==='r'){R=await scripts();return;}language=await loadLanguage(id);engine=language.engine();boards=drawings();if(!language.processor)await engine.start({progress(){}});}

// What happens to a program: `bene`, or the first thing that goes wrong.
export async function probe({code,input='',files={},limit=20000}){
  if(R)return R(code,files);
  return language.processor?processor({code,input}):program({code,input,files,limit});
}
async function program({code,input,files,limit}){
  const request={files:[[language.file,encode(code)],...Object.entries(files).map(([path,text])=>[path,encode(text)])],entry:language.file,input,closed:true},id=language.id;
  // A program that never ends is stopped; the engine starts again for the next one.
  const collect=async type=>{let text='',late=false;const timer=setTimeout(()=>{late=true;engine.stop();},type==='trace'?limit*4:limit),began=performance.now();try{const result=await engine[type](request,{output:(stream,part)=>{if(text.length<4e6)text+=part;}});return {...result,text,late,ms:Math.round(performance.now()-began)};}catch(error){return {status:'guasto',text,late,messages:String(error?.message??error),ms:Math.round(performance.now()-began)};}finally{clearTimeout(timer);}};
  const plain=await collect('run');
  if(plain.status==='compile'||/^ *(?:SyntaxError|IndentationError|TabError):/m.test(plain.text))return {kind:'non si traduce',detail:brief(plain.messages||plain.text)};
  if(/ModuleNotFoundError|ImportError/.test(plain.text)&&plain.status==='error')return {kind:'libreria assente',detail:brief(plain.text.slice(-300))};
  const traced=await collect('trace');
  if(traced.late)return {kind:plain.late?'mai finito':'troppo lento',detail:`${plain.ms} ms`,ms:traced.ms};
  if(traced.status==='guasto'||traced.broken)return {kind:plain.status===traced.status?'guasto anche prima':'guasto',detail:brief(traced.messages)};
  if(!traced.recording?.before)return {kind:'senza disegno',detail:brief([traced.refused,traced.note,traced.messages,traced.text.slice(-300)].find(Boolean))};
  const same=traced.status==='oltre'||plain.late?plain.text.startsWith(traced.text)||traced.text.startsWith(plain.text):plain.status===traced.status&&plain.text===traced.text&&(plain.messages??'')===(traced.messages??'');
  if(!same){
    const again=await collect('run');
    if(again.text===plain.text&&!plain.late)return {kind:'diverso',detail:`${plain.status} e ${traced.status}\n--- esecuzione\n${clip(plain.text)}\n--- registrazione\n${clip(traced.text)}`};
  }
  const sources=new Map(request.files.map(([path,bytes])=>[path,new TextDecoder().decode(bytes)]));
  try{
    const recording=new Recording(traced.recording,sources,traced.text),tale=new Tale(recording,VOICES[language.trace]);
    if(!recording.steps.length)return {kind:'nessun passaggio',detail:brief(traced.text)};
    if(!inMain(id,traced.recording,traced.status))return {kind:'senza main',detail:brief(traced.note||traced.text)};
    // Words that no sentence says, unless the program does.
    draw(recording,tale,boards,new RegExp(['undefined','NaN','[object'].filter(word=>!code.includes(word)).map(word=>word.replace('[','\\[')).join('|')||'$^'));
    const {code:listing}=await engine.translate(request),strange=[...new Set((listing??[]).flatMap(([,,rows])=>rows.map(([,,name])=>name)))].filter(name=>!known(id,name));
    if(strange.length)return {kind:'istruzioni senza spiegazione',detail:strange.join(', ')};
    const lens=new Lens({language:id,translate:async()=>listing,lesson(){}});
    await look(lens,some(Array.from({length:recording.steps.length+1},(_,k)=>recording.first+k),5).map(n=>({recording,n,scenes:tale.scenes(n),tale,status:n<recording.last?'pronto':STATUS[traced.status]??'finito',exit:traced.exit??0})),code);
    return {kind:'bene',steps:recording.steps.length,more:traced.status==='oltre',ms:traced.ms,plain:plain.ms,...(traced.note?{note:traced.note}:{})};
  }catch(error){return {kind:'disegno',detail:brief(error?.stack??error)};}
}
async function processor({code,input}){
  const {processor}=language,program=processor.assemble(code);
  if(program.errors.length)return {kind:'non si traduce',detail:program.errors.map(({line,message})=>`${line}: ${message}`).join('\n').slice(0,700)};
  const machine=new processor.Machine(program,{input:encode(input),inputClosed:true,output(){}}),lens=new Lens({language:language.id,processor,lesson(){}});let k=0;
  try{
    for(;k<20000&&machine.status==='pronto';k++){machine.step(true);if(k<20||k%997===0||machine.status!=='pronto')await look(lens,[{machine,scenes:processor.story(machine,language.describe)}]);else processor.story(machine,language.describe);}
    return {kind:machine.status==='errore'?'errore del programma':'bene',detail:machine.error??'',steps:k};
  }catch(error){return {kind:'disegno',detail:brief(error?.stack??error)};}
}
// The scripts of R, in an engine of their own.
async function scripts(){
  const [{WebR,ChannelType},{recorder,translator,scriptCode},{ScriptRecording},{BASE,rQuote}]=await Promise.all([import('../vendor/webr/webr.mjs'),import('../assets/lab/trace/replay.mjs'),import('../assets/lab/trace/r.mjs'),import('../assets/core.mjs')]);
  const boards=drawings();let r=null;
  const start=async()=>{r=new WebR({baseUrl:BASE,channelType:ChannelType.PostMessage});await r.init();await r.evalRVoid(await recorder());await r.evalRVoid(await translator());};
  await start();
  const said=async output=>{const lines=[];for(const {type,data} of output)lines.push(type+': '+(typeof data==='string'?data:(await(await data.get('message')).toJs()).values.join('')));return lines.join('\n').replace(/<(environment|bytecode|pointer): 0x[0-9a-f]+>/g,'<$1>').replace(/<text>:(?=\d)/g,'script:');};
  return async(code,files,limit=20000)=>{
    const run=async followed=>{
      let timer;const late=new Promise(yes=>{timer=setTimeout(()=>yes(null),followed?limit*4:limit);}),began=performance.now();
      const work=(async()=>{
        await r.evalRVoid('rm(list=ls(globalenv(),all.names=TRUE),envir=globenv());'.replace('globenv','globalenv')+'set.seed(1);options(warn=0,digits=7)');
        const shelter=await new r.Shelter(),capture=await shelter.captureR(followed?'base::getOption("lab.passi")$esegui(code)':code,{...(followed?{env:{code}}:{}),withAutoprint:true,throwJsException:false});
        const text=await said(capture.output),plots=capture.images.length;for(const image of capture.images)image.close?.();await shelter.purge();
        return {text,plots,ms:Math.round(performance.now()-began),data:followed?JSON.parse(await r.evalRString('base::getOption("lab.passi")$dati()')):null};
      })().catch(error=>({text:'',fault:String(error?.message??error),ms:0}));
      const result=await Promise.race([work,late]);clearTimeout(timer);
      if(!result||/memory|unreachable|closed|recursion/i.test(result.fault??'')){r.close();await start();}
      return result;
    };
    const plain=await run(false);if(!plain)return {kind:'mai finito'};
    if(/^error: script:\d+:\d+: /.test(plain.text))return {kind:'non si traduce',detail:brief(plain.text)};
    if(plain.fault)return {kind:/unexpected|INCOMPLETE|parse/i.test(plain.fault)?'non si traduce':'guasto anche prima',detail:brief(plain.fault)};
    if(/there is no package called/.test(plain.text))return {kind:'libreria assente',detail:brief(/no package called[^\n]*/.exec(plain.text)[0])};
    const traced=await run(true);if(!traced)return {kind:'troppo lento',detail:plain.ms+' ms'};
    if(traced.fault)return {kind:'guasto',detail:brief(traced.fault)};
    if(plain.text!==traced.text||plain.plots!==traced.plots){const again=await run(false);if(again?.text===plain.text)return {kind:'diverso',detail:`${plain.plots} e ${traced.plots} grafici\n--- esecuzione\n${clip(plain.text)}\n--- registrazione\n${clip(traced.text)}`};}
    const {data}=traced;if(data.fault)return {kind:'guasto',detail:brief(data.fault)};
    if(!data.events.length)return {kind:'senza disegno',detail:brief(traced.text)};
    try{
      const recording=new ScriptRecording(data,code),tale=recording.tale();draw(recording,tale,boards,/undefined(?! columns)|\[object/);
      const lens=new Lens({language:'r',translate:item=>scriptCode(item,async texts=>JSON.parse(await r.evalRString(`base::getOption("lab.codice")(c(${texts.map(rQuote).join(',')}))`))),lesson(){}});
      await look(lens,some(Array.from({length:recording.last+1},(_,n)=>n),5).map(n=>({recording,n,scenes:tale.scenes(n),tale,status:n<recording.last?'pronto':recording.step(n)?.error||recording.step(n)?.event==='esce'?'errore':'finito',exit:0})),code);
      return {kind:'bene',steps:recording.last,more:Boolean(recording.more),ms:traced.ms,plain:plain.ms};
    }catch(error){return {kind:'disegno',detail:brief(error?.stack??error)};}
  };
}
