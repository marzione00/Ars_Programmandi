// The laboratory of Python. What each field means is in index.mjs.
import { it } from '../../common/i18n.mjs';
import { WorkerEngine } from '../engines/worker-engine.mjs';

// Messages of Python in Italian, with what to look at. The first pattern that matches is shown.
const ERRORS = [
  [
    /SyntaxError: expected ':'/,
    it`Mancano i due punti`,
    it`La riga che apre un blocco (if, for, while, def, class) termina con i due punti.`,
  ],
  [
    /IndentationError: expected an indented block after (.+) on line (\d+)/,
    it`Manca il rientro`,
    m =>
      it`Le istruzioni che appartengono al blocco aperto alla riga ${m[2]} vanno scritte più a destra, di solito di quattro spazi.`,
  ],
  [
    /IndentationError: unexpected indent/,
    it`Rientro di troppo`,
    it`La riga comincia più a destra della precedente, che non apre un blocco: togli gli spazi iniziali.`,
  ],
  [
    /IndentationError|TabError/,
    it`Rientro non coerente`,
    it`Le righe dello stesso blocco cominciano tutte alla stessa distanza dal margine.`,
  ],
  [
    /SyntaxError: invalid syntax\. Perhaps you forgot a comma/,
    it`Forse manca una virgola`,
    it`Fra due elementi di un elenco o due argomenti serve la virgola.`,
  ],
  [
    /SyntaxError: invalid syntax\. Maybe you meant '=='/,
    it`Un segno di uguale di troppo o di meno`,
    it`Per confrontare si scrive ==, per assegnare un valore si scrive =.`,
  ],
  [
    /SyntaxError: unterminated string literal/,
    it`Virgolette non chiuse`,
    it`Il testo comincia con una virgoletta e termina con la stessa virgoletta, sulla stessa riga.`,
  ],
  [
    /SyntaxError: '(.)' was never closed/,
    it`Parentesi non chiusa`,
    m => it`La parentesi ${m[1]} indicata non ha la sua chiusura.`,
  ],
  [
    /SyntaxError: f-string/,
    it`Stringa f scritta male`,
    it`Fra le graffe di una stringa f va un’espressione completa, per esempio f"{prezzo:.2f} euro".`,
  ],
  [
    /SyntaxError: cannot assign to (.+?)(?: here)?\./,
    it`Assegnazione non valida`,
    m =>
      it`A sinistra di = va il nome di una variabile, qui c’è ${/literal/.test(m[1]) ? it`un valore` : /comparison/.test(m[1]) ? it`un confronto` : it`un’espressione`}. Per confrontare si scrive ==.`,
  ],
  [
    /SyntaxError: '(return|break|continue)' (?:outside|not properly)/,
    it`Istruzione fuori posto`,
    m =>
      it`${m[1]} si usa soltanto dentro ${m[1] === 'return' ? it`una funzione` : it`un ciclo`}: controlla il rientro della riga.`,
  ],
  [
    /SyntaxError: (?:invalid character|invalid non-printable character)/,
    it`Carattere non valido`,
    it`Il programma contiene un segno che Python non conosce, spesso una virgoletta tipografica o uno spazio copiati da un documento. Riscrivilo dalla tastiera.`,
  ],
  [
    /SyntaxError: invalid decimal literal/,
    it`Nome o numero scritto male`,
    it`Un nome non può cominciare con una cifra, e fra un numero e una parola serve un segno o uno spazio.`,
  ],
  [
    /SyntaxError: unmatched '(.)'/,
    it`Parentesi in più`,
    m => it`La parentesi ${m[1]} chiude qualcosa che non è stato aperto.`,
  ],
  [
    /SyntaxError: Missing parentheses in call to 'print'/,
    it`print è una funzione`,
    it`Quello che si stampa va fra parentesi: print("ciao").`,
  ],
  [
    /SyntaxError/,
    it`Python non riesce a leggere la riga`,
    it`L’errore è nel punto indicato dalla freccia o subito prima: controlla parentesi, virgolette, due punti e virgole.`,
  ],
  [
    /NameError: name '(.+?)' is not defined\. Did you mean: '(.+?)'/,
    it`Nome sconosciuto`,
    m => it`${m[1]} non esiste. Esiste ${m[2]}: potrebbe essere un errore di battitura.`,
  ],
  [
    /NameError: name '(.+?)' is not defined/,
    it`Nome sconosciuto`,
    m =>
      it`${m[1]} non ha ancora un valore. Una variabile esiste dalla riga che le assegna un valore; un testo va scritto fra virgolette.`,
  ],
  [
    /UnboundLocalError: .*'(.+?)'/,
    it`Variabile locale senza valore`,
    m =>
      it`Dentro la funzione, ${m[1]} riceve un valore più avanti: per questo Python la considera locale e qui non ha ancora un contenuto.`,
  ],
  [
    /TypeError: can only concatenate str \(not "(.+?)"\) to str/,
    it`Testo e numero insieme`,
    m =>
      it`Con + si uniscono due testi. Converti il valore di tipo ${m[1]} con str(...) oppure usa una stringa f"...".`,
  ],
  [
    /TypeError: unsupported operand type\(s\) for (.+?): '(.+?)' and '(.+?)'/,
    it`Tipi che non si combinano`,
    m =>
      it`L’operazione ${m[1]} non è definita fra ${m[2]} e ${m[3]}. input() restituisce sempre un testo: per fare i conti serve int(...) o float(...).`,
  ],
  [
    /TypeError: (.+?)\(\) (?:missing|takes) /,
    it`Numero di argomenti sbagliato`,
    m => it`Confronta la chiamata di ${m[1]} con i parametri scritti nella sua definizione.`,
  ],
  [
    /TypeError: '(.+?)' object is not callable/,
    it`Non è una funzione`,
    m =>
      it`Un valore di tipo ${m[1]} è seguito da parentesi tonde come se fosse una funzione. Forse una variabile ha preso il nome di una funzione.`,
  ],
  [
    /TypeError: '(.+?)' object is not subscriptable/,
    it`Non è una sequenza`,
    m => it`Un valore di tipo ${m[1]} non ha elementi da scegliere con le parentesi quadre.`,
  ],
  [
    /TypeError: '(.+?)' not supported between instances of '(.+?)' and '(.+?)'/,
    it`Confronto fra tipi diversi`,
    m =>
      it`${m[1]} non confronta ${m[2]} con ${m[3]}. input() restituisce sempre un testo: per confrontare numeri serve int(...) o float(...).`,
  ],
  [
    /TypeError: '(.+?)' object cannot be interpreted as an integer/,
    it`Serve un numero intero`,
    m =>
      it`range e gli indici vogliono un intero, qui è arrivato un valore di tipo ${m[1]}. La divisione intera si scrive con //.`,
  ],
  [
    /TypeError: '(.+?)' object is not iterable/,
    it`Non si può scorrere`,
    m => it`Un valore di tipo ${m[1]} non è una sequenza. Per ripetere n volte si scrive for i in range(n).`,
  ],
  [
    /TypeError: '(.+?)' object does not support item assignment/,
    it`Valore non modificabile`,
    m => it`Un valore di tipo ${m[1]} non cambia dopo la creazione: se ne costruisce uno nuovo.`,
  ],
  [
    /TypeError: (?:list|string|tuple) indices must be integers/,
    it`Indice non intero`,
    it`L’indice deve essere un numero intero: converti con int(...) e usa // per dividere.`,
  ],
  [
    /TypeError: 'NoneType'/,
    it`Il valore è None`,
    it`Una funzione senza return restituisce None. Controlla se la funzione stampa il risultato invece di restituirlo.`,
  ],
  [
    /IndexError: (.+)/,
    it`Indice fuori dalla sequenza`,
    it`Gli indici vanno da 0 alla lunghezza meno uno: in una lista di tre elementi l’ultimo è il numero 2.`,
  ],
  [
    /KeyError: (.+)/,
    it`Chiave assente`,
    m =>
      it`Il dizionario non contiene la chiave ${m[1]}. Con d.get(chiave) si ottiene None invece dell’errore.`,
  ],
  [
    /ValueError: invalid literal for int\(\) with base 10: (.+)/,
    it`Il testo non è un numero intero`,
    m =>
      it`int(...) ha ricevuto ${m[1]}. Se il numero ha la virgola usa float(...) e scrivi il punto decimale.`,
  ],
  [
    /ValueError: could not convert string to float: (.+)/,
    it`Il testo non è un numero`,
    m => it`float(...) ha ricevuto ${m[1]}. Il separatore dei decimali è il punto: 2.5 e non 2,5.`,
  ],
  [
    /ValueError: (?:not enough|too many) values to unpack/,
    it`Numero di valori diverso`,
    it`A sinistra di = ci devono essere tanti nomi quanti sono i valori a destra.`,
  ],
  [
    /ValueError/,
    it`Valore non adatto`,
    it`Il tipo è quello giusto ma il valore non è accettato dalla funzione.`,
  ],
  [
    /ZeroDivisionError/,
    it`Divisione per zero`,
    it`Il divisore vale zero. Controllalo con un if prima di dividere.`,
  ],
  [
    /AttributeError: '(.+?)' object has no attribute '(.+?)'/,
    it`Attributo inesistente`,
    m => it`Un oggetto di tipo ${m[1]} non ha ${m[2]}. Controlla il nome e il tipo della variabile.`,
  ],
  [
    /FileExistsError/,
    it`Esiste già`,
    it`Il file o la cartella che il programma vuole creare esistono già. Con os.makedirs(nome, exist_ok=True) la cartella esistente viene accettata.`,
  ],
  [
    /FileNotFoundError/,
    it`File non trovato`,
    it`Il file deve trovarsi nella stessa cartella del programma. Il pannello File mostra quelli presenti.`,
  ],
  [
    /ModuleNotFoundError: No module named '(.+?)'/,
    it`Modulo assente`,
    m => it`${m[1]} non fa parte della libreria standard, oppure il nome è scritto in modo diverso.`,
  ],
  [
    /can't start new thread/,
    it`Thread non disponibili`,
    it`Nel laboratorio il programma ha un solo filo di esecuzione: threading, multiprocessing e concurrent.futures non possono avviarne altri. Con asyncio si possono alternare più attività in un filo solo.`,
  ],
  [
    /RecursionError/,
    it`Ricorsione senza fine`,
    it`La funzione richiama se stessa troppe volte. Serve un caso in cui restituisce un valore senza richiamarsi.`,
  ],
  [/EOFError/, it`Ingresso terminato`, it`Il programma ha chiesto un altro valore ma l’ingresso era finito.`],
  [
    /AssertionError/,
    it`Condizione non rispettata`,
    it`Una istruzione assert ha trovato falsa la condizione che controlla.`,
  ],
];

