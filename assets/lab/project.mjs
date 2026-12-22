// The files of a laboratory and the part of them that a program can see. No DOM here.
import {validPath,MAX_FILE,MAX_PROJECT} from '../core.mjs';
import {checkLocalFiles,checkedTree} from '../security.mjs';

export const MAX_TEXT=200000;
const encoder=new TextEncoder();
export const encode=text=>encoder.encode(text);
// The text of a file, or null when it is not text.
export function decode(bytes){
  if(bytes.length>MAX_TEXT*4)return null;
  try{const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);return text.includes('\0')||text.length>MAX_TEXT?null:text;}catch{return null;}
}

// Lessons and exercises live each in a folder of their own, lezioni/NAME/ and esercizi/NAME/, so that two
// programs with a class called Main never meet. Every other file belongs to the free project.
const UNIT=/^(?:lezioni|esercizi)\/[^/]+\//;
export const unitOf=path=>UNIT.exec(path)?.[0]??'';
export function unitFiles(files,path){
  const unit=unitOf(path);
  return [...files].filter(([name])=>unitOf(name)===unit).map(([name,bytes])=>[name.slice(unit.length),bytes]);
}

export class Project{
  constructor(value={}){
    this.files=checkLocalFiles((value.files??[]).map(([path,bytes])=>[path,bytes instanceof Uint8Array?bytes:new Uint8Array(bytes)]));
    this.open=(Array.isArray(value.open)?value.open:[]).filter((path,i,all)=>this.files.has(path)&&all.indexOf(path)===i).slice(0,20);
    this.active=this.open.includes(value.active)?value.active:this.open[0]??'';
    this.input=typeof value.input==='string'?value.input.slice(0,100000):'';
  }
  saved(){return {files:[...this.files],open:this.open,active:this.active,input:this.input};}
  // Adds or replaces a file. The whole tree stays valid: no path is both a file and a folder.
  write(path,bytes){
    const name=String(path).normalize('NFC').replace(/^\.\//,'');
    if(!validPath(name))throw Error('Nome del file non valido: '+String(path).slice(0,100)+'.');
    if(bytes.length>MAX_FILE)throw Error('Il file '+name+' supera 32 MiB.');
    const others=[...this.files].filter(([p])=>p!==name);
    if(others.reduce((n,[,b])=>n+b.length,bytes.length)>MAX_PROJECT)throw Error('I file del progetto superano 96 MiB.');
    if(others.some(([p])=>p.toLowerCase()===name.toLowerCase()))throw Error('Esiste già un file con questo nome, scritto con altre maiuscole.');
    checkedTree([...others.map(([p])=>p),name]);
    this.files.set(name,bytes);
    return name;
  }
  remove(path){this.files.delete(path);this.close(path);}
  show(path){if(!this.files.has(path))throw Error('File non trovato: '+path);if(!this.open.includes(path)){this.open.push(path);if(this.open.length>20)this.open.shift();}this.active=path;}
  close(path){const i=this.open.indexOf(path);if(i<0)return;this.open.splice(i,1);if(this.active===path)this.active=this.open[Math.min(i,this.open.length-1)]??'';}
  rename(from,to){
    const bytes=this.files.get(from);
    if(!bytes)throw Error('File non trovato: '+from);
    if(this.files.has(to))throw Error('Esiste già un file con questo nome.');
    this.files.delete(from);
    try{to=this.write(to,bytes);}catch(error){this.files.set(from,bytes);throw error;}
    this.open=this.open.map(p=>p===from?to:p);if(this.active===from)this.active=to;
    return to;
  }
  // Files a program wrote or deleted, seen from its folder.
  apply(unit,changed,removed){
    const refused=[];
    for(const [path,bytes] of changed)try{this.write(unit+path,bytes);}catch(error){refused.push(error.message);}
    for(const path of removed)this.remove(unit+path);
    return refused;
  }
}
