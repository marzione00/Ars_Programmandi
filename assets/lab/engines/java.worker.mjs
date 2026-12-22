// Java: javac and TeaVM, both compiled to WebAssembly, turn the sources into a program for the browser.
import {serve,asset,progress,Output,Tape,NeedInput,OutputLimit} from './worker-host.mjs';
import {loadJava,loadDeobfuscator} from './java-runtime.mjs';
import {transformArchive,transformClass} from './java-classfile.mjs';
import {SUPPORT_FILES,launcher} from './java-support.mjs';

const decoder=new TextDecoder(),encoder=new TextEncoder();
const signed=bytes=>new Int8Array(bytes.buffer,bytes.byteOffset,bytes.byteLength);
const OWN=/^Lab(?:Runtime|Random|Input|Scanner|Files|Main)\b/;
const HIDDEN=/^\s*at (?:Lab(?:Runtime|Random|Input|Scanner|Files|Main)\b|org\.teavm\.)/;
let compiler,deobfuscate,diagnostics=[];

// The class with main, with its package. Comments and strings do not count.
function mainClass(sources,entry){
  const ordered=[...sources].sort(([a],[b])=>(b===entry)-(a===entry));
  for(const [,text] of ordered){
    const code=text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"/g,' ');
    const at=code.search(/\bpublic\s+static\s+(?:final\s+)?void\s+main\s*\(/);
    if(at<0)continue;
    const owner=[...code.slice(0,at).matchAll(/\b(?:class|record|enum|interface)\s+([A-Za-z_$][\w$]*)/g)].at(-1);
    const top=/\bpublic\s+(?:final\s+|abstract\s+)*(?:class|record|enum|interface)\s+([A-Za-z_$][\w$]*)/.exec(code)?.[1]??owner?.[1];
    if(top)return [/\bpackage\s+([\w.]+)\s*;/.exec(code)?.[1],top].filter(Boolean).join('.');
  }
  return '';
}
// TeaVM cannot generate code for an array variable that only ever holds null, the usual example of a
// null reference: there the null comes from a method, which leaves the type of the variable in the class.
const NULL_ARRAY=/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"""[\\s\\S]*?"""|"(?:\\.|[^"\\\n])*"|\b([A-Za-z_$][\w$.]*(?:<[^<>;{}()]*>)?(?:\s*\[\s*\])+)(\s+[A-Za-z_$][\w$]*\s*=\s*)null\b/g;
const typedNulls=text=>text.replace(NULL_ARRAY,(all,type,name)=>type?`${type}${name}(${type})LabRuntime.none()`:all);
function report(sources){
  return diagnostics.filter(d=>!OWN.test(d.file.split('/').at(-1))).map(d=>{
    const file=[...sources.keys()].find(path=>path.split('/').at(-1)===d.file)??d.file,line=sources.get(file)?.split('\n')[d.line-1];
    return `${file}:${d.line}: ${d.severity}: ${d.message}`+(line===undefined?'':'\n'+line+(d.column>0?'\n'+' '.repeat(d.column-1)+'^':''));
  }).join('\n');
}
// Files of the program, in the form its library asks for: a first byte that says whether it went well.
function fileImports(files){
  const good=bytes=>{const out=new Uint8Array(bytes.length+1);out.set(bytes,1);return signed(out);},bad=message=>{const text=encoder.encode(message),out=new Uint8Array(text.length+1);out[0]=1;out.set(text,1);return signed(out);};
  const bytes=value=>value==null?new Uint8Array(0):new Uint8Array(value.buffer??value,value.byteOffset??0,value.byteLength).slice();
  const path=value=>decoder.decode(bytes(value)).replace(/^(?:\.\/|\/)+/,''),held=new Map();let next=0;
  const hold=value=>{held.set(++next,value);return next;};
  const open=(name,mode)=>{const at=path(name),how=decoder.decode(bytes(mode))||'read';return files.has(at)?good(files.get(at)):how==='read'?bad('File not found: '+at):good(new Uint8Array(0));};
  const save=(name,data)=>{files.set(path(name),bytes(data));return good(new Uint8Array(0));};
  return {
    loadFileSystem:()=>null,saveFileSystem(){},setActiveProgram(){},errorResult:bad,
    storeOperationBytes:value=>hold(signed(bytes(value))),operationBytes:value=>typeof value==='number'?held.get(value):signed(bytes(value)),
    operationByteLength:id=>held.get(id)?.length??0,operationByteAt:(id,i)=>held.get(id)?.[i]??0,releaseOperationBytes:id=>{held.delete(id);},
    open,openAsyncStart:(id,name,mode)=>{fileImports.complete?.(id,hold(open(name,mode)));},
    write:save,writeSync:(name,data)=>hold(save(name,data)),
    close:(name,mode,data)=>data==null?good(new Uint8Array(0)):save(name,data),closeSync:(name,mode,data)=>hold(data==null?good(new Uint8Array(0)):save(name,data)),
    loadImageAsyncStart:id=>fileImports.complete?.(id,hold(bad('non disponibile'))),loadFontAsyncStart:id=>fileImports.complete?.(id,hold(bad('non disponibile'))),
  };
}

