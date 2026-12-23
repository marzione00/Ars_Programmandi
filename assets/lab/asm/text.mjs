// The words of an assembly program and the values written in them, common to the assemblers of the
// laboratories.
export const TEXT=0x401000n,DATA=0x404000n;

const ESCAPES={n:10,t:9,r:13,0:0,a:7,b:8,f:12,v:11,e:27};
const utf8=new TextEncoder();
// Tokens of one line: strings are kept whole with their bytes; the comment is dropped. style: nasm, gas (the
// GNU assembler with Intel syntax) or arm (the GNU assembler for AArch64, where # comes before a number).
export function tokens(line,style='nasm'){
  const gnu=style!=='nasm',arm=style==='arm';
  if(arm)line=line.replace(/\/\*.*?\*\//g,' ').replace(/^\s*#.*/,'');
  const out=[];let i=0;
  while(i<line.length){
    const c=line[i];
    if(/\s/.test(c)){i++;continue;}
    if(c===';'){if(gnu){out.push({t:';'});i++;continue;}break;}
    if(gnu&&(c==='#'&&!arm||(c==='/'&&line[i+1]==='/')))break;
    if(c==='#'&&!arm)throw Error('In NASM i commenti cominciano con ; e non con #.');
    if(c==='"'||c==="'"||c==='`'){
      const escapes=c==='`'||gnu;let j=i+1;const bytes=[];
      for(;;){
        if(j>=line.length){if(gnu&&c==="'"&&j===i+2)break;throw Error('Virgolette non chiuse.');}
        if(line[j]===c)break;
        if(escapes&&line[j]==='\\'){
          const hex=/^x([0-9a-f]{1,2})/i.exec(line.slice(j+1)),octal=/^[0-7]{1,3}/.exec(line.slice(j+1));
          if(hex){bytes.push(parseInt(hex[1],16));j+=hex[0].length+1;}
          else if(octal){bytes.push(parseInt(octal[0],8)&255);j+=octal[0].length+1;}
          else{bytes.push(...(Object.hasOwn(ESCAPES,line[j+1])?[ESCAPES[line[j+1]]]:utf8.encode(line[j+1]??'')));j+=2;}
        }else{const char=String.fromCodePoint(line.codePointAt(j));bytes.push(...utf8.encode(char));j+=char.length;}
      }
      out.push({t:'string',bytes,quote:c});i=j+1;continue;
    }
    if(arm&&/[#!=]/.test(c)){out.push({t:c});i++;continue;}
    const word=(arm?/^(?:0x[0-9a-f_]+|[0-9][0-9a-z_]*|[.$_]?[a-z_.$\u00c0-\u024f][\w.$\u00c0-\u024f]*|<<|>>|[^\w\s])/iu:/^(?:0x[0-9a-f_]+|[0-9][0-9a-z_]*|[.$_@%]?[a-z_.$@?\u00c0-\u024f][\w.$@#~?\u00c0-\u024f]*|<<|>>|\/\/|%%|\$\$|[^\w\s])/iu).exec(line.slice(i))[0];
    out.push({t:word});i+=word.length;
  }
  return out;
}
export function number(word,style='nasm'){
  const w=word.replaceAll('_','').toLowerCase();
  if(/^0x[0-9a-f]+$/.test(w))return BigInt(w);
  if(style==='arm')return /^0b[01]+$/.test(w)?BigInt(w):/^0[0-7]+$/.test(w)?BigInt('0o'+w.slice(1)):/^\d+$/.test(w)?BigInt(w):null;
  if(/^[0-9][0-9a-f]*h$/.test(w))return BigInt('0x'+w.slice(0,-1));
  if(/^0b[01]+$/.test(w))return BigInt(w);
  if(/^[01]+b$/.test(w))return BigInt('0b'+w.slice(0,-1));
  if(/^0o[0-7]+$/.test(w))return BigInt(w);
  if(/^\d+$/.test(w))return BigInt(w);
  return null;
}
function distance(a,b){
  const row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){let last=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const keep=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,last+(a[i-1]===b[j-1]?0:1));last=keep;}}
  return row[b.length];
}
export function nearest(word,names,limit=2){
  let best=null,score=limit+1;
  for(const name of names){const d=distance(word,name);if(d<score){score=d;best=name;}}
  return best&&score<=Math.min(limit,Math.floor(word.length/2))?best:null;
}

// Expressions: + - * / % & | ^ ~ << >> and parentheses over numbers, characters and labels. In NASM / %
// and >> work without sign, as in the other operations of the processor; // and %% take the sign.
const unsigned=value=>BigInt.asUintN(64,value);
class Expression{
  constructor(list,symbols,{style,isRegister}){this.list=list;this.i=0;this.symbols=symbols;this.style=style;this.gnu=style!=='nasm';this.isRegister=isRegister;}
  peek(){return this.list[this.i]?.t;}
  parse(level=0){
    const LEVELS=[['|'],['^'],['&'],['<<','>>'],['+','-'],['*','/','%','//','%%']];
    if(level===LEVELS.length)return this.unary();
    let left=this.parse(level+1);
    while(LEVELS[level].includes(this.peek())){
      const op=this.list[this.i++].t,right=this.parse(level+1);
      if(['/','%','//','%%'].includes(op)&&right===0n)throw Error('Divisione per zero nell’espressione.');
      if((op==='<<'||op==='>>')&&(right<0n||right>64n))throw Error('Spostamento non valido nell’espressione.');
      left={'|':()=>left|right,'^':()=>left^right,'&':()=>left&right,'<<':()=>left<<right,'>>':()=>(this.gnu?left:unsigned(left))>>right,'+':()=>left+right,'-':()=>left-right,'*':()=>left*right,'/':()=>this.gnu?left/right:unsigned(left)/unsigned(right),'%':()=>this.gnu?left%right:unsigned(left)%unsigned(right),'//':()=>left/right,'%%':()=>left%right}[op]();
    }
    return left;
  }
  unary(){
    const token=this.list[this.i++];
    if(!token)throw Error('Manca un valore.');
    if(token.t==='-')return -this.unary();
    if(token.t==='+')return this.unary();
    if(token.t==='~')return ~this.unary();
    if(token.t==='('){const value=this.parse();if(this.list[this.i++]?.t!==')')throw Error('Manca la parentesi chiusa.');return value;}
    if(token.t==='string'){if(!token.bytes.length||token.bytes.length>8)throw Error('Qui serve un numero o un carattere, non una stringa.');return token.bytes.reduceRight((n,b)=>(n<<8n)|BigInt(b),0n);}
    const value=number(token.t,this.style);
    if(value!==null)return value;
    if(this.isRegister(token.t.toLowerCase()))throw Error('Il registro '+token.t+' non può stare in questa espressione.');
    if(!/^[\w.$@?~\u00c0-\u024f]+$/.test(token.t))throw Error('Simbolo inatteso: '+token.t);
    return this.symbols(token.t);
  }
}
// symbols(name): the value of a name; dialect: {style, isRegister(name)}.
export const calculate=(list,symbols,dialect)=>{const e=new Expression(list,symbols,dialect),value=e.parse();if(e.i<list.length)throw Error('Simbolo inatteso: '+(list[e.i].t==='string'?'stringa':list[e.i].t));return value;};
export function split(list){
  const parts=[[]];let depth=0;
  for(const token of list){if(token.t==='['||token.t==='(')depth++;if(token.t===']'||token.t===')')depth--;if(token.t===','&&!depth)parts.push([]);else parts.at(-1).push(token);}
  return parts.length===1&&!parts[0].length?[]:parts;
}