export default {
  id: 'python',
  name: 'Python',
  mark: 'Py',
  file: it`programma.py`,
  extensions: ['py'],
  grammar: 'python',
  comment: '# ',
  indent: '    ',
  opens: /:\s*(?:#.*)?$/,
  closes: /^\s*(?:return|break|continue|pass|raise)\b/,
  symbols: [
    '(',
    ')',
    '[',
    ']',
    '{',
    '}',
    ':',
    '=',
    '==',
    '!=',
    '<',
    '>',
    '"',
    "'",
    '#',
    '_',
    '+',
    '-',
    '*',
    '/',
    '%',
  ],
  engine: () => new WorkerEngine('./python/worker.mjs'),
  start: it`Preparazione di Python`,
  console: it`Scrivi un’espressione o un’istruzione, per esempio 2 ** 10`,
  trace: 'python',
  template: it`# Scrivi qui il tuo programma e premi Esegui.\n\n# Mostra la domanda, aspetta la risposta e la chiama nome.\nnome = input("Come ti chiami? ")\n# Saluta: la virgola separa il testo fisso dal nome.\nprint("Ciao,", nome)\n`,
  errors: ERRORS,
  packages: {
    from: it`dalla distribuzione di Pyodide, ospitata da jsDelivr. Il file viene controllato con l’impronta pubblicata da Pyodide`,
  },
  // The last position in the files of the user that a message names.
  places(text) {
    return [...text.matchAll(/File "([^"<>]+)", line (\d+)/g)]
      .map(m => ({ path: m[1], line: Number(m[2]) }))
      .filter(p => !p.path.startsWith('/'))
      .reverse();
  },
  // The last traceback is the one that stopped the program: the earlier ones were caught on the way.
  diagnose(text) {
    const last = text.slice(Math.max(0, text.lastIndexOf('Traceback (most recent call last)')));
    return { text: last, places: this.places(last) };
  },
  summary(text) {
    return (
      text
        .trimEnd()
        .split('\n')
        .findLast(
          line =>
            /^[A-Za-z_][\w.]*(?:Error|Exception|Interrupt|Exit|Warning)?\b.*/.test(line) && /^\S/.test(line),
        ) ?? text
    );
  },
  guide: [
    [
      it`Vedere l’esecuzione`,
      'a = [7, 9]\nb = a\nb.append(8)\nprint(a)',
      it`Al rallentatore percorre il programma una fase alla volta: Legge, Valuta, Chiama, Crea, Assegna, Stampa. I nomi stanno a sinistra, gli oggetti a destra, e una freccia unisce ogni nome al suo oggetto: qui a e b indicano la stessa lista, quindi la modifica si vede da entrambi. Passo esegue una riga; la barra del tempo riporta a qualunque passaggio; un punto di arresto, messo con F9 o con un clic sul numero della riga, ferma il programma in quel punto. Di un programma lungo si registrano 2000 passaggi per volta e, delle strutture grandi, i primi elementi.`,
    ],
    [
      it`Valori e variabili`,
      it`x = 5\nprezzo = 2.50\nnome = "Ada"\nvero = x > 3`,
      it`Una variabile nasce quando riceve un valore. Il tipo dipende dal valore: int, float, str, bool.`,
    ],
    [
      it`Stampare`,
      it`print("Totale:", x)\nprint(f"{prezzo:.2f} euro")`,
      it`Nelle stringhe che cominciano con f le parentesi graffe contengono espressioni; :.2f chiede due decimali.`,
    ],
    [
      it`Leggere`,
      it`eta = int(input("Età? "))`,
      it`input restituisce un testo: int e float lo convertono in numero.`,
    ],
    [
      it`Decidere`,
      it`if x > 0:\n    print("positivo")\nelif x == 0:\n    print("zero")\nelse:\n    print("negativo")`,
      it`Il rientro stabilisce quali istruzioni appartengono a ciascun caso.`,
    ],
    [
      it`Ripetere`,
      'for i in range(1, 6):\n    print(i)\n\nwhile x > 0:\n    x = x - 1',
      it`range(1, 6) produce i numeri da 1 a 5: il secondo estremo è escluso.`,
    ],
    [
      it`Liste`,
      it`voti = [28, 30, 25]\nvoti.append(27)\nprint(voti[0], len(voti), max(voti))\nalti = [v for v in voti if v >= 28]`,
      it`Gli indici partono da 0; voti[-1] è l’ultimo elemento.`,
    ],
    [
      it`Dizionari`,
      it`eta = {"Ada": 36, "Alan": 41}\neta["Grace"] = 85\nfor nome, anni in eta.items():\n    print(nome, anni)`,
      it`Associano a ogni chiave un valore.`,
    ],
    [
      it`Funzioni`,
      it`def media(numeri):\n    return sum(numeri) / len(numeri)`,
      it`return consegna il risultato a chi ha chiamato la funzione.`,
    ],
    [
      'File',
      it`with open("dati.txt") as f:\n    for riga in f:\n        print(riga.strip())`,
      it`Il file va prima caricato nel pannello File.`,
    ],
    [
      it`Errori`,
      it`try:\n    n = int(testo)\nexcept ValueError:\n    n = 0`,
      it`except indica il tipo di errore a cui si vuole rimediare.`,
    ],
  ],
  limits: it`NumPy è incluso. Altri pacchetti, come matplotlib e pandas, si scaricano dalla distribuzione di Pyodide su jsDelivr, dopo una richiesta di conferma. Non sono disponibili finestre grafiche, thread e connessioni di rete. Quando un programma chiede un valore, il laboratorio lo esegue di nuovo dall’inizio con le risposte già date: le attese con time.sleep si ripetono. Lo stesso accade quando si segue l’esecuzione oltre i passaggi registrati. Le cartelle vuote non vengono conservate.`,
};
