// The structure of a Java program, read by the small parser in vendor/java. It reads the declaration of a
// variable such as Map<String, List<Integer>> as a comparison followed by a shift; the arguments inside the
// arguments of a type say nothing to those who look for statements, so in that case they become spaces. The
// same happens with the parameters of a class or of a method, such as <T extends Comparable<T>>.
import {parser} from '../../../vendor/java/lezer-java.mjs';

const errors=tree=>{let count=0;tree.iterate({enter({type}){if(type.isError)count++;}});return count;};
const QUIET=/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g;
const WORD=/\s*(?:\?\s*(?:(?:extends|super)\s+)?)?[A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*)*/y;

export function treeOf(text){
  const tree=parser.parse(text),wrong=errors(tree);
  if(!wrong)return tree.topNode;
  const other=parser.parse(plainTypes(text));
  return (errors(other)<wrong?other:tree).topNode;
}
// The same text, of the same length, without the arguments of the types that are themselves arguments.
export function plainTypes(text){
  const code=text.replace(QUIET,part=>part.replace(/[^\n]/g,' ')),out=[...text];
  // Reads the arguments that begin at `at`, after <, and gives the place after their >, or 0.
  const read=(at,nested)=>{
    for(;;){
      WORD.lastIndex=at;const word=WORD.exec(code);if(!word)return 0;at=WORD.lastIndex;
      for(;/\s/.test(code[at]);)at++;
      if(/^extends\s/.test(code.slice(at,at+8))){at+=8;continue;}
      if(code[at]==='<'){const from=at;at=read(at+1,nested);if(!at)return 0;nested.push([from,at]);}
      const array=/(?:\s*\[\s*\])*\s*(?:&\s*(?=[A-Za-z_$]))?/y;array.lastIndex=at;array.exec(code);
      const joined=code.slice(at,array.lastIndex).includes('&');at=array.lastIndex;
      if(joined)continue;
      if(code[at]===','){at++;continue;}
      return code[at]==='>'?at+1:0;
    }
  };
  for(const {index,0:start} of code.matchAll(/(?:\b[A-Z][\w$]*\s*|\b(?:public|protected|private|static|final|abstract|default|synchronized)\s+|[{};]\s*)</g)){
    if(out[index+start.length-1]===' ')continue;
    const nested=[],end=read(index+start.length,nested);
    if(end)for(const [from,to] of nested)for(let i=from;i<to;i++)if(text[i]!=='\n')out[i]=' ';
  }
  return out.join('');
}