function build(sources,entry){
  diagnostics=[];
  const main=mainClass(sources,entry);
  compiler.clearSourceFiles();compiler.clearOutputFiles();
  // The compiler compares the name of a public class with the whole path: it gets the last part only.
  for(const [path,text] of sources)compiler.addSourceFile(path.split('/').at(-1),typedNulls(text));
  for(const [path,text] of Object.entries(SUPPORT_FILES))compiler.addSourceFile(path,text);
  if(main)compiler.addSourceFile('LabMain.java',launcher(main));
  if(!compiler.compile())return {messages:report(sources)||'La compilazione non è riuscita.\n'+diagnostics.map(d=>d.file+':'+d.line+': '+d.message).join('\n')};
  if(!main)return {messages:'Manca il metodo da cui comincia il programma: public static void main(String[] args).'};
  const messages=report(sources);
  for(const name of Array.from(compiler.listOutputFiles())){
    if(!name.endsWith('.class')||OWN.test(name))continue;
    compiler.addOutputClassFile(name,signed(transformClass(new Uint8Array(compiler.getOutputFile(name)))));
  }
  diagnostics=[];
  if(!compiler.generateWebAssembly({outputName:'app',mainClass:'LabMain',optimizationLevel:'SIMPLE'}))return {messages:report(sources)||diagnostics.map(d=>d.message).join('\n')||'Il programma usa una parte di Java che il laboratorio non ha.'};
  const wasm=new Uint8Array(compiler.getWebAssemblyOutputFile('app.wasm'));
  if(!WebAssembly.validate(wasm,{builtins:['js-string']}))throw Error('Il modulo generato non è valido.');
  return {wasm,messages};
}

