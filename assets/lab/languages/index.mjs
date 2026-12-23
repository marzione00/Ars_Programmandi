// The languages of the laboratory. The page of each one is lab.html; R has its own workbench.
export const LANGUAGES=[
  {id:'r',name:'R',href:'r.html',mark:'R',use:'Statistica, grafici e analisi dei dati.',first:'Il linguaggio degli statistici: dati in tabelle, modelli e grafici con poche righe.',size:'circa 26 MB al primo avvio'},
  {id:'python',name:'Python',href:'lab.html?linguaggio=python',mark:'Py',use:'Primi programmi, calcolo e dati.',first:'Sintassi essenziale e console interattiva: adatto a chi comincia.',size:'circa 14 MB al primo avvio'},
  {id:'cpp',name:'C++',href:'lab.html?linguaggio=cpp',mark:'C++',use:'Programmi veloci, memoria e strutture dati.',first:'Tipi dichiarati, memoria sotto controllo e compilazione prima dell’esecuzione.',size:'circa 40 MB al primo avvio'},
  {id:'java',name:'Java',href:'lab.html?linguaggio=java',mark:'Jv',use:'Programmazione a oggetti.',first:'Classi, interfacce ed eccezioni, con i controlli della macchina virtuale.',size:'circa 9 MB al primo avvio'},
  {id:'assembly',name:'Assembly x86',href:'lab.html?linguaggio=assembly',mark:'86',use:'Come lavora il processore.',first:'Un’istruzione alla volta, con registri, flag, memoria e stack in vista.',size:'nessun motore da scaricare'},
  {id:'arm',name:'Assembly ARM',href:'lab.html?linguaggio=arm',mark:'A64',use:'Il processore di telefoni e tablet.',first:'Istruzioni tutte uguali in lunghezza, molti registri, calcoli soltanto fra registri: l’altra grande famiglia di processori.',size:'nessun motore da scaricare'},
];
// The entries of the guide that are the same in every laboratory.
export const BESIDE=[
  ['Sotto il programma','Programma · Processore · Memoria · Sistema · Dispositivi · Calcolatore','La fascia con sorgente ed effetto segue la strada di ogni riga. In uno script l’interprete la prende, la interpreta e la esegue; in un programma tradotto il compilatore ha già finito prima della partenza e lavorano soltanto le istruzioni prodotte. I sei livelli scendono dal testo alla macchina, e ognuno contiene le proprie viste, valide per qualunque programma: il disegno, il motivo di ogni fase e il conto del lavoro; le istruzioni, i bit di un valore e i reparti del nucleo; le cache e la RAM; le richieste al kernel e le eccezioni; disco, schermo e tastiera; infine la scheda madre con tutto il calcolatore, la corrente, i tempi e l’accensione. Un quadratino verde segnala i livelli in cui il passaggio fa succedere qualcosa. Nella scheda madre basta toccare un componente per guardarci dentro.'],
  ['Lezioni ed esempi','Percorso · Esempi','Percorso contiene le lezioni sul linguaggio, quelle su come funziona un calcolatore e quelle sul codice sicuro. Esempi raccoglie programmi brevi divisi per tema: si cercano con una parola e si aprono in un file a parte, così il tuo resta com’è.'],
];
export const languageOf=id=>LANGUAGES.find(language=>language.id===id&&id!=='r')??null;
export const loadLanguage=id=>import(`./${id}.mjs`).then(module=>module.default);
export const LAST_KEY='lab-linguaggio';
