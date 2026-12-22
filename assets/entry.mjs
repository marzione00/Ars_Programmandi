// The entry page: it works without scripts; this module adds the theme and the language used last time.
import {LANGUAGES,LAST_KEY} from './lab/languages/index.mjs';
import {themeButton} from './lab/theme.mjs';

themeButton(document.getElementById('theme'));
// The laboratories remember themselves; the R workbench is remembered from here.
document.querySelector('#scelta-r a').addEventListener('click',()=>{try{localStorage.setItem(LAST_KEY,'r');}catch{/* not remembered */}});
let last=null;try{last=localStorage.getItem(LAST_KEY);}catch{/* storage not available */}
const language=LANGUAGES.find(({id})=>id===last);
if(language){
  const link=document.getElementById('again-link');
  link.href=language.href;link.textContent='Riprendi con '+language.name;
  document.getElementById('again').hidden=false;
}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
