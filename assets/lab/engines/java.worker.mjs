// Java: javac and TeaVM, both compiled to WebAssembly, turn the sources into a program for the browser.
import {serve,asset,progress,Output,Tape,NeedInput,OutputLimit} from './worker-host.mjs';
import {loadJava,loadDeobfuscator} from './java-runtime.mjs';
import {transformArchive,transformClass,declareClass} from './java-classfile.mjs';
import {SUPPORT_FILES,ON_REQUEST,ADDED,launcher} from './java-support.mjs';
import {trap} from './trap.mjs';

// The program has reached its end, or System.exit.
class Finished extends Error{}
const decoder=new TextDecoder(),encoder=new TextEncoder();
const signed=bytes=>new Int8Array(bytes.buffer,bytes.byteOffset,bytes.byteLength);
const OWN=/^Lab(?:Runtime|Random|Input|Scanner|Files?|Main|Math|Format|Console|OutputStreamWriter|PrintWriter|StringJoiner|\w+Exception)\b/;
const HIDDEN=/^\s*at (?:Lab(?:Runtime|Random|Input|Scanner|Files?|Main|Math|Format|Console|OutputStreamWriter|PrintWriter)\b|org\.teavm\.)/;
Error.stackTraceLimit=60; // the frames of the library come before the line of the student
let compiler,deobfuscate,module,sdk,library,diagnostics=[];
// Declarations that javac needs for methods of Java that TeaVM does not have: the calls go to the classes
// of java-support.mjs. 0x0109: public static native; 0x0101: public native.
const DECLARED={
  'java/lang/System.class':[{access:0x0109,name:'exit',type:'(I)V'}],
  'java/lang/Long.class':[{access:0x0109,name:'hashCode',type:'(J)I'}],
  'java/lang/Character.class':[{access:0x0109,name:'toString',type:'(I)Ljava/lang/String;'}],
  'java/io/PrintStream.class':[{access:0x0101,name:'println',type:'([C)V'}],
  'java/io/PrintWriter.class':[{access:0x0101,name:'<init>',type:'(Ljava/lang/String;)V'},{access:0x0101,name:'<init>',type:'(Ljava/io/File;)V'}],
};

