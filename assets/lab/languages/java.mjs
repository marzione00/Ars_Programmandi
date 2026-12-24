import {WorkerEngine} from '../engines/worker-engine.mjs';
import {bare} from '../highlight.mjs';

// Where the classes that a program uses most are, for who forgets their import.
const PACKAGES=new Map(Object.entries({
  'java.util':'List ArrayList LinkedList Map HashMap TreeMap LinkedHashMap Set HashSet TreeSet LinkedHashSet Queue Deque ArrayDeque PriorityQueue Stack Vector Iterator Collection Collections Arrays Scanner Random Optional Objects Comparator StringJoiner BitSet UUID Date Locale Timer TimerTask NoSuchElementException InputMismatchException ConcurrentModificationException HexFormat',
  'java.util.function':'Function BiFunction Predicate BiPredicate Supplier Consumer BiConsumer UnaryOperator BinaryOperator IntFunction IntPredicate IntUnaryOperator IntBinaryOperator ToIntFunction',
  'java.util.stream':'Stream IntStream LongStream DoubleStream Collectors',
  'java.util.concurrent':'ExecutorService Executors Executor Future Callable CompletableFuture ExecutionException CountDownLatch CyclicBarrier Semaphore TimeUnit TimeoutException BlockingQueue LinkedBlockingQueue ArrayBlockingQueue ConcurrentHashMap ConcurrentLinkedQueue CopyOnWriteArrayList ThreadLocalRandom ForkJoinPool RecursiveTask RecursiveAction ScheduledExecutorService',
  'java.util.concurrent.atomic':'AtomicInteger AtomicLong AtomicBoolean AtomicReference',
  'java.util.concurrent.locks':'Lock ReentrantLock Condition ReadWriteLock ReentrantReadWriteLock',
  'java.util.regex':'Pattern Matcher',
  'java.io':'File IOException UncheckedIOException FileNotFoundException BufferedReader BufferedWriter FileReader FileWriter InputStreamReader PrintWriter InputStream OutputStream ByteArrayOutputStream',
  'java.nio.file':'Files Path Paths','java.nio.charset':'StandardCharsets','java.math':'BigInteger BigDecimal MathContext RoundingMode',
  'java.time':'LocalDate LocalTime LocalDateTime Duration Instant Period DayOfWeek Month','java.text':'DecimalFormat NumberFormat SimpleDateFormat','java.security':'MessageDigest SecureRandom NoSuchAlgorithmException',
}).flatMap(([pack,names])=>names.split(' ').map(name=>[name,pack])));
const ERRORS=[
  [/error: ';' expected/,'Manca un punto e virgola','Ogni istruzione termina con il punto e virgola: di solito va aggiunto alla fine della riga indicata.'],
  [/error: reached end of file while parsing/,'Manca una parentesi graffa','Il file finisce prima che tutte le { siano state chiuse da una }.'],
  [/error: package (\w+) does not exist/,'Nome sconosciuto',m=>`${m[1]} non esiste. ${/^s[a-z]{3,6}$/i.test(m[1])&&m[1]!=='System'?'Forse volevi scrivere System, con la S maiuscola e la y dopo la S.':'Controlla le lettere, maiuscole comprese; se è una classe tua, il suo file deve essere nel progetto.'}`],
  [/error: package ([\w.]+\.[\w.]+) does not exist/,'Libreria non disponibile',m=>`Il package ${m[1]} non è nella libreria del laboratorio, oppure il nome è scritto in modo diverso.`],
  [/error: unclosed string literal/,'Virgolette non chiuse','Un testo comincia e finisce con le virgolette doppie, sulla stessa riga. Su più righe si usano tre virgolette all’inizio e alla fine.'],
  [/error: (?:unclosed|empty) character literal/,'Carattere scritto male','Fra apici semplici va un solo carattere, come \'a\'. Un testo va fra virgolette doppie.'],
  [/error: illegal character: '?\\u20(?:1[89]|1[cd])'?|error: illegal character: '[“”‘’]'/i,'Virgolette tipografiche','Le virgolette curve vengono da un documento di testo. In un programma servono quelle dritte: riscrivile dalla tastiera.'],
  [/error: illegal character/,'Carattere non valido','Il programma contiene un segno che Java non conosce, spesso copiato da un documento. Riscrivi quel punto dalla tastiera.'],
  [/error: not a statement/,'Non è un’istruzione','La riga calcola o nomina qualcosa senza usarlo. Forse manca un =, una chiamata con le parentesi tonde o un operatore.'],
  [/error: 'else' without 'if'/,'else senza if','Prima di else deve finire il blocco di un if. Un punto e virgola dopo la condizione, o una graffa in più, lo chiude troppo presto.'],
  [/error: <identifier> expected/,'Manca un nome','Java aspettava un nome. Accade quando un’istruzione è scritta fuori da un metodo, o quando a un parametro manca il tipo o il nome.'],
  [/error: '([()\[\]{])' expected|error: '\)' or ',' expected/,'Parentesi mancante','A ogni parentesi aperta ne corrisponde una chiusa: controlla la riga indicata, da sinistra a destra.'],
  [/error: illegal start of (?:expression|type)/,'Espressione incompleta','Il punto indicato comincia con un segno che lì non può stare. Spesso manca un operando, oppure la graffa che chiude il metodo precedente.'],
  [/error: integer number too large/,'Numero troppo grande','Il numero supera il massimo del tipo int, 2 147 483 647. Con una L alla fine è di tipo long: 3000000000L.'],
  [/error: bad operand types for binary operator '(.+?)'[\s\S]*?first type:\s+(\S+)[\s\S]*?second type:\s+(\S+)/,'Operazione non definita',m=>`L’operatore ${m[1]} non si applica a un valore di tipo ${m[2].split('.').at(-1)} e uno di tipo ${m[3].split('.').at(-1)}.`],
  [/error: bad operand type/,'Operazione non definita','L’operatore non si applica a un valore di questo tipo.'],
  [/error: cannot assign a value to final variable (\w+)/,'Valore costante',m=>`${m[1]} è dichiarata final: il suo valore resta quello iniziale.`],
  [/error: (?:method|constructor) (\S+) in (?:class|record|interface|enum) (\S+) cannot be applied to given types/,'Argomenti non adatti',m=>`Confronta la chiamata di ${m[1]} con la sua definizione in ${m[2]}: numero, ordine e tipo degli argomenti devono corrispondere.`],
  [/error: no suitable (?:method|constructor) found for (\w+)/,'Argomenti non adatti',m=>`Nessuna versione di ${m[1]} accetta gli argomenti scritti nella chiamata.`],
  [/error: (?:int|double|long|char|boolean|byte|short|float) cannot be dereferenced/,'Non è un oggetto','Un valore di un tipo semplice, come int, non ha metodi. Per confrontare due numeri si usa ==.'],
  [/error: array required, but (\S+) found/,'Non è un array',m=>`Le parentesi quadre si usano con gli array, qui c’è un valore di tipo ${m[1].split('.').at(-1)}. Per una List si scrive get(i), per un testo charAt(i).`],
  [/error: unreachable statement/,'Istruzione mai raggiunta','Dopo return, break, continue o un ciclo senza uscita le istruzioni seguenti non vengono mai eseguite.'],
  [/error: (?:method|variable|class) (\S+) is already defined/,'Nome già usato',m=>`${m[1]} è già stato dichiarato in questo punto del programma: scegli un altro nome.`],
  [/error: call to super must be first|error: constructor (\w+) in class/,'Costruttore della superclasse','La classe da cui si eredita non ha un costruttore senza argomenti: nella prima riga del costruttore va scritto super(…) con i valori che richiede.'],
  [/error: (?:class, interface,|unnamed class|implicitly declared)/,'Parentesi graffa di troppo','Una } ha chiuso la classe prima del previsto.'],
  [/error: class (\w+) is public, should be declared in a file named (\S+)/,'Nome del file diverso dalla classe',m=>`Una classe pubblica sta in un file con il suo nome: ${m[1]} va in ${m[2]}.`],
  [/cannot find symbol[\s\S]*?symbol:\s+method exit\(/,'Metodo sconosciuto','Controlla il nome del metodo e gli argomenti.'],
  [/cannot find symbol[\s\S]*?symbol:\s+class (ObjectOutputStream|ObjectInputStream|Process|ProcessBuilder|FileChannel|HttpClient|JFrame|JPanel|JOptionPane|Graphics|Graphics2D|Robot|Desktop|Socket|Phaser|StampedLock|Cipher|KeyStore)\b/,'Classe non disponibile',m=>`${m[1]} esiste in Java, ma la libreria del laboratorio non la contiene.`],
  [new RegExp(`cannot find symbol\\s+symbol:\\s+(?:class|variable) (${[...PACKAGES.keys()].join('|')})\\b`),'Import mancante',m=>`${m[1]} si trova nel pacchetto ${PACKAGES.get(m[1])}. All’inizio del file serve import ${PACKAGES.get(m[1])}.${m[1]};`],
  [/cannot find symbol[\s\S]*?symbol:\s+class (string|boolen|Int|integer|system|scanner|arraylist)\b/,'Nome sconosciuto',m=>`${m[1]} non esiste. Java distingue le maiuscole: esiste ${{string:'String',boolen:'boolean',Int:'int, oppure Integer',integer:'Integer',system:'System',scanner:'Scanner',arraylist:'ArrayList'}[m[1]]}.`],
  [/cannot find symbol[\s\S]*?symbol:\s+(variable|method|class) ([^\n]+)/,'Nome sconosciuto',m=>`${{variable:'La variabile',method:'Il metodo',class:'La classe'}[m[1]]} ${m[2]} non esiste con questo nome. ${m[1]==='class'?'Potrebbe mancare un import, per esempio import java.util.*;':m[1]==='method'?'Controlla maiuscole e minuscole, e il numero e il tipo degli argomenti.':'Controlla maiuscole e minuscole. Una variabile vale soltanto nel blocco di graffe in cui è dichiarata, dal punto della dichiarazione in poi.'}`],
  [/incompatible types: possible lossy conversion from (\w+) to (\w+)/,'Conversione con perdita',m=>`Un ${m[1]} non entra sempre in un ${m[2]}. Se la perdita è voluta scrivi (${m[2]}) davanti al valore.`],
  [/incompatible types: (.+?) cannot be converted to (\S+)/,'Tipi incompatibili',m=>`Un valore di tipo ${m[1]} non si può usare dove serve ${m[2]}.`],
  [/variable (\w+) might not have been initialized/,'Variabile senza valore',m=>`C’è un percorso in cui ${m[1]} viene letta prima di ricevere un valore.`],
  [/variable (\w+) is already defined/,'Variabile dichiarata due volte',m=>`${m[1]} esiste già: per cambiarne il valore si scrive ${m[1]} = …, senza il tipo.`],
  [/missing return statement/,'Manca un return','In almeno un caso il metodo termina senza restituire il valore promesso.'],
  [/non-static (?:method|variable) (\S+) cannot be referenced from a static context/,'Serve un oggetto',m=>`${m[1]} appartiene agli oggetti della classe, mentre main è static: crea prima un oggetto con new.`],
  [/unreported exception (\S+);/,'Eccezione da dichiarare',m=>`Il metodo può lanciare ${m[1]}: racchiudi la chiamata in try/catch oppure aggiungi throws ${m[1]} al metodo.`],
  [/\b(\w+) is not abstract and does not override abstract method (\S+)/,'Metodo mancante',m=>`La classe ${m[1]} ha promesso di fornire ${m[2]} ma non lo contiene.`],
  [/has private access in (\w+)/,'Membro privato',m=>`Un membro privato si usa soltanto dentro la classe ${m[1]}: dall’esterno serve un metodo pubblico.`],
  [/Manca il metodo da cui comincia/,'Manca main','Il programma comincia da public static void main(String[] args), dentro una classe pubblica.'],
  [/ArrayIndexOutOfBoundsException: Index (-?\d+) out of bounds for length (\d+)/,'Indice fuori dall’array',m=>m[2]==='0'?`L’array è vuoto e non ha alcun elemento: è stato chiesto l’elemento ${m[1]}. args è vuoto quando il programma parte senza argomenti, come qui.`:`L’array ha ${m[2]} elementi, quindi gli indici vanno da 0 a ${m[2]-1}. È stato chiesto l’elemento ${m[1]}.`],
  [/(?:StringIndexOutOfBounds|IndexOutOfBounds)Exception/,'Posizione inesistente','La posizione richiesta è fuori dalla lista o dal testo. Gli indici vanno da 0 alla lunghezza meno uno.'],
  [/NullPointerException/,'Riferimento nullo','La variabile vale null, quindi non indica alcun oggetto. Va assegnata con new, o controllata, prima di usarla.'],
  [/ArithmeticException(?!: \/ by zero)(.*)/,'Calcolo non possibile',m=>!m[1].trim()||/overflow/.test(m[1])?'Il risultato non entra nel tipo usato per il calcolo.':'Il risultato non si può scrivere in modo esatto: con BigDecimal la divisione richiede il numero di cifre e il modo di arrotondare.'],
  [/ArithmeticException/,'Divisione per zero','Il divisore intero vale zero: controllalo prima di dividere.'],
  [/ClassCastException: (?!class \S+ cannot be cast to class java\.lang\.Comparable)/,'Conversione non valida','L’oggetto non è del tipo indicato fra parentesi. instanceof permette di controllarlo prima.'],
  [/ClassCastException/,'Oggetti senza un ordine','La libreria deve ordinare gli oggetti e non sa come. La loro classe implementa Comparable, oppure si passa un Comparator.'],
  [/(?:MissingFormatArgument)Exception: Format specifier '(.+?)'/,'Manca un valore per il formato',m=>`Il testo di printf contiene ${m[1]}, ma dopo il testo non c’è un valore per quel posto.`],
  [/IllegalFormatConversionException: (\w) != (\S+)/,'Formato non adatto al valore',m=>`%${m[1]} non accetta un valore di tipo ${m[2].split('.').at(-1)}. %d è per gli interi, %f per i numeri con decimali, %s per qualunque valore.`],
  [/UnknownFormatConversionException/,'Formato sconosciuto','Dopo % va una lettera come d, f, s o n. Il segno di percentuale si scrive %%.'],
  [/NumberFormatException/,'Il testo non è un numero','Il testo da convertire contiene caratteri che non appartengono a un numero.'],
  [/InputMismatchException/,'Valore di tipo diverso','Il programma aspettava un numero e ha ricevuto altro. nextInt legge numeri interi, nextDouble numeri con il punto decimale: 2.5 e non 2,5.'],
  [/NoSuchElementException/,'Non c’è altro da leggere','L’ingresso o la raccolta non contengono altri elementi.'],
  [/ConcurrentModificationException/,'Lista modificata durante il ciclo','Mentre un ciclo for-each scorre una lista, la lista non può cambiare. removeIf evita il problema.'],
  [/StackOverflowError/,'Troppe chiamate una dentro l’altra','La causa più comune è una ricorsione senza fine: serve un caso in cui il metodo restituisce un valore senza richiamarsi. Se quel caso c’è, la ricorsione è troppo profonda per il browser, che si ferma dopo qualche migliaio di livelli.'],
  [/UnsupportedOperationException/,'Raccolta non modificabile','List.of e Arrays.asList producono liste che non si possono allungare. new ArrayList<>(…) ne crea una modificabile.'],
  [/FileNotFoundException|NoSuchFileException/,'File non trovato','Il file deve trovarsi nella stessa cartella del programma. Il pannello File mostra quelli presenti.'],
  [/Exception in thread "main" (\S+?)(?::|\s|$)/,'Eccezione non gestita',m=>`È stata lanciata un’eccezione di tipo ${m[1].split('.').at(-1)} e nessun catch l’ha raccolta.`],
];

export default {
  id:'java',name:'Java',mark:'Jv',file:'Main.java',checkFile:'Verifica.java',extensions:['java'],grammar:'java',comment:'// ',indent:'    ',
  opens:/[{(]\s*(?:\/\/.*)?$/,braces:true,
  symbols:['{','}','(',')','[',']',';','.','"','<','>','=','==','!=','+','-','*','/','%','@'],
  engine:()=>new WorkerEngine('./java.worker.mjs'),
  trace:'java',
  start:'Preparazione del compilatore Java',
  template:'// Scrivi qui il tuo programma e premi Esegui.\n\n// Rende disponibile Scanner, che legge dalla tastiera.\nimport java.util.Scanner;\n\n// In Java tutto il codice sta dentro una classe: questa si chiama Main.\npublic class Main {\n    // Il programma comincia da qui.\n    public static void main(String[] args) {\n        // Prepara la lettura dalla tastiera.\n        Scanner tastiera = new Scanner(System.in);\n        // Mostra la domanda.\n        System.out.print("Come ti chiami? ");\n        // Aspetta la risposta e la chiama nome.\n        String nome = tastiera.nextLine();\n        // Saluta: il segno + unisce i testi.\n        System.out.println("Ciao, " + nome + "!");\n    }\n}\n',
  errors:ERRORS,
  places(text){return [...text.matchAll(/^([^\s:][^\s:]*\.java):(\d+):/gm)].map(m=>({path:m[1],line:Number(m[2])})).concat([...text.matchAll(/\bat [\w.$<>]+\((\w+\.java):(\d+)\)/g)].map(m=>({path:m[1],line:Number(m[2])})));},
  // While compiling, the first error; while running, the exception that stopped the program.
  diagnose(text){
    const at=text.lastIndexOf('Exception in thread "main"');
    if(at>=0){const last=text.slice(at);return {text:last,places:this.places(last)};}
    const parts=text.split(/^(?=[^\s:][^\s:]*\.java:\d+: (?:error|warning): )/m),errors=parts.filter(part=>/^[^\n]*?: error: /.test(part));
    return {text:errors[0]??text,places:errors.flatMap(part=>this.places(part).slice(0,1))};
  },
  summary(text){return text.split('\n').find(line=>/error:|Exception in thread/.test(line))??text;},
  // A single file can have any name, as with `java Prova.java`; javac wants the name of the public class, and a
  // program with more files goes through javac.
  advice(source,files=[],path=''){
    if(files.filter(([name])=>/\.java$/i.test(name)).length<2)return [];
    const file=path.split('/').at(-1),name=/^\s*public\s+(?:(?:final|abstract|sealed|strictfp|non-sealed)\s+)*(?:class|interface|enum|record)\s+([\w$]+)/m.exec(bare(source,'java'))?.[1];
    return !name||file===name+'.java'?[]:[`La classe pubblica ${name} sta nel file ${file}: in un programma con più file javac la vuole in ${name}.java.`];
  },
  guide:[
    ['Vedere la memoria','Punto a = new Punto(1, 2);\nPunto b = a;\nb.sposta(3, 0);\na = null;','Al rallentatore percorre il programma una fase alla volta: Legge, Valuta, Chiama, Crea, Assegna, Stampa. A sinistra c’è lo stack, con un riquadro per ogni metodo in corso; a destra lo heap con oggetti, array e raccolte. Una variabile di tipo semplice contiene il suo valore, le altre un riferimento: con b = a le frecce arrivano allo stesso oggetto, e una modifica si vede da entrambe. Un’eccezione risale da un metodo a chi l’ha chiamato finché un catch la raccoglie; un oggetto che nessuno indica più può essere liberato dal garbage collector. Passo esegue un’istruzione; la barra del tempo riporta a qualunque passaggio; F9 mette un punto di arresto.'],
    ['Struttura','public class Main {\n    public static void main(String[] args) {\n        System.out.println("Ciao");\n    }\n}','Il file ha lo stesso nome della classe pubblica: Main.java. Un programma di un solo file funziona anche con un nome diverso.'],
    ['Tipi','int n = 5;\ndouble x = 2.5;\nchar c = \'a\';\nboolean ok = n > 3;\nString s = "testo";','I tipi con la minuscola contengono il valore, quelli con la maiuscola sono oggetti.'],
    ['Leggere','Scanner t = new Scanner(System.in);\nint n = t.nextInt();\nString riga = t.nextLine();','Serve import java.util.Scanner;.'],
    ['Decidere e ripetere','if (n > 0) { … } else { … }\nfor (int i = 0; i < n; i++) { … }\nwhile (n > 0) { n--; }','La condizione sta fra parentesi tonde ed è di tipo boolean.'],
    ['Array e liste','int[] v = {3, 1, 2};\nList<String> l = new ArrayList<>();\nl.add("uno");\nfor (String s : l) System.out.println(s);','v.length per gli array, l.size() per le liste.'],
    ['Confrontare testi','if (nome.equals("Ada")) { … }','== confronta i riferimenti, equals confronta il contenuto.'],
    ['Classi','class Conto {\n    private double saldo;\n    Conto(double iniziale) { saldo = iniziale; }\n    double getSaldo() { return saldo; }\n}','Il costruttore ha il nome della classe e prepara l’oggetto creato con new.'],
    ['Interfacce','interface Forma { double area(); }\nrecord Quadrato(double lato) implements Forma {\n    public double area() { return lato * lato; }\n}','Una interfaccia elenca i metodi che una classe si impegna a fornire.'],
    ['Thread','Thread t = new Thread(() -> System.out.println("ciao"));\nt.start();\nt.join();\nsynchronized (conto) { conto.versa(10); }','start avvia un’altra attività, join aspetta che finisca. Al rallentatore si vede quando il lavoro passa da un thread all’altro.'],
    ['Eccezioni','try {\n    int n = Integer.parseInt(testo);\n} catch (NumberFormatException e) {\n    System.out.println("Non è un numero");\n}','throw new IllegalArgumentException("messaggio") segnala un errore.'],
  ],
  limits:'Compilatore javac 25 e libreria di TeaVM: sono presenti java.lang, java.util, java.io e una parte di java.time, java.math e java.nio.file. I thread si alternano uno alla volta: il lavoro passa a un altro quando il primo aspetta, con sleep, join, wait o synchronized. Ci sono anche i gruppi di thread di java.util.concurrent, con ExecutorService, CompletableFuture e i lock, e le impronte di MessageDigest. Mancano alcune classi, fra cui ObjectOutputStream e ProcessBuilder, e le finestre grafiche di AWT, Swing e JavaFX. printf e String.format scrivono i decimali con il punto, come con Locale.US; su un computer italiano Java usa la virgola. I numeri in ingresso si scrivono con il punto. Una ricorsione troppo profonda ferma il programma e non si raccoglie con catch. Non sono disponibili connessioni di rete, reflection completa e librerie esterne.',
};
