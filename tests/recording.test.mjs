// The recording of an execution and the commands that move along it, with an engine that is only pretended.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Recorder,Recording} from '../assets/lab/trace/recording.mjs';
import {Tale} from '../assets/lab/trace/tale.mjs';
import {VOICES} from '../assets/lab/trace/voice.mjs';

const SOURCE='x = 1\nx = x + 1\nv = [x]\nw = v\nw.append(5)\nprint(v)\n',encode=text=>new TextEncoder().encode(text);
// What the engine of Python records for that program, written by hand.
const frame=(...vars)=>['programma','file',vars,0];
const DATA={
  statements:[1,2,3,4,5,6].map((line,i)=>['programma.py',line,0,line,SOURCE.split('\n')[i].length,i>3?'Expr':'Assign',[[['x'],['x'],['v'],['w'],[],[]][i],null],[]]),
  nodes:[[1,2,4,2,9,'BinOp',null],[1,2,4,2,5,'Name',null],[2,3,5,3,6,'Name',null],[3,4,4,4,5,'Name',null],[4,5,0,5,11,'Call',null],[4,5,0,5,1,'Name',null],[5,6,0,6,8,'Call',null],[5,6,6,6,7,'Name',null]],
  frames:[frame(),frame(['x','1',0]),frame(['x','2',0]),frame(['x','2',0],['v','[2]',2]),frame(['x','2',0],['v','[2]',2],['w','[2]',2]),frame(['x','2',0],['v','[2, 5]',2],['w','[2, 5]',2])],
  objects:[['sequenza','lista',1,[['0','2',0]]],['sequenza','lista',2,[['0','2',0],['1','5',0]]]],
  first:0,before:{stack:[[1,0]],hidden:0,heap:[],out:0},pending:-1,
  steps:[[0,[],1],[1,[[1,'1',0],[0,'2',0]],2],[2,[[2,'2',0]],3,0],[3,[[3,'[2]',2]],4,0],[4,[[5,'[2]',2],[4,'None',0]],5,1],[5,[[7,'[2, 5]',2],[6,'None',0]],5,1,7]].map(([at,values,at2,object,out=0])=>({event:'riga',at,values,stack:[[1,at2]],hidden:0,heap:object===undefined?[]:[[2,object]],out})),
};
const files=[['programma.py',encode(SOURCE)]];

test('the narration names values, shared objects and what is printed',()=>{
  const recording=new Recording(DATA,new Map([['programma.py',SOURCE]]),'[2, 5]\n'),tale=new Tale(recording,VOICES.python),told=n=>tale.scenes(n).map(({phase,text})=>phase+': '+text);
  assert.deepEqual(told(1),['Assegna: Nasce x con il valore 1.']);
  assert.deepEqual(told(2),['Legge: Legge x, che vale 1.','Valuta: 1 + 1 dà 2.','Assegna: x passa da 1 a 2.']);
  assert.deepEqual(told(3).slice(1),['Crea: Nasce in memoria una lista con un elemento.','Assegna: v indica la nuova lista.']);
  assert.match(told(4).at(-1),/^Assegna: w indica la lista: lo stesso oggetto di v\.$/);
  assert.match(told(5).at(-1),/in posizione 1 entra 5\. La modifica si vede da v e w/);
  assert.equal(told(6).at(-1),'Stampa: Sullo schermo compare: [2, 5]');
  assert.deepEqual(tale.scenes(0),[]);
});

test('a recording that is not well formed gives an empty state instead of an error',()=>{
  for(const data of [{},{steps:[{}],before:{stack:[[1,99]],heap:'no'}},{statements:[[null]],nodes:[[]],frames:[[]],steps:[{at:7,values:[[3,'x',0]],stack:[[1,0]]}],before:null}]){
    const recording=new Recording(data,new Map()),tale=new Tale(recording,VOICES.python);
    for(let n=recording.first;n<=recording.last;n++){assert.ok(recording.state(n));assert.ok(Array.isArray(tale.scenes(n)));}
  }
});

// An engine that asks for a value after the second step and stops recording every four steps.
function pretended({asks=false,limit=Infinity}={}){
  const calls=[];
  return {calls,stop(){},async trace({input='',first,stops},{output}){
    calls.push({input,first,stops});
    const wait=asks&&!input,end=Math.min(first+limit,6),last=wait?2:end,from=Math.min(first,last);
    if(!wait&&last===6)output('out','[2, 5]\n');
    return {status:wait?'input':last<6?'oltre':'ok',exit:0,tape:{clock:[],random:[]},recording:{...DATA,first:from,before:from?DATA.steps[from-1]:DATA.before,steps:DATA.steps.slice(from,last),pending:last<6?last:-1}};
  }};
}
const open=async(engine,options)=>{const recorder=new Recorder(engine);let text='';const loaded=await recorder.load({files,entry:'programma.py',input:''},{output:(stream,part)=>{text+=part;}},options);assert.equal(loaded.status,'pronto');return Object.assign(recorder,{shown:()=>text});};

test('the text appears when the program gets there, once, and the steps can be crossed in both directions',async()=>{
  const recorder=await open(pretended());
  assert.equal(recorder.machine.steps,0);assert.equal(recorder.machine.instruction.line,1);assert.equal(recorder.back(),false);
  for(let n=1;n<6;n++)assert.equal(await recorder.step(),'pronto');
  assert.equal(recorder.shown(),'');assert.equal(await recorder.step(),'finito');assert.equal(recorder.shown(),'[2, 5]\n');
  assert.equal(recorder.seek(2),'pronto');assert.equal(recorder.machine.instruction.line,3);assert.equal(recorder.seek(99),'finito');assert.equal(recorder.shown(),'[2, 5]\n');
});

test('a question stops the recording, and the answer continues it from the same step',async()=>{
  const engine=pretended({asks:true}),recorder=await open(engine);
  await recorder.step();assert.equal(await recorder.step(),'ingresso');assert.equal(await recorder.step(),'ingresso');
  await recorder.type('3\n');
  assert.equal(recorder.machine.steps,2);assert.equal(recorder.machine.status,'pronto');assert.equal(engine.calls.at(-1).input,'3\n');
  assert.equal(await recorder.step(),'pronto');assert.equal(recorder.machine.steps,3);
});

test('breakpoints stop on the next line with a statement, and a long program is recorded again further on',async()=>{
  const engine=pretended({limit:4}),recorder=await open(engine);
  recorder.breakpoints=[['programma.py',3]];
  assert.equal(await recorder.resume({fresh:true}),'pausa');assert.equal(recorder.machine.instruction.line,3);
  recorder.breakpoints=[];
  while(recorder.machine.steps<4)await recorder.step();
  assert.equal(engine.calls.length,1);assert.equal(await recorder.step(),'pronto');assert.equal(engine.calls.length,2);assert.equal(recorder.machine.steps,5);
  assert.equal(recorder.back(),true);assert.equal(recorder.machine.steps,4);
  assert.equal(await recorder.resume(),'finito');
});