// The source with spaces in place of comments and texts, at the same positions.
const onlyCode=text=>text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,part=>part.replace(/[^\n]/g,' '));
// The main method the program starts from: how to call it and, when it is written without a class around it
// as Java 25 allows, the class to add. Comments and strings do not count.
function entryPoint(sources,entry){
  const found=[];
  for(const [path,text] of sources){
    const code=onlyCode(text);
    for(const main of code.matchAll(/\bvoid\s+main\s*\(([^()]*)\)/g)){
      const before=code.slice(0,main.index),modifiers=/[^;{}]*$/.exec(before)[0],owners=[];
      if(/\bprivate\b/.test(modifiers))continue;
      // The types whose braces are still open at that point, from the outside in.
      let last='';
      for(const [mark,,name] of before.matchAll(/[{};]|\b(class|record|enum|interface)\s+([A-Za-z_$][\w$]*)/g)){
        if(name)last=name;else if(mark==='{'){owners.push(last);last='';}else if(mark==='}')owners.pop();else last='';
      }
      if(owners.length>1)continue;
      const isStatic=/\bstatic\b/.test(modifiers),given=/\S/.test(main[1]);
      found.push({path,isStatic,given,owner:owners[0],pack:/\bpackage\s+([\w.]+)\s*;/.exec(code)?.[1],code,rank:(path===entry?4:0)+(isStatic?2:0)+(given?1:0)});
    }
  }
  const main=found.sort((a,b)=>b.rank-a.rank)[0];
  if(!main)return null;
  const name=main.owner??main.path.split('/').at(-1).replace(/\.java$/i,''),full=[main.pack,name].filter(Boolean).join('.');
  const wrap=main.owner?null:{path:main.path,name,at:[...main.code.matchAll(/^[ \t]*import\s[^;]*;/gm)].reduce((end,item)=>Math.max(end,item.index+item[0].length),0)};
  return {call:(main.isStatic?full:`new ${full}()`)+`.main(${main.given?'args':''})`,wrap};
}
// Without a class around them, methods and variables belong to a class with the name of the file, and the
// most common packages are already imported. The added text stays on one line, so the lines do not move.
const IMPORTS=['util','io','math','util.function','util.stream','nio.file'].map(name=>`import java.${name}.*;`).join('');
let shift=null;
function wrapped(path,text,wrap){
  if(wrap?.path!==path)return text;
  const added=`${IMPORTS}final class ${wrap.name} {`;
  shift={file:path.split('/').at(-1),line:text.slice(0,wrap.at).split('\n').length,from:wrap.at-text.lastIndexOf('\n',wrap.at-1),by:added.length};
  return text.slice(0,wrap.at)+added+text.slice(wrap.at)+'\n}';
}
// TeaVM cannot generate code for an array variable that only ever holds null, the usual example of a
// null reference: there the null comes from a method, which leaves the type of the variable in the class.
const NULL_ARRAY=/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|\b([A-Za-z_$][\w$.]*(?:<[^<>;{}()]*>)?(?:\s*\[\s*\])+)(\s+[A-Za-z_$][\w$]*\s*=\s*)null\b/g;
const typedNulls=text=>text.replace(NULL_ARRAY,(all,type,name)=>type?`${type}${name}(${type})LabRuntime.none()`:all);
// The same source with the divisors written as a constant, or as a name, taken from a method.
function withoutConstants(text){
  let out='',from=0;
  for(const item of onlyCode(text).matchAll(/[/%]\s*(-?\s*(?:\d[\d_]*[lL]?|[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*))(?![\w$.]|\s*[([])/g)){
    const at=item.index+item[0].length-item[1].length;
    out+=text.slice(from,at)+'LabRuntime.divisor('+item[1]+')';from=at+item[1].length;
  }
  return out+text.slice(from);
}
function report(sources){
  return diagnostics.filter(d=>!OWN.test(d.file.split('/').at(-1))).map(d=>{
    const file=[...sources.keys()].find(path=>path.split('/').at(-1)===d.file)??d.file,line=sources.get(file)?.split('\n')[d.line-1];
    if(shift&&d.file===shift.file&&d.line===shift.line&&d.column>=shift.from+shift.by)d.column-=shift.by;
    return `${file}:${d.line}: ${d.severity}: ${d.message}`+(line===undefined?'':'\n'+line+(d.column>0?'\n'+' '.repeat(d.column-1)+'^':''));
  }).join('\n');
}
// Files of the program, in the form its library asks for: a first byte that says whether it went well.
function fileImports(files){
  const good=bytes=>{const out=new Uint8Array(bytes.length+1);out.set(bytes,1);return signed(out);},bad=message=>{const text=encoder.encode(message),out=new Uint8Array(text.length+1);out[0]=1;out.set(text,1);return signed(out);};
  const bytes=value=>value==null?new Uint8Array(0):new Uint8Array(value.buffer??value,value.byteOffset??0,value.byteLength).slice();
  const path=value=>decoder.decode(bytes(value)).replace(/^(?:\.\/|\/)+/,''),held=new Map(),folders=new Set();let next=0;
  const parent=name=>name.split('/').slice(0,-1).join('/'),keep=name=>{for(let at=parent(name);at;at=parent(at))folders.add(at);};
  for(const name of files.keys())keep(name);
  // The questions of LabFile, asked by opening a file that no project can contain.
  const answers={
    lista:()=>[...folders].map(name=>'0 '+name+'/').concat([...files].map(([name,data])=>data.length+' '+name)).join('\n'),
    togli:name=>files.delete(name)||folders.has(name)&&![...files.keys(),...folders].some(other=>other.startsWith(name+'/'))&&folders.delete(name)?'si':'no',
    crea:name=>!files.has(name)&&(!parent(name)||folders.has(parent(name)))&&folders.add(name)?'si':'no',
  };
  const hold=value=>{held.set(++next,value);return next;};
  const open=(name,mode)=>{
    const at=path(name),how=decoder.decode(bytes(mode))||'read',asked=/^\u0007(\w+) ?(.*)$/.exec(at);
    if(asked)return good(encoder.encode(answers[asked[1]]?.(asked[2])??''));
    return files.has(at)?good(files.get(at)):how==='read'?bad('File not found: '+at):good(new Uint8Array(0));};
  const save=(name,data)=>{keep(path(name));files.set(path(name),bytes(data));return good(new Uint8Array(0));};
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

async function prepareCompiler(){
  compiler=(await loadJava(module)).exports.createCompiler();
  compiler.setSdk(sdk);compiler.setTeaVMClasslib(library);
  compiler.onDiagnostic(d=>{
    const read=name=>{try{const value=d[name];return typeof value==='bigint'?Number(value):value;}catch{return undefined;}};
    if(diagnostics.length<100)diagnostics.push({severity:String(read('severity')??'error'),file:String(read('fileName')??''),line:Number(read('lineNumber'))||0,column:Number(read('columnNumber'))||0,message:String(read('message')??'')});
  });
}
function build(sources,entry,change=text=>text){
  diagnostics=[];shift=null;
  const main=entryPoint(sources,entry),all=[...sources.values()].join('\n');
  compiler.clearSourceFiles();compiler.clearOutputFiles();
  // The compiler compares the name of a public class with the whole path: it gets the last part only.
  for(const [path,text] of sources)compiler.addSourceFile(path.split('/').at(-1),wrapped(path,change(typedNulls(text)),main?.wrap));
  for(const [path,text] of Object.entries(SUPPORT_FILES))compiler.addSourceFile(path,text);
  for(const [path,[mention,text]] of Object.entries(ON_REQUEST))if(mention.test(all)&&!sources.has(path))compiler.addSourceFile(path,text);
  if(main)compiler.addSourceFile('LabMain.java',launcher(main.call));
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
    const [wasm,declarations,classes,tool]=await Promise.all([asset('java/compiler.wasm','il compilatore'),asset('java/compile-classlib-teavm.bin'),asset('java/runtime-classlib-teavm.bin','la libreria standard'),asset('java/compiler.wasm-deobfuscator.wasm')]);
    progress('Preparazione del compilatore');
    const extended=(name,bytes)=>DECLARED[name]?transformClass(bytes,{instrument:false,addMethods:DECLARED[name]}):null;
    sdk=signed(await transformArchive(declarations,extended,Object.values(ADDED).map(([name,...rest])=>[name+'.class',declareClass(name,...rest)])));library=signed(classes);
    try{module=(await loadJava(wasm)).module;await prepareCompiler();}
    catch(error){throw error instanceof WebAssembly.CompileError?Error('Questo browser non sa eseguire il compilatore Java: serve una versione recente (Chrome 119, Firefox 120, Safari 18.2 o successive).'):error;}
    deobfuscate=await loadDeobfuscator(tool);
    return {version:'Java 25 · TeaVM 0.14.1'};
  },
  async run({files,entry,input='',closed=false,tape:recorded,build:ready,keep=false}){
    const tape=new Tape(recorded),started=performance.now();
    let wasm=ready,messages='';
    if(!wasm){
      progress('Compilazione');
      let built;
      if(!compiler)await prepareCompiler();
      const sources=new Map(files.filter(([path])=>/\.java$/i.test(path)).map(([path,bytes])=>[path,decoder.decode(bytes)]));
      try{
        try{built=build(sources,entry);}
        catch(e){
          if(!/divide|unrepresentable|integer overflow/.test(String(e?.message)))throw e;
          await prepareCompiler();built=build(sources,entry,withoutConstants);
        }
      }
      // A compiler stopped halfway keeps traces of the program: the next one gets a new compiler.
      catch(e){compiler=null;built={messages:'Il compilatore del laboratorio non riesce a tradurre questo programma, che in un ambiente Java completo potrebbe essere corretto. Prova a semplificare l’ultima parte modificata.\n'+String(e?.message??e).slice(0,400)};}
      messages=built.messages;
      if(!built.wasm)return {status:'compile',messages,milliseconds:performance.now()-started};
      wasm=built.wasm;
    }
    progress('In esecuzione');
    const compiled=performance.now(),bytes=encoder.encode(input),output=new Output(),project=new Map(files),before=new Map(project);
    let at=0,status='ok',error='',exit=0,stopped=null,uncaught=false,failure=null;
    const pieces={out:'',err:''};
    // Characters come one at a time; lines of the stack trace that belong to the laboratory are dropped.
    // A line without its end goes out before the other stream writes, so that the order is the one seen.
    const put=(stream,c)=>{
      if(stopped)trap();
      const other=stream==='out'?'err':'out';if(pieces[other])release(other);
      pieces[stream]+=String.fromCharCode(c);
      if(c===10||pieces[stream].length>=2048)release(stream);
      if(stopped)trap();
    };
    function release(stream){
      let text=pieces[stream];pieces[stream]='';
      if(stream==='err'){
        text=text.replace(/\u0003(\d+|!)\u0003\n?/,(all,code)=>{uncaught=code==='!';exit=uncaught?1:Number(code)&255;stopped??=new Finished();return '';});
        if(HIDDEN.test(text))return;
        text=text.replace(/\bLab(StringJoiner|\w+Exception)\b/g,'java.util.$1');
      }
      try{output.text(stream,text);}catch(e){stopped=e;}
    }
    const flush=()=>{for(const stream of ['out','err'])if(pieces[stream]&&!(stopped instanceof OutputLimit))release(stream);output.flush();};
    const program=await loadJava(wasm,{deobfuscate,files:fileImports(project),clock:()=>tape.now(),
      replaying:()=>tape.replaying,resume:action=>{try{action();}catch(e){failure??=e;}},random:()=>{const b=tape.fill(new Uint8Array(7));return ((b[0]&31)*2**48+b[1]*2**40+b[2]*2**32+b[3]*2**24+b[4]*2**16+b[5]*2**8+b[6])/2**53;},
      console:{
        read:()=>{if(stopped)trap();if(at<bytes.length)return bytes[at++];if(closed)return -1;stopped=new NeedInput();return trap();},
        out:c=>put('out',c),err:c=>put('err',c),
      }});
    fileImports.complete=(id,handle)=>queueMicrotask(()=>{try{program.instance.exports.teavm_file_open_complete?.(id,handle);}catch(e){failure??=e;}});
    try{
      let done=false;
      program.exports.main([],failure=>{done=true;if(failure)error=String(failure.message??failure);});
      while(!done&&!stopped&&!failure&&!program.instance.exports.teavm_stopped?.())await new Promise(resolve=>setTimeout(resolve,0));
      if(failure)throw failure;
    }catch(e){if(!stopped)error=String(e?.message??e)||'errore';}
    // A stop of WebAssembly itself is told in the words of Java.
    const known=[[/null pointer/,'NullPointerException'],[/stack size|recursion/i,'StackOverflowError'],[/out of bounds/,'ArrayIndexOutOfBoundsException'],[/requested new array/,'OutOfMemoryError'],[/illegal cast/,'ClassCastException'],[/divide by zero/,'ArithmeticException: / by zero']].find(([pattern])=>pattern.test(error));
    if(known&&!stopped){pieces.err+='Exception in thread "main" java.lang.'+known[1]+'\n';error='';exit=1;uncaught=true;}
    flush();
    if(stopped instanceof NeedInput)return {status:'input',exit:0,error:'',messages,tape:tape.saved(),build:wasm,changed:[],removed:[]};
    if(stopped instanceof OutputLimit){status='limit';error=stopped.message;}
    else if(error){status='error';exit=1;}
    else if(uncaught)status='error';
    return {status,exit,error,messages,build:keep?wasm:undefined,changed:[...project].filter(([path,data])=>before.get(path)!==data),removed:[...before.keys()].filter(path=>!project.has(path)),compileMilliseconds:compiled-started,milliseconds:performance.now()-compiled};
  },
});
