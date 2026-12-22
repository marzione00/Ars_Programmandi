// C++: Clang and its linker, compiled to WebAssembly, build a program that runs on the WASI layer.
import {serve,asset,route,vendor,progress,Output,Tape,NeedInput,OutputLimit} from './worker-host.mjs';
import {Wasi} from './wasi.mjs';
import {FLAGS} from './cpp-flags.mjs';
import {bare} from '../highlight.mjs';

const FILES={'llvm.core.wasm':'il compilatore','llvm.core2.wasm':'','llvm.core3.wasm':'','llvm.core4.wasm':'','llvm-resources.tar':'la libreria standard'};
for(const [name,label] of Object.entries(FILES))route('clang/'+name,async()=>{
  const bytes=await asset('clang/'+name+'.gz',label);
  return new Response(bytes,{headers:{'content-type':name.endsWith('.wasm')?'application/wasm':'application/octet-stream','content-length':String(bytes.length)}});
});
const SOURCE=/\.(?:cpp|cc|cxx)$/i,HEADER=/\.(?:h|hpp|hh|inl)$/i;
// Names that only the prepared headers bring in: with one of these messages the program is compiled
// again reading its own #include lines, so that the answer is the one of an ordinary compiler.
const DOUBTFUL=/ambiguous|redefinition of|conflicting types|different kind of symbol|note: (?:previous|candidate|declared|target)[^\n]*|\/usr\/include/,CLEAR=/error: (?:unknown type name|no template named|use of undeclared identifier) '[^\n]*did you mean 'std::/;
const decoder=new TextDecoder();
let clang,library;

async function compile(files,sources,prepared){
  let messages='';
  const input={...files,lab:library};
  try{
    const built=await clang(['clang++',...sources.map(path=>path.startsWith('-')?'./'+path:path),'-o','programma.wasm',...FLAGS,'-Wall','-Wextra','-Wno-deprecated-declarations','-ferror-limit=6','-Llab','lab/lab-runtime.o','-Wl,--wrap=__main_void','-Wl,-z,stack-size=1048576','-Wl,--stack-first',...(prepared?['-include-pch','lab/lab.pch']:[])],input,
      {stderr:bytes=>{if(bytes)messages+=decoder.decode(bytes);},fetchProgress:()=>{}});
    return {wasm:built['programma.wasm'],messages};
  }catch(error){if(error.code===undefined)throw error;return {wasm:null,messages};}
}
// The sources of the project as the compiler expects them: folders inside folders.
function tree(files){
  const out={};
  for(const [path,bytes] of files){
    if(!SOURCE.test(path)&&!HEADER.test(path))continue;
    const parts=path.split('/');let at=out;
    for(const part of parts.slice(0,-1))at=at[part]??={};
    at[parts.at(-1)]=bytes;
  }
  return out;
}

serve({
  async start(){
    if(typeof DecompressionStream!=='function')throw Error('Questo browser non sa leggere i file compressi del compilatore. Aggiornalo per usare C++.');
    const [{runClang},...parts]=await Promise.all([import(vendor('clang/bundle.js')),...['libc++.a','libc++abi.a','lab-runtime.o'].map(name=>asset('clang/'+name+'.gz')),asset('clang/lab.pch.gz','le intestazioni'),asset('clang/lab.h')]);
    clang=runClang;
    library={'libc++.a':parts[0],'libc++abi.a':parts[1],'lab-runtime.o':parts[2],'lab.pch':parts[3],'lab.h':parts[4]};
    progress('Preparazione del compilatore');
    const first=await compile({'prova.cpp':'int main(){}'},['prova.cpp'],false);
    if(!first.wasm)throw Error('Il compilatore non ha superato la prova iniziale. '+first.messages.slice(0,300));
    return {version:'Clang 22 · C++23'};
  },
  async run({files,entry,input='',closed=false,tape:recorded,build,keep=false,only}){
    const tape=new Tape(recorded),output=new Output(),started=performance.now();
    // Every source of the project is compiled, unless two of them define main: then only the open one.
    let wasm=build,messages='';
    if(!wasm){
      progress('Compilazione');
      const list=[...files].map(([path])=>path).filter(path=>SOURCE.test(path)),text=path=>bare(decoder.decode(files.find(([p])=>p===path)[1]),'cpp');
      const mains=list.filter(path=>/\bmain\s*\(/.test(text(path)));
      const sources=only??(mains.length>1?list.filter(path=>path===entry||!mains.includes(path)):list);
      let result=await compile(tree(files),sources,true);
      if(!result.wasm&&DOUBTFUL.test(result.messages)&&!CLEAR.test(result.messages))result=await compile(tree(files),sources,false);
      messages=result.messages;
      // Without main the linker says nothing and the program stops at once.
      if(result.wasm&&!mains.length&&!list.some(path=>/\bmain\b/.test(text(path)))){result.wasm=null;messages='Manca la funzione da cui comincia il programma: int main().\n'+messages;}
      if(!result.wasm)return {status:'compile',messages,milliseconds:performance.now()-started};
      wasm=result.wasm;
    }
    progress('In esecuzione');
    const compiled=performance.now(),bytes=new TextEncoder().encode(input);let at=0;
    const project=new Map(files.map(([path,data])=>[path,data])),before=new Map(project);
    const wasi=new Wasi({files:project,args:[entry.replace(/\.\w+$/,'')],tape,write:(stream,part)=>output.bytes(stream,part),
      read:max=>{
        if(at>=bytes.length){if(closed)return new Uint8Array(0);throw new NeedInput();}
        const line=bytes.indexOf(10,at),end=Math.min(at+max,line<0?bytes.length:line+1),part=bytes.subarray(at,end);at=end;return part;
      }});
    let status='ok',exit=0,error='';
    try{exit=await wasi.run(await WebAssembly.compile(wasm));if(exit===134)status='error';}
    catch(e){
      if(e instanceof NeedInput)status='input';
      else if(e instanceof OutputLimit||e instanceof WebAssembly.RuntimeError||e instanceof RangeError||e instanceof WebAssembly.Exception){status=e instanceof OutputLimit?'limit':'error';exit=139;error=e.message==='unreachable'?'Il programma ha interrotto se stesso, con abort() o con una condizione assert falsa.':e.message;}
      else throw e;
    }finally{output.flush();}
    const changed=[...project].filter(([path,data])=>before.get(path)!==data),removed=[...before.keys()].filter(path=>!project.has(path));
    return {status,exit,error,messages,tape:status==='input'?tape.saved():undefined,build:status==='input'||keep?wasm:undefined,changed:status==='input'?[]:changed,removed:status==='input'?[]:removed,compileMilliseconds:compiled-started,milliseconds:performance.now()-compiled};
  },
});
