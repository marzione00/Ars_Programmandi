// The laboratory of R: the messages explained, the guide, the session of webR. The bench for data analysis is in bench/. What each field means is in index.mjs.
import { it } from '../../common/i18n.mjs';
import { REngine } from '../engines/r/r.mjs';
import { VOICE, scriptCode } from '../trace/r.mjs';

// Messages of R in Italian, with what to look at. The first pattern that matches is shown.
const ERRORS = [
  [
    /unexpected end of input/,
    it`Il programma finisce troppo presto`,
    it`Una parentesi, una graffa o una virgoletta è stata aperta e non chiusa.`,
  ],
  [
    /unexpected '(else)'/,
    it`else in una riga propria`,
    it`R ha già concluso l’if alla riga precedente. Scrivi } else { sulla stessa riga della graffa che chiude.`,
  ],
  [
    /unexpected '([)\]}])'/,
    it`Parentesi in più`,
    m =>
      it`La parentesi ${m[1]} chiude qualcosa che non è stato aperto, oppure prima di essa manca un valore.`,
  ],
  [
    /unexpected (?:numeric constant|symbol|string constant)/,
    it`Manca un segno fra due elementi`,
    it`Fra due valori serve una virgola o un operatore. Due istruzioni vanno su righe diverse.`,
  ],
  [
    /unexpected '([^']+)'/,
    it`Segno fuori posto`,
    m => it`Il segno ${m[1]} non può stare in questo punto: controlla ciò che lo precede.`,
  ],
  [
    /unexpected (?:invalid token|input|INCOMPLETE_STRING)/,
    it`Carattere non valido`,
    it`Il programma contiene un segno che R non conosce, spesso una virgoletta tipografica copiata da un documento. Riscrivilo dalla tastiera.`,
  ],
  [
    /object '(.+?)' not found/,
    it`Nome sconosciuto`,
    m =>
      it`${m[1]} non ha ancora un valore. Un nome esiste dalla riga che gli assegna un valore con <-; un testo va scritto fra virgolette. R distingue le maiuscole.`,
  ],
  [
    /could not find function "(.+?)"/,
    it`Funzione sconosciuta`,
    m =>
      it`R non trova ${m[1]}. Controlla come è scritta; se appartiene a un pacchetto, prima serve library(...).`,
  ],
  [
    /there is no package called .(.+?)[’']/,
    it`Pacchetto non installato`,
    m => it`${m[1]} non è incluso nel laboratorio.`,
  ],
  [
    /non-numeric argument to binary operator/,
    it`Un testo dentro un calcolo`,
    it`Un’operazione aritmetica ha ricevuto un testo. readline restituisce sempre un testo: per fare i conti serve as.numeric(...).`,
  ],
  [
    /non-numeric argument to mathematical function/,
    it`Serve un numero`,
    it`La funzione ha ricevuto un testo. as.numeric(...) lo converte.`,
  ],
  [
    /missing value where TRUE\/FALSE needed/,
    it`La condizione vale NA`,
    it`if e while hanno bisogno di TRUE o FALSE. Un confronto con NA dà NA: controlla prima con is.na(...).`,
  ],
  [
    /argument is of length zero/,
    it`La condizione è vuota`,
    it`Il confronto non ha prodotto alcun valore, spesso perché un nome o una colonna non esistono e valgono NULL.`,
  ],
  [
    /the condition has length > 1/,
    it`Una condizione sola`,
    it`if guarda un valore solo, qui ne ha ricevuti molti. Per un vettore intero usa ifelse, oppure riassumi con any o all.`,
  ],
  [
    /subscript out of bounds/,
    it`Indice fuori dai limiti`,
    it`L’elemento, la riga o la colonna richiesti non esistono. Gli indici partono da 1.`,
  ],
  [
    /undefined columns selected/,
    it`Colonna inesistente`,
    it`Il nome della colonna non esiste, oppure manca la virgola: tabella[righe, colonne].`,
  ],
  [
    /replacement has (\d+) rows?, data has (\d+)/,
    it`Lunghezze diverse`,
    m => it`La colonna nuova ha ${m[1]} valori e la tabella ${m[2]} righe.`,
  ],
  [
    /arguments imply differing number of rows/,
    it`Colonne di lunghezza diversa`,
    it`In una tabella tutte le colonne hanno lo stesso numero di valori.`,
  ],
  [
    /longer object length is not a multiple of shorter object length/,
    it`Riciclo incompleto`,
    it`I due vettori hanno lunghezze che non si dividono: R ha ripetuto il più corto lasciando fuori una parte. Quasi sempre è un errore.`,
  ],
  [
    /non-conformable (?:arguments|arrays)/,
    it`Matrici che non si combinano`,
    it`Per %*% le colonne della prima matrice devono essere quante le righe della seconda.`,
  ],
  [
    /unused argument/,
    it`Argomento di troppo`,
    it`La funzione non prevede quell’argomento: controlla il nome e il numero degli argomenti.`,
  ],
  [
    /argument "(.+?)" is missing, with no default/,
    it`Manca un argomento`,
    m => it`La funzione ha bisogno di ${m[1]}, e la chiamata non lo indica.`,
  ],
  [
    /attempt to apply non-function/,
    it`Non è una funzione`,
    it`Un valore è seguito da parentesi tonde come se fosse una funzione. Per moltiplicare serve il segno *.`,
  ],
  [
    /\$ operator is invalid for atomic vectors/,
    it`$ su un vettore`,
    it`Il segno $ sceglie una parte di una lista o di una tabella. In un vettore con i nomi si scrive v["nome"].`,
  ],
  [
    /object of type 'closure' is not subsettable/,
    it`È una funzione`,
    it`Il nome fra parentesi quadre è quello di una funzione. Forse la variabile non è stata creata, o ha un nome diverso.`,
  ],
  [
    /invalid 'type' \(character\) of argument/,
    it`Serve un numero`,
    it`sum, max e simili hanno ricevuto testi: converti con as.numeric(...).`,
  ],
  [
    /cannot open (?:the connection|file)/,
    it`File non trovato`,
    it`Il file deve trovarsi nella cartella del programma. Il pannello File mostra quelli presenti.`,
  ],
  [
    /evaluation nested too deeply|infinite recursion|C stack usage/,
    it`Ricorsione senza fine`,
    it`La funzione richiama sé stessa troppe volte. Serve un caso in cui restituisce un valore senza richiamarsi.`,
  ],
  [
    /cannot allocate vector/,
    it`Memoria esaurita`,
    it`Il vettore richiesto è troppo grande per la memoria del browser.`,
  ],
  [
    /NAs introduced by coercion/,
    it`Un testo che non è un numero`,
    it`as.numeric ha trovato un testo che non può convertire e ha restituito NA. Il separatore dei decimali è il punto.`,
  ],
  [
    /NaNs produced/,
    it`Operazione senza risultato`,
    it`Il calcolo non ha un risultato reale, come la radice di un numero negativo: al suo posto c’è NaN.`,
  ],
];

