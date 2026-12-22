// The languages of the laboratory. The page of each one is lab.html; R has its own workbench.
export const LANGUAGES=[
  {id:'r',name:'R',href:'r.html',mark:'R',use:'Statistica, grafici e analisi dei dati.',first:'Il linguaggio degli statistici: dati in tabelle, modelli e grafici con poche righe.',size:'circa 26 MB al primo avvio'},
  {id:'python',name:'Python',href:'lab.html?linguaggio=python',mark:'Py',use:'Primi programmi, calcolo e dati.',first:'Sintassi essenziale e console interattiva: adatto a chi comincia.',size:'circa 14 MB al primo avvio'},
  {id:'cpp',name:'C++',href:'lab.html?linguaggio=cpp',mark:'C++',use:'Programmi veloci, memoria e strutture dati.',first:'Tipi dichiarati, memoria sotto controllo e compilazione prima dell’esecuzione.',size:'circa 40 MB al primo avvio'},
  {id:'java',name:'Java',href:'lab.html?linguaggio=java',mark:'Jv',use:'Programmazione a oggetti.',first:'Classi, interfacce ed eccezioni, con i controlli della macchina virtuale.',size:'circa 9 MB al primo avvio'},
  {id:'assembly',name:'Assembly x86',href:'lab.html?linguaggio=assembly',mark:'86',use:'Come lavora il processore.',first:'Un’istruzione alla volta, con registri, flag, memoria e stack in vista.',size:'nessun motore da scaricare'},
];
export const languageOf=id=>LANGUAGES.find(language=>language.id===id&&id!=='r')??null;
export const loadLanguage=id=>import(`./${id}.mjs`).then(module=>module.default);
export const LAST_KEY='lab-linguaggio';
