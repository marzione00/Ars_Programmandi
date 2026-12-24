// The languages of the laboratory. The page of each one is lab.html.
import { both, it } from '../../i18n.mjs';
const PAGE = both('lab.html?linguaggio=', 'lab.html?language=');
export const LANGUAGES = [
  {
    id: 'r',
    name: 'R',
    href: PAGE + 'r',
    mark: 'R',
    use: it`Statistica, grafici e analisi dei dati.`,
    first: it`Il linguaggio degli statistici: dati in tabelle, modelli e grafici con poche righe.`,
    size: it`circa 26 MB al primo avvio`,
  },
  {
    id: 'python',
    name: 'Python',
    href: PAGE + 'python',
    mark: 'Py',
    use: it`Primi programmi, calcolo e dati.`,
    first: it`Sintassi essenziale e console interattiva: adatto a chi comincia.`,
    size: it`circa 14 MB al primo avvio`,
  },
  {
    id: 'cpp',
    name: 'C++',
    href: PAGE + 'cpp',
    mark: 'C++',
    use: it`Programmi veloci, memoria e strutture dati.`,
    first: it`Tipi dichiarati, memoria sotto controllo e compilazione prima dell’esecuzione.`,
    size: it`circa 40 MB al primo avvio`,
  },
  {
    id: 'java',
    name: 'Java',
    href: PAGE + 'java',
    mark: 'Jv',
    use: it`Programmazione a oggetti.`,
    first: it`Classi, interfacce ed eccezioni, con i controlli della macchina virtuale.`,
    size: it`circa 9 MB al primo avvio`,
  },
  {
    id: 'assembly',
    name: both('Assembly x86', 'x86 assembly'),
    href: PAGE + 'assembly',
    mark: '86',
    use: it`Come lavora il processore.`,
    first: it`Un’istruzione alla volta, con registri, flag, memoria e stack in vista.`,
    size: it`nessun motore da scaricare`,
  },
  {
    id: 'arm',
    name: both('Assembly ARM', 'ARM assembly'),
    href: PAGE + 'arm',
    mark: 'A64',
    use: it`Il processore di telefoni e tablet.`,
    first: it`Istruzioni tutte uguali in lunghezza, molti registri, calcoli soltanto fra registri: l’altra grande famiglia di processori.`,
    size: it`nessun motore da scaricare`,
  },
];
// The entries of the guide that are the same in every laboratory.
export const BESIDE = [
  [
    it`Sotto il programma`,
    it`Programma · Processore · Memoria · Sistema · Dispositivi · Calcolatore`,
    it`La fascia con sorgente ed effetto segue la strada di ogni riga. In uno script l’interprete la prende, la interpreta e la esegue; in un programma tradotto il compilatore ha già finito prima della partenza e lavorano soltanto le istruzioni prodotte. I sei livelli scendono dal testo alla macchina, e ognuno contiene le proprie viste, valide per qualunque programma: il disegno, il motivo di ogni fase e il conto del lavoro; le istruzioni, i bit di un valore e i reparti del nucleo; le cache e la RAM; le richieste al kernel e le eccezioni; disco, schermo e tastiera; infine la scheda madre con tutto il calcolatore, la corrente, i tempi e l’accensione. Un quadratino verde segnala i livelli in cui il passaggio fa succedere qualcosa. Nella scheda madre basta toccare un componente per guardarci dentro.`,
  ],
  [
    it`Lezioni ed esempi`,
    it`Percorso · Esempi`,
    it`Percorso contiene le lezioni sul linguaggio, quelle su come funziona un calcolatore e quelle sul codice sicuro. Esempi raccoglie programmi brevi divisi per tema: si cercano con una parola e si aprono in un file a parte, così il tuo resta com’è.`,
  ],
];
export const languageOf = id => LANGUAGES.find(language => language.id === id) ?? null;
export const loadLanguage = id => import(`./${id}.mjs`).then(module => module.default);
export const LAST_KEY = 'lab-linguaggio';
