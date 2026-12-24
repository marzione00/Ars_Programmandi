// The languages of the laboratory. The page of each one is lab.html. To add one: an entry in LANGUAGES, a module beside
// this one whose default export is a Language, its lessons and its examples in content/ (docs/sviluppo.md).

/**
 * What the module of a language says of it.
 * @typedef {object} Language
 * @property {string} id the name of its folders in content/
 * @property {string} name
 * @property {string} mark a few letters for the list of languages
 * @property {string} file the name of the first program
 * @property {string[]} extensions the files that can be run, the usual one first
 * @property {string} grammar how the editor colours it: see page/highlight.mjs
 * @property {string} comment what begins a comment
 * @property {string} indent one level of indentation
 * @property {boolean} [braces] the blocks are between braces
 * @property {RegExp} opens a line after which the next one goes further in
 * @property {RegExp} [closes] a line after which the next one goes back
 * @property {string[]} symbols the keys that a phone does not show
 * @property {string} template the program of the first visit
 *
 * @property {() => import('../engines/worker-engine.mjs').WorkerEngine} engine a new engine; an assembly gives an
 *   AssemblyEngine, with the same requests and answers
 * @property {string} start what is said while the engine gets ready
 * @property {string} [console] the hint of the console, for the languages that have one
 * @property {{from: string}} [packages] where the packages that are not in the site come from
 *
 * @property {string} [trace] which recorder tells its programs; its voice is in trace/voice.mjs, unless `voice` gives
 *   another one, and its instructions come from the engine, unless `translate` knows how to ask for them
 * @property {object} [voice]
 * @property {(recording, tracer) => Promise | undefined} [translate]
 * @property {boolean} [debug] a processor is simulated, instead: `processor` describes it
 * @property {object} [processor] see x86/processor.mjs
 * @property {(name: string) => string} [describe] what an instruction does
 *
 * @property {Array<[RegExp, string, string | Function]>} errors messages with a title and an explanation: the first
 *   that matches is shown
 * @property {(text: string) => Array<{path: string, line: number}>} places the lines that a message names
 * @property {(text: string) => {text: string, places: Array}} [diagnose] the part of a message to be explained
 * @property {(text: string) => string} [summary] the line of a message that says the error
 * @property {(source: string, files: Array, path: string) => string[]} [advice] remarks on a program that ran without
 *   errors
 * @property {string[]} [related] the extensions of the files that are coloured in the same way but do not run
 *
 * @property {string} [checkFile] where the check of an exercise is written
 * @property {string} [checkPrefix] what comes before it
 * @property {Array<[string, string, string]>} guide title, code and text of each entry
 * @property {Array<[string, Array<[string, string]>]>} [reference] the instructions, by group
 * @property {{title: string, text: string, href: string, link: string}} [aside] another page of the site, at the top of
 *   the guide
 * @property {string} limits what the laboratory does not do
 */
import { both, it } from '../../common/i18n.mjs';

const PAGE = both('lab.html?linguaggio=', 'lab.html?language=');
/** The choice of the entry page: everything here is known without loading the language. */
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
/** The entry of a language, or null. */
export const languageOf = id => LANGUAGES.find(language => language.id === id) ?? null;
/** @returns {Promise<Language>} */
export const loadLanguage = id => import(`./${id}.mjs`).then(module => module.default);
/** Where the browser keeps the last language used. */
export const LAST_KEY = 'lab-linguaggio';
