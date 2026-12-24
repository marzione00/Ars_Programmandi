// Writes the index of each collection of examples from its files: node tools/example_index.mjs
// The index holds what the list and the search show; the programs are read when a theme is opened. The symbol
// of a theme is chosen in the index itself, and stays.
import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {readCollection} from '../site/assets/lab/lesson.mjs';

const root=new URL('../site/assets/lab/examples/',import.meta.url);
export function indexOf(id){
  const folder=new URL(id+'/',root),path=new URL('indice.json',folder),old=existsSync(path)?JSON.parse(readFileSync(path,'utf8')):[];
  return readdirSync(folder).filter(name=>name.endsWith('.md')).sort().map(file=>{
    const {title,goal,items}=readCollection(readFileSync(new URL(file,folder),'utf8'),{id},file.slice(0,-3));
    return {file,titolo:title,obiettivo:goal,simbolo:old.find(item=>item.file===file)?.simbolo??'terminale',esempi:items.map(({id:name,title:called,text})=>[name,called,text.split('\n')[0].replace(/`/g,'')])};
  });
}
export const written=index=>'[\n  '+index.map(item=>JSON.stringify(item)).join(',\n  ')+'\n]\n';
if(import.meta.url===`file://${process.argv[1]}`)for(const id of readdirSync(root)){const index=indexOf(id);writeFileSync(new URL(id+'/indice.json',root),written(index));console.log(id,index.reduce((sum,{esempi})=>sum+esempi.length,0),'esempi');}