serve({
  async start(){
    const [wasm,sdk,library,tool]=await Promise.all([asset('java/compiler.wasm','il compilatore'),asset('java/compile-classlib-teavm.bin'),asset('java/runtime-classlib-teavm.bin','la libreria standard'),asset('java/compiler.wasm-deobfuscator.wasm')]);
    progress('Preparazione del compilatore');
    try{compiler=(await loadJava(wasm)).exports.createCompiler();}
    catch(error){throw error instanceof WebAssembly.CompileError?Error('Questo browser non sa eseguire il compilatore Java: serve una versione recente (Chrome 119, Firefox 120, Safari 18.2 o successive).'):error;}
    // TeaVM has no System.exit: the declaration is added for javac, the call goes to LabRuntime.
    const withExit=(name,bytes)=>name==='java/lang/System.class'?transformClass(bytes,{instrument:false,addMethods:[{access:0x0109,name:'exit',type:'(I)V'}]}):null;
    compiler.setSdk(signed(await transformArchive(sdk,withExit)));
    compiler.setTeaVMClasslib(signed(library));
    compiler.onDiagnostic(d=>{
      const read=name=>{try{const value=d[name];return typeof value==='bigint'?Number(value):value;}catch{return undefined;}};
      if(diagnostics.length<100)diagnostics.push({severity:String(read('severity')??'error'),file:String(read('fileName')??''),line:Number(read('lineNumber'))||0,column:Number(read('columnNumber'))||0,message:String(read('message')??'')});
    });
    deobfuscate=await loadDeobfuscator(tool);
    return {version:'Java 25 · TeaVM 0.14.1'};
  },
  async run({files,entry,input='',closed=false,tape:recorded,build:ready,keep=false}){
    const tape=new Tape(recorded),started=performance.now();
    let wasm=ready,messages='';
    if(!wasm){
      progress('Compilazione');
      let built;
      try{built=build(new Map(files.filter(([path])=>/\.java$/i.test(path)).map(([path,bytes])=>[path,decoder.decode(bytes)])),entry);}
      catch(e){built={messages:'Il compilatore del laboratorio non riesce a tradurre questo programma, che in un ambiente Java completo potrebbe essere corretto. Prova a semplificare l’ultima parte modificata.\n'+String(e?.message??e).slice(0,400)};}
      messages=built.messages;
      if(!built.wasm)return {status:'compile',messages,milliseconds:performance.now()-started};
      wasm=built.wasm;
    }
    progress('In esecuzione');
    const compiled=performance.now(),bytes=encoder.encode(input),output=new Output(),project=new Map(files),before=new Map(project);
    let at=0,status='ok',error='',exit=0,stopped=null,errors='',tail='';
    const pieces={out:'',err:''};
    // Characters come one at a time; lines of the stack trace that belong to the laboratory are dropped.
    const put=(stream,c)=>{
      if(stopped)throw stopped;
      pieces[stream]+=String.fromCharCode(c);
      if(c!==10&&pieces[stream].length<2048)return;
      release(stream);
    };
    function release(stream){
      let text=pieces[stream];pieces[stream]='';
      if(stream==='err'){text=text.replace(/\u0003(\d+)\u0003/,(all,code)=>{exit=Number(code)&255;errors='fine';return '';});if(HIDDEN.test(text))return;}
      try{output.text(stream,text);}catch(e){stopped=e;throw e;}
    }
    const flush=()=>{for(const stream of ['out','err'])if(pieces[stream]&&!(stopped instanceof OutputLimit))release(stream);output.flush();};
    const program=await loadJava(wasm,{deobfuscate,files:fileImports(project),clock:()=>tape.now(),
      random:()=>{const b=tape.fill(new Uint8Array(7));return ((b[0]&31)*2**48+b[1]*2**40+b[2]*2**32+b[3]*2**24+b[4]*2**16+b[5]*2**8+b[6])/2**53;},
      console:{
        read:()=>{if(stopped)throw stopped;if(at<bytes.length)return bytes[at++];if(closed)return -1;stopped=new NeedInput();throw stopped;},
        out:c=>put('out',c),err:c=>put('err',c),
      }});
    fileImports.complete=(id,handle)=>queueMicrotask(()=>program.instance.exports.teavm_file_open_complete?.(id,handle));
    try{
      let done=false;
      program.exports.main([],failure=>{done=true;if(failure)error=String(failure.message??failure);});
      while(!done&&!stopped&&!program.instance.exports.teavm_stopped?.())await new Promise(resolve=>setTimeout(resolve,0));
    }catch(e){if(!stopped)error=String(e?.message??e)||'errore';}
    // A stop of WebAssembly itself is told in the words of Java.
    const known=[[/null pointer/,'NullPointerException'],[/stack size|recursion/i,'StackOverflowError'],[/out of bounds/,'ArrayIndexOutOfBoundsException'],[/requested new array/,'OutOfMemoryError']].find(([pattern])=>pattern.test(error));
    if(known&&!stopped){pieces.err+='Exception in thread "main" java.lang.'+known[1]+'\n';error='';exit=1;errors='fine';}
    flush();
    if(stopped instanceof NeedInput)return {status:'input',exit:0,error:'',messages,tape:tape.saved(),build:wasm,changed:[],removed:[]};
    if(stopped instanceof OutputLimit){status='limit';error=stopped.message;}
    else if(error){status='error';exit=1;}
    else if(errors&&exit)status=exit===1?'error':'ok';
    return {status,exit,error,messages,build:keep?wasm:undefined,changed:[...project].filter(([path,data])=>before.get(path)!==data),removed:[...before.keys()].filter(path=>!project.has(path)),compileMilliseconds:compiled-started,milliseconds:performance.now()-compiled};
  },
});