export default {
  id: 'r',
  name: 'R',
  mark: 'R',
  file: it`programma.R`,
  extensions: ['R'],
  grammar: 'r',
  comment: '# ',
  indent: '  ',
  braces: true,
  opens: /[{(]\s*(?:#.*)?$/,
  symbols: [
    '<-',
    '(',
    ')',
    '[',
    ']',
    '{',
    '}',
    '=',
    '==',
    '!=',
    '<',
    '>',
    '"',
    "'",
    '$',
    '~',
    '|>',
    '%',
    '#',
    ':',
    '_',
    '+',
    '-',
    '*',
    '/',
    '^',
  ],
  engine: () => new REngine(),
  start: it`Preparazione di R`,
  console: it`Scrivi un’espressione o un’istruzione, per esempio mean(c(2, 4, 9))`,
  trace: 'r',
  voice: VOICE,
  // The instructions of each statement, asked when the view that shows them is open.
  translate: (recording, tracer) => scriptCode(recording, texts => tracer.translate(texts)),
  template: it`# Scrivi qui il tuo programma e premi Esegui.\n\n# Crea un vettore con quattro voti e lo chiama voti.\nvoti <- c(28, 30, 25, 27)\n# Calcola la media dei voti e la scrive.\nmean(voti)\n# Tiene soltanto i voti maggiori della media.\nvoti[voti > mean(voti)]\n`,
  errors: ERRORS,
  places(text) {
    return [...text.matchAll(/([^\s:]+\.[rR]):(\d+):\d+/g)].map(m => ({ path: m[1], line: Number(m[2]) }));
  },
  // A warning is worth an explanation too, when the program ends without errors.
  diagnose(text) {
    return { text, places: this.places(text), mild: /^(?:Avviso|Warning)\b/m.test(text) };
  },
  packages: {
    from: it`dal repository di webR, repo.r-wasm.org, che pubblica i pacchetti CRAN compilati per il browser`,
  },
  aside: {
    title: it`Banco di analisi`,
    text: it`Notebook R Markdown, progetti salvati, importazione guidata dei dati, elenco dei pacchetti e degli oggetti in memoria stanno nel banco di analisi, una pagina a parte che ha i propri file.`,
    link: it`Apri il banco di analisi`,
    href: 'r.html',
  },
  guide: [
    [
      it`Vedere l’esecuzione`,
      it`voti <- c(24, 30, 27)\nvoti + 1\nalti <- voti[voti >= 27]`,
      it`Al rallentatore percorre il programma una fase alla volta: Legge, Ricicla, Valuta, Filtra, Assegna, Stampa. Il banco mostra i calcoli su interi vettori, un elemento accanto all’altro: il più corto che si ripete, la condizione che lascia passare soltanto alcuni valori. Una freccia unisce ogni nome al suo vettore o alla sua tabella. Passo esegue un’istruzione; la barra del tempo riporta a qualunque passaggio; un punto di arresto, messo con F9 o con un clic sul numero della riga, ferma il programma in quel punto. Di un programma lungo si registrano 1000 passaggi per volta.`,
    ],
    [
      it`Assegnare`,
      it`x <- 5\nnome <- "Ada"\nvero <- x > 3`,
      it`La freccia <- dà un nome a un valore. Scrivendo soltanto il nome, R ne mostra il contenuto.`,
    ],
    [
      it`Vettori`,
      'v <- c(3, 8, 5)\nv * 2\nsum(v)\nlength(v)\n1:5',
      it`c() riunisce più valori. Le operazioni agiscono su tutti gli elementi insieme: spesso non serve un ciclo.`,
    ],
    [
      it`Scegliere elementi`,
      'v[1]\nv[v > 4]\nv[-1]',
      it`Le posizioni partono da 1. Una condizione tiene gli elementi per cui è vera; un numero negativo ne esclude uno.`,
    ],
    [
      it`Stampare`,
      it`print(v)\ncat("Totale:", sum(v), "\\n")\nsprintf("%.2f euro", 2.5)`,
      it`print scrive un oggetto con le posizioni fra parentesi quadre; cat scrive soltanto il testo, e "\\n" va a capo.`,
    ],
    [
      it`Leggere`,
      it`eta <- as.numeric(readline("Età? "))\nrighe <- readLines(file("stdin"))`,
      it`readline restituisce un testo: as.numeric lo converte. Il laboratorio chiede il valore quando il programma arriva a quel punto, o lo prende dalla scheda Ingresso.`,
    ],
    [
      it`Decidere`,
      it`if (x > 0) {\n  cat("positivo\\n")\n} else {\n  cat("negativo o zero\\n")\n}\nifelse(v > 4, "alto", "basso")`,
      it`if guarda una condizione sola; ifelse decide per ogni elemento di un vettore.`,
    ],
    [
      it`Ripetere`,
      it`for (i in 1:3) {\n  cat("giro", i, "\\n")\n}\nwhile (x > 0) x <- x - 1`,
      it`for assegna alla variabile un elemento alla volta.`,
    ],
    [
      it`Funzioni`,
      it`area <- function(base, altezza = 1) {\n  base * altezza\n}\narea(3, 2)`,
      it`L’ultimo valore calcolato è il risultato. Un argomento con il segno = ha un valore predefinito.`,
    ],
    [
      it`Tabelle`,
      it`d <- data.frame(nome = c("Ada", "Ugo"), voto = c(30, 24))\nd$voto\nd[d$voto > 25, ]\naggregate(voto ~ nome, d, mean)`,
      it`Una riga per osservazione, una colonna per variabile. Prima della virgola si scelgono le righe, dopo le colonne.`,
    ],
    [
      it`Grafici`,
      'plot(cars)\nhist(rnorm(200))\nabline(v = 0, col = "red")',
      it`I grafici compaiono fra i risultati. abline, lines e points aggiungono segni all’ultimo grafico.`,
    ],
    [
      'File',
      it`dati <- read.csv("dati.csv")\nhead(dati)\nwrite.csv(dati, "copia.csv", row.names = FALSE)`,
      it`Il file va prima caricato nel pannello File; quelli scritti dal programma compaiono lì.`,
    ],
    [
      it`Errori`,
      it`risultato <- tryCatch(log("x"),\n  error = function(e) NA)`,
      it`tryCatch esegue un’istruzione e indica che cosa fare se fallisce.`,
    ],
  ],
  limits: it`Ogni esecuzione comincia da un ambiente vuoto; la console continua con le variabili dell’ultimo programma. Sono inclusi i pacchetti di base di R. Gli altri, come ggplot2 e dplyr, si scaricano dopo una richiesta di conferma, se esistono compilati per il browser. Quando un programma chiede un valore, il laboratorio lo esegue di nuovo dall’inizio con le risposte già date e con gli stessi numeri casuali. Non sono disponibili le connessioni ad altri siti, i programmi esterni e i pacchetti con finestre grafiche.`,
};
