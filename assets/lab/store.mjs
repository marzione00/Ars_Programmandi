// The copy of the work in the browser: one record for each language. Only one tab saves a language at a
// time; the others say so, and can take the place of the first.
const DATABASE='Laboratorio-linguaggi-v1',STORE='progetti',REQUEST='lab-salvataggio-richiesto';
let opened;
function database(){
  return opened??=new Promise((resolve,reject)=>{
    const request=indexedDB.open(DATABASE,1);
    request.onupgradeneeded=()=>request.result.createObjectStore(STORE);
    request.onsuccess=()=>{request.result.onversionchange=()=>{request.result.close();opened=undefined;};resolve(request.result);};
    request.onerror=()=>{opened=undefined;reject(request.error);};
  });
}
async function transact(mode,action){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const transaction=db.transaction(STORE,mode),request=action(transaction.objectStore(STORE));
    transaction.oncomplete=()=>resolve(request.result);
    transaction.onerror=transaction.onabort=()=>reject(transaction.error??Error('Salvataggio interrotto.'));
  });
}
export const read=language=>transact('readonly',store=>store.get(language));
export const eraseAll=()=>transact('readwrite',store=>store.clear());

export class Saver{
  #timer=null;#release=null;#last=Promise.resolve();#pending=false;
  // state(): the value to save; changed({saved,error,elsewhere}) is called when something happens.
  constructor(language,state,changed){
    this.language=language;this.state=state;this.changed=changed;this.elsewhere=false;this.closed=false;
    addEventListener('storage',event=>{if(event.key===REQUEST&&event.newValue?.startsWith(language+':'))this.#yield();});
    addEventListener('pagehide',()=>{if(this.#pending)this.now();});
  }
  // Takes the right to save, waiting a moment for a tab that is closing.
  async claim(wait=1500){
    if(!navigator.locks)return true;
    const mine=await new Promise(resolve=>navigator.locks.request(DATABASE+':'+this.language,{signal:AbortSignal.timeout(wait)},()=>{resolve(true);return new Promise(release=>{this.#release=release;});}).catch(()=>resolve(false)));
    this.elsewhere=!mine;
    return mine;
  }
  async takeOver(){
    try{localStorage.setItem(REQUEST,this.language+':'+Date.now()+Math.random());localStorage.removeItem(REQUEST);}catch{}
    for(let i=0;i<4;i++)if(await this.claim())return true;
    return false;
  }
  async #yield(){
    if(!this.#release||this.closed)return;
    const release=this.#release;this.#release=null;
    await this.now();
    this.elsewhere=true;this.changed({elsewhere:true});release();
  }
  schedule(){if(this.elsewhere||this.closed)return;this.#pending=true;clearTimeout(this.#timer);this.#timer=setTimeout(()=>this.now(),400);}
  now(){
    clearTimeout(this.#timer);this.#pending=false;
    if(this.elsewhere||this.closed)return Promise.resolve(false);
    return this.#last=this.#last.catch(()=>{}).then(()=>{const value=this.state();return transact('readwrite',store=>store.put(value,this.language));}).then(()=>{this.changed({saved:true});return true;},error=>{this.changed({error});return false;});
  }
}
