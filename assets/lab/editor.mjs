// The code editor: an ordinary text area, readable by every assistive tool, with a coloured copy behind it.
import {el} from './dom.mjs';
import {highlight} from './highlight.mjs';
import {indentLines} from '../editing.mjs';
import {MAX_TEXT} from './project.mjs';

const PAIRS={'(':')','[':']','{':'}','"':'"',"'":"'"};
export class Editor{
  // options: language, change(), run(), toggle(line) for the breakpoints
  constructor(host,options){
    Object.assign(this,options);this.leaving=false;this.marks={error:new Set(),stop:new Set(),current:0};
    this.numbers=el('pre',{class:'numbers','aria-hidden':'true'});
    this.layer=el('div',{class:'marks','aria-hidden':'true'});
    this.paint=el('pre',{class:'paint','aria-hidden':'true'});
    this.area=el('textarea',{id:'editor',class:'typed',spellcheck:false,autocapitalize:'off',autocomplete:'off',autocorrect:'off',wrap:'off',maxLength:MAX_TEXT,'aria-label':'Codice','aria-describedby':'editor-keys'});
    host.replaceChildren(this.numbers,el('div',{class:'stack'},this.layer,this.paint,this.area));
    this.area.addEventListener('input',()=>{this.marks.error.clear();this.draw();this.change();});
    this.area.addEventListener('scroll',()=>this.follow());
    this.area.addEventListener('keydown',event=>this.key(event));
    this.area.addEventListener('blur',()=>{this.leaving=false;});
    for(const type of ['keyup','click','select','focus'])this.area.addEventListener(type,()=>this.moved?.(this.position()));
    if(this.toggle)this.numbers.addEventListener('click',event=>{const line=Math.floor((event.clientY-this.numbers.getBoundingClientRect().top+this.numbers.scrollTop-this.padding)/this.lineHeight)+1;if(line>=1&&line<=this.lines)this.toggle(line);});
  }
  get value(){return this.area.value;}
  get lines(){return this.value.split('\n').length;}
  get lineHeight(){return parseFloat(getComputedStyle(this.area).lineHeight)||24;}
  get padding(){return parseFloat(getComputedStyle(this.area).paddingTop)||0;}
  open(text,grammar,label){this.grammar=grammar;this.area.value=text;this.area.setAttribute('aria-label','Codice · '+label);this.area.setSelectionRange(0,0);this.area.scrollTop=this.area.scrollLeft=0;this.marks={error:new Set(),stop:new Set(),current:0};this.draw();}
  position(){const before=this.value.slice(0,this.area.selectionStart).split('\n');return {line:before.length,column:before.at(-1).length+1};}
  draw(){
    const pieces=this.value.length>60000?[['',this.value]]:highlight(this.value,this.grammar);
    this.paint.replaceChildren(...pieces.map(([kind,text])=>kind?el('span',{class:'k-'+kind},text):text),'\n');
    this.numbers.textContent=Array.from({length:this.lines},(_,i)=>i+1).join('\n')+'\n';
    this.drawMarks();
  }
  drawMarks(){
    const rows=[];
    for(const line of this.marks.stop)rows.push(['stop',line]);
    for(const line of this.marks.error)rows.push(['error',line]);
    if(this.marks.current)rows.push(['current',this.marks.current]);
    this.layer.replaceChildren(...rows.filter(([,line])=>line<=this.lines).map(([kind,line])=>{const row=el('div',{class:'mark '+kind});row.style.top=this.padding+(line-1)*this.lineHeight+'px';return row;}));
    this.follow();
  }
  follow(){this.paint.scrollTop=this.area.scrollTop;this.paint.scrollLeft=this.area.scrollLeft;this.numbers.scrollTop=this.area.scrollTop;this.layer.style.transform=`translateY(${-this.area.scrollTop}px)`;}
  // Changes made by the editor stay in the undo history of the browser.
  type(text){
    this.area.focus();
    if(this.value.length-(this.area.selectionEnd-this.area.selectionStart)+text.length>MAX_TEXT)return;
    if(document.execCommand(text?'insertText':'delete',false,text))return;
    this.area.setRangeText(text,this.area.selectionStart,this.area.selectionEnd,'end');this.draw();this.change();
  }
  replaceAll(text){this.area.focus();this.area.select();this.type(text);}
  reveal(line,focus=true){
    const start=this.value.split('\n').slice(0,line-1).reduce((n,row)=>n+row.length+1,0),end=this.value.indexOf('\n',start);
    if(focus){this.area.focus({preventScroll:true});this.area.setSelectionRange(start,end<0?this.value.length:end);}
    const top=(line-1)*this.lineHeight;
    if(top<this.area.scrollTop||top+3*this.lineHeight>this.area.scrollTop+this.area.clientHeight)this.area.scrollTop=Math.max(0,top-3*this.lineHeight);
    this.follow();
  }
  shift(outdent){
    const {area}=this,change=indentLines(area.value,area.selectionStart,area.selectionEnd,outdent,this.language.indent);
    if(!change)return;
    area.setSelectionRange(change.from,change.to);this.type(change.text);area.setSelectionRange(change.start,change.end);
  }
  comment(){
    const {area}=this,mark=this.language.comment,from=area.value.lastIndexOf('\n',area.selectionStart-1)+1,end=area.value.indexOf('\n',Math.max(from,area.selectionEnd-(area.selectionEnd>area.selectionStart?1:0))),to=end<0?area.value.length:end;
    const rows=area.value.slice(from,to).split('\n'),filled=rows.filter(row=>row.trim()),all=filled.length>0&&filled.every(row=>row.trimStart().startsWith(mark.trim()));
    const text=rows.map(row=>!row.trim()?row:all?row.replace(new RegExp('^(\\s*)'+mark.trim().replace(/[/]/g,'\\/')+' ?'),'$1'):row.replace(/^(\s*)/,'$1'+mark)).join('\n');
    area.setSelectionRange(from,to);this.type(text);area.setSelectionRange(from,from+text.length);
  }
  key(event){
    if(event.isComposing||event.key==='Shift')return;
    const {area,language}=this,leaving=this.leaving,command=event.ctrlKey||event.metaKey;this.leaving=event.key==='Escape';
    if(event.key==='Tab'&&!leaving&&!command&&!event.altKey){
      event.preventDefault();
      if(event.shiftKey)this.shift(true);
      else if(area.value.slice(area.selectionStart,area.selectionEnd).includes('\n'))this.shift(false);
      else this.type(language.indent);
      return;
    }
    if(command&&event.key==='Enter'){event.preventDefault();this.run(event.shiftKey);return;}
    if(command&&event.key==='/'){event.preventDefault();this.comment();return;}
    if(command||event.altKey)return;
    const {selectionStart:start,selectionEnd:end,value}=area,line=value.slice(value.lastIndexOf('\n',start-1)+1,start);
    if(event.key==='Enter'){
      event.preventDefault();
      let space=/^\s*/.exec(line)[0];const opens=language.opens.test(line);
      if(!opens&&language.closes?.test(line))space=space.slice(0,Math.max(0,space.length-language.indent.length));
      if(opens&&language.braces&&value[end]==='}'){this.type('\n'+space+language.indent+'\n'+space);area.setSelectionRange(area.selectionStart-space.length-1,area.selectionStart-space.length-1);}
      else this.type('\n'+space+(opens?language.indent:''));
      return;
    }
    if(event.key==='Backspace'&&start===end&&line&&!line.trim()&&!line.includes('\t')){
      const width=line.length%language.indent.length||language.indent.length;
      if(width>1){event.preventDefault();area.setSelectionRange(start-width,start);this.type('');}
      return;
    }
    if(event.key==='}'&&language.braces&&start===end&&line.endsWith(language.indent)&&!line.trim()){event.preventDefault();area.setSelectionRange(start-language.indent.length,start);this.type('}');return;}
    const closing=Object.values(PAIRS).includes(event.key);
    if(!Object.hasOwn(PAIRS,event.key)&&!closing)return;
    if(start===end){
      // A mark after the text says whether the cursor is inside a string or a comment.
      const inside=value.length>60000?'':highlight(value.slice(0,start)+'\u0001',this.grammar).at(-1)[0];
      if(closing&&value[start]===event.key&&inside!=='comment'){event.preventDefault();area.setSelectionRange(start+1,start+1);return;}
      if(inside==='string'||inside==='comment'||!Object.hasOwn(PAIRS,event.key)||/[\w"']/.test(value[start]??'')||(event.key==='"'||event.key==="'")&&/\w/.test(value[start-1]??''))return;
    }
    if(!Object.hasOwn(PAIRS,event.key))return;
    event.preventDefault();this.type(event.key+value.slice(start,end)+PAIRS[event.key]);area.setSelectionRange(start+1,end+1);
  }
}
