// The laboratory of C++. What each field means is in index.mjs.
import { it } from '../../common/i18n.mjs';
import { WorkerEngine } from '../engines/worker-engine.mjs';
import { bare } from '../page/highlight.mjs';

const ERRORS = [
  [
    /error: (?:use of undeclared identifier|unknown type name|no template named) '(\w+)'; did you mean 'std::\1'/,
    it`Manca std::`,
    m =>
      it`${m[1]} appartiene alla libreria standard: scrivi std::${m[1]}, oppure using namespace std; dopo gli #include.`,
  ],
  [
    /error: (?:use of undeclared identifier|unknown type name|no template named) '(cout|cin|endl|string|vector|map|set|cerr|getline|sort|pair|array)'/,
    it`Manca std::`,
    m =>
      it`${m[1]} appartiene alla libreria standard: scrivi std::${m[1]}, oppure using namespace std; dopo gli #include.`,
  ],
  [
    /error: no (?:type|member|template) named '(.+?)' in namespace 'std'; did you mean (?:simply )?'(.+?)'/,
    it`Nome sconosciuto`,
    m =>
      it`std::${m[1]} non esiste. Esiste ${m[2].startsWith('std::') ? m[2] : 'std::' + m[2]}: potrebbe essere un errore di battitura.`,
  ],
  [
    /error: no (?:type|member|template) named '(.+?)' in namespace 'std'/,
    it`Nome assente nella libreria`,
    m =>
      it`std::${m[1]} non esiste con questo nome, oppure si trova in un’intestazione che il programma non include. Controlla prima le lettere, poi gli #include.`,
  ],
  [
    /error: use of undeclared identifier '(.+?)'; did you mean '(.+?)'/,
    it`Nome sconosciuto`,
    m => it`${m[1]} non esiste. Esiste ${m[2]}: potrebbe essere un errore di battitura.`,
  ],
  [
    /error: use of undeclared identifier '(.+?)'/,
    it`Nome sconosciuto`,
    m =>
      it`${m[1]} non è stato dichiarato, oppure è stato dichiarato in un altro blocco di parentesi graffe. In C++ una variabile si dichiara con il suo tipo prima di usarla.`,
  ],
  [
    /error: expected ';'(.*)/,
    it`Manca un punto e virgola`,
    it`Ogni istruzione termina con il punto e virgola: di solito va aggiunto alla fine della riga indicata.`,
  ],
  [
    /error: expected '\}'|error: extraneous closing brace/,
    it`Parentesi graffe non bilanciate`,
    it`A ogni { corrisponde una }. Il rientro aiuta a trovare quella che manca.`,
  ],
  [
    /error: reference to '(.+?)' is ambiguous/,
    it`Nome già usato dalla libreria`,
    m =>
      it`Con using namespace std; il nome ${m[1]} indica anche std::${m[1]}. Cambia nome alla tua variabile o togli using namespace std;.`,
  ],
  [
    /error: cannot initialize a variable of type '(.+?)' with an? .*?of type '(.+?)'/,
    it`Tipi incompatibili`,
    m => it`La variabile è di tipo ${m[1]} ma il valore è di tipo ${m[2]}.`,
  ],
  [
    /error: assigning to '(.+?)' from incompatible type '(.+?)'/,
    it`Tipi incompatibili`,
    m => it`Un valore di tipo ${m[2]} non si può mettere in una variabile di tipo ${m[1]}.`,
  ],
  [
    /error: no matching function for call to '(.+?)'/,
    it`Argomenti non adatti`,
    m =>
      it`Nessuna versione di ${m[1]} accetta gli argomenti scritti nella chiamata: controlla numero e tipi.`,
  ],
  [
    /error: invalid operands to binary expression/,
    it`Operazione non definita`,
    it`I due valori hanno tipi per cui questa operazione non esiste.`,
  ],
  [
    /error: cannot assign to variable '(.+?)' with const-qualified type/,
    it`Valore costante`,
    m => it`${m[1]} è dichiarata const: il suo valore resta quello iniziale.`,
  ],
  [
    /error: '(.+?)' is a private member of '(.+?)'/,
    it`Membro privato`,
    m => it`${m[1]} si può usare soltanto nei metodi della classe ${m[2]}.`,
  ],
  [
    /Manca la funzione da cui comincia|The function from which the program starts is missing|undefined symbol: main|undefined symbol: __main_void|undefined symbol: __main_argc_argv/,
    it`Manca main`,
    it`Il programma comincia dalla funzione int main(): deve esserci in uno dei file.`,
  ],
  [
    /wasm-ld: error: .*undefined symbol: (fork|popen|exec\w*|signal|raise|pthread\w*|socket|connect|tmpfile|getpid|sigaction)\b/,
    it`Funzione non disponibile`,
    m => it`${m[1]} chiede un servizio del sistema operativo che nel browser non esiste.`,
  ],
  [
    /wasm-ld: error: .*undefined symbol: (.+)/,
    it`Funzione dichiarata e mai scritta`,
    m => it`${m[1]} è stata dichiarata, ma nessun file .cpp contiene il suo corpo.`,
  ],
  [
    /wasm-ld: error: duplicate symbol: (.+)/,
    it`Definizione ripetuta`,
    m => it`${m[1]} è definita in più di un file .cpp.`,
  ],
  [
    /'((?:windows|conio|dos|graphics|unistd|pthread|sys\/\w+|curses|ncurses|SDL\w*\/?\w*)\.h)' file not found/i,
    it`Intestazione non disponibile`,
    m =>
      it`<${m[1]}> appartiene a un sistema operativo o a una libreria esterna: nel laboratorio c’è soltanto la libreria standard di C++.`,
  ],
  [
    /'(generator|flat_map|flat_set|mdspan|stacktrace|spanstream|linalg)' file not found/,
    it`Intestazione non disponibile`,
    m => it`<${m[1]}> fa parte dello standard, ma il compilatore del laboratorio non la contiene ancora.`,
  ],
  [
    /file not found/,
    it`File non trovato`,
    it`Il nome scritto in #include non corrisponde a nessun file. Le intestazioni del progetto vanno fra virgolette, quelle della libreria fra < e >.`,
  ],
  [
    /runtime error: signed integer overflow/,
    it`Numero troppo grande`,
    it`Il risultato supera il massimo del tipo int, 2 147 483 647. Usa long long, e controlla che anche i fattori siano long long.`,
  ],
  [
    /runtime error: division by zero/,
    it`Divisione per zero`,
    it`Il divisore vale zero: controllalo prima di dividere.`,
  ],
  [
    /runtime error: index (-?\d+) out of bounds for type '(.+?)'/,
    it`Indice fuori dall’array`,
    m =>
      it`L’indice ${m[1]} non esiste in un array di tipo ${m[2]}: gli indici vanno da 0 alla dimensione meno uno.`,
  ],
  [
    /runtime error: .*null pointer/,
    it`Puntatore nullo`,
    it`Il puntatore vale nullptr, quindi non indica alcun oggetto. Va controllato, o assegnato, prima di usarlo.`,
  ],
  [
    /runtime error: execution reached the end of a value-returning function/,
    it`Manca un return`,
    it`La funzione promette un valore ma, in questo caso, termina senza return.`,
  ],
  [
    /Hardening assertion __n < size\(\)|index out of bounds/,
    it`Indice fuori dal contenitore`,
    it`L’elemento richiesto non esiste. Gli indici vanno da 0 a size() - 1.`,
  ],
  [
    /Hardening assertion !empty\(\)|called on (?:an )?empty/,
    it`Contenitore vuoto`,
    it`L’operazione richiede almeno un elemento: controlla prima con empty().`,
  ],
  [
    /Hardening assertion/,
    it`Uso non valido della libreria`,
    it`La libreria standard ha trovato un’operazione non consentita, per esempio su un elemento che non esiste.`,
  ],
  [
    /terminate called after throwing an instance of 'std::system_error'[\s\S]*?thread|thread constructor failed/,
    it`Thread non disponibili`,
    it`Nel laboratorio il programma ha un solo filo di esecuzione: std::thread e std::async con launch::async non possono crearne altri.`,
  ],
  [
    /terminate called after throwing an instance of 'std::out_of_range'/,
    it`Elemento inesistente`,
    it`at() ha ricevuto un indice o una chiave che il contenitore non ha.`,
  ],
  [
    /terminate called after throwing an instance of '(.+?)'/,
    it`Eccezione non gestita`,
    m => it`È stata lanciata un’eccezione di tipo ${m[1]} e nessun catch l’ha raccolta.`,
  ],
  [
    /Maximum call stack size exceeded/,
    it`Troppe chiamate una dentro l’altra`,
    it`La causa più comune è una ricorsione senza fine: serve un caso in cui la funzione restituisce un valore senza richiamarsi. Se quel caso c’è, la ricorsione è troppo profonda per il browser, che si ferma dopo qualche migliaio di livelli: un ciclo o un numero più piccolo risolvono.`,
  ],
  [
    /memory access out of bounds|table index is out of bounds/,
    it`Accesso alla memoria non valido`,
    it`Il programma ha usato un indirizzo fuori dalla propria memoria: un puntatore non inizializzato, già liberato o spostato oltre l’array. Accade anche con un array locale più grande di 1 MB: std::vector non ha questo limite.`,
  ],
  [
    /Assertion failed: (.+?) \(/,
    it`Condizione non rispettata`,
    m => it`assert ha trovato falsa la condizione ${m[1]}.`,
  ],
  [
    /(?:con|with) abort\(\)/,
    it`Programma interrotto`,
    it`abort() ferma il programma senza eseguire i distruttori e senza svuotare i file.`,
  ],
  [
    /warning: variable '(.+?)' is uninitialized/,
    it`Variabile senza valore iniziale`,
    m => it`${m[1]} viene letta prima di ricevere un valore: il contenuto è imprevedibile.`,
  ],
  [
    /warning: non-void function does not return a value/,
    it`Manca un return`,
    it`In almeno un caso la funzione termina senza restituire il valore promesso.`,
  ],
  [
    /warning: using the result of an assignment as a condition/,
    it`Assegnazione al posto del confronto`,
    it`Nella condizione c’è un solo =. Per confrontare si scrive ==.`,
  ],
  [
    /warning: comparison of integers of different signs/,
    it`Confronto fra int e size()`,
    it`size() è senza segno. Il confronto funziona finché i numeri sono positivi; un indice di tipo size_t toglie l’avviso.`,
  ],
];
// Names of the library and the header that declares them: the prepared headers of the laboratory hide a
// missing #include, which another compiler would not accept.
const HEADERS = {
  iostream: 'cout cin cerr endl',
  vector: 'vector',
  string: 'string to_string stoi stod getline',
  map: 'map multimap',
  set: 'set multiset',
  unordered_map: 'unordered_map',
  unordered_set: 'unordered_set',
  algorithm:
    'sort find count reverse max_element min_element binary_search transform for_each count_if find_if unique shuffle',
  numeric: 'accumulate iota',
  memory: 'unique_ptr shared_ptr make_unique make_shared weak_ptr',
  array: 'array',
  list: 'list',
  deque: 'deque',
  queue: 'queue priority_queue',
  stack: 'stack',
  fstream: 'ifstream ofstream fstream',
  sstream: 'stringstream ostringstream istringstream',
  iomanip: 'setw setprecision setfill put_money put_time',
  stdexcept: 'runtime_error invalid_argument out_of_range logic_error domain_error',
  functional: 'function',
  optional: 'optional nullopt',
  random: 'mt19937 random_device uniform_int_distribution normal_distribution',
  format: 'format',
  limits: 'numeric_limits',
  cmath: 'sqrt pow sin cos floor ceil round log exp hypot',
  cstring: 'strlen strcmp strcpy memcpy',
  bitset: 'bitset',
  utility: 'pair make_pair swap move',
  tuple: 'tuple make_tuple tie',
  variant: 'variant',
};
const GIVES = {
  iostream: ['string'],
  fstream: ['string'],
  sstream: ['string'],
  map: ['utility'],
  unordered_map: ['utility'],
  iomanip: [],
  stdexcept: ['string'],
  algorithm: ['utility'],
  queue: ['vector'],
  vector: [],
};

export default {
  id: 'cpp',
  name: 'C++',
  mark: 'C++',
  file: 'main.cpp',
  extensions: ['cpp', 'cc', 'cxx'],
  related: ['h', 'hpp'],
  grammar: 'cpp',
  comment: '// ',
  indent: '    ',
  opens: /[{(]\s*(?:\/\/.*)?$/,
  braces: true,
  symbols: [
    '{',
    '}',
    '(',
    ')',
    '[',
    ']',
    ';',
    '<',
    '>',
    '"',
    "'",
    '#',
    '=',
    '==',
    '!=',
    '&',
    '*',
    '::',
    '->',
    '+',
    '-',
    '/',
    '%',
  ],
  engine: () => new WorkerEngine('./cpp/worker.mjs'),
  trace: 'cpp',
  // The program that checks an exercise includes the one of the student, whose main gets another name.
  checkFile: 'verifica.cpp',
  checkPrefix: '#define main main_dello_studente\n#include "@PROGRAMMA@"\n#undef main\n',
  start: it`Preparazione del compilatore C++`,
  template: it`// Scrivi qui il tuo programma e premi Esegui.\n\n// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.\n#include <iostream>\n// Aggiunge string, il tipo dei testi.\n#include <string>\n\n// Il programma comincia da qui.\nint main() {\n    // Prepara una variabile che conterrà un testo.\n    std::string nome;\n    // Mostra la domanda.\n    std::cout << "Come ti chiami? ";\n    // Aspetta la risposta e la mette in nome.\n    std::cin >> nome;\n    // Saluta; \\n manda a capo.\n    std::cout << "Ciao, " << nome << "!\\n";\n}\n`,
  errors: ERRORS,
  places(text) {
    return [...text.matchAll(/^(?:\.\/)?([^\s:/][^:\n]*?\.(?:cpp|cc|cxx|h|hpp)):(\d+)(?::(\d+))?:/gim)].map(
      m => ({ path: m[1], line: Number(m[2]), column: Number(m[3]) || 0 }),
    );
  },
  // The first error, with its notes and its own place; an error inside the library is placed where the
  // program called it. Without errors, the first warning. mild: worth a word also when the program ends well.
  diagnose(text) {
    const parts = text.split(
      /^(?=[^\s:][^:\n]*:\d+(?::\d+)?: (?:fatal error|error|warning|runtime error): )/m,
    );
    const kind = part => /^[^\n]*?: (fatal error|error|warning|runtime error): /.exec(part)?.[1];
    const errors = parts.filter(part => /error/.test(kind(part) ?? ''));
    const stop =
      /^(?:terminate called|.*Hardening assertion|wasm-ld: error|Maximum call stack|.*out of bounds|Assertion failed|.*(?:con|with) abort\(\)|Manca la funzione|The function from which the program starts is missing)/m.test(
        text,
      );
    const first = errors[0] ?? (stop ? null : parts.find(part => kind(part) === 'warning'));
    if (!first)
      return {
        text: stop
          ? text
              .split('\n')
              .filter(line => !/: warning: /.test(line))
              .join('\n')
          : text,
        places: [...text.matchAll(/^Assertion failed: .*\(([^():\n]+): [^\n]*?: (\d+)\)/gm)].map(m => ({
          path: m[1],
          line: Number(m[2]),
        })),
      };
    return {
      text: first,
      places: [
        ...this.places(first).slice(0, 1),
        ...errors.filter(part => part !== first).flatMap(part => this.places(part).slice(0, 1)),
      ],
      mild: kind(first) === 'warning' || kind(first) === 'runtime error',
    };
  },
  summary(text) {
    return text.split('\n').find(line => /error:|terminate called|Hardening/.test(line)) ?? text;
  },
  // files: the whole program, whose own headers can include the names it uses.
  advice(source, files = []) {
    const readable = new TextDecoder();
    const headers = files
      .filter(([path]) => /\.(?:h|hpp)$/i.test(path))
      .map(([, bytes]) => readable.decode(bytes));
    const code =
      bare(source, 'cpp').replace(/^[ \t]*#.*$/gm, '') +
      '\n' +
      [...source.matchAll(/^[ \t]*#\s*include\s*<\w+>/gm)]
        .concat(
          /^[ \t]*#\s*include\s*"/m.test(source)
            ? headers.flatMap(text => [...text.matchAll(/^[ \t]*#\s*include\s*<\w+>/gm)])
            : [],
        )
        .map(m => m[0])
        .join('\n');
    const own = name =>
      new RegExp('[\\w>&*\\]]\\s+[*&]*' + name + '\\s*\\([^;{}]*\\)\\s*(?:const\\s*)?\\{').test(code);
    const included = new Set([...code.matchAll(/^[ \t]*#\s*include\s*<(\w+)>/gm)].map(m => m[1]));
    for (const name of [...included]) for (const other of GIVES[name] ?? []) included.add(other);
    const std = /using\s+namespace\s+std\b/.test(code);
    const missing = [];
    for (const [header, names] of Object.entries(HEADERS)) {
      if (included.has(header)) continue;
      const used = names
        .split(' ')
        .find(
          name =>
            new RegExp('\\bstd::' + name + '\\b').test(code) ||
            (std &&
              header !== 'cmath' &&
              new RegExp('(?<![\\w.>:])' + name + '\\s*[<(]').test(code) &&
              !own(name)),
        );
      if (used) missing.push([header, used]);
    }
    return missing.map(
      ([header, name]) =>
        it`Per usare std::${name} serve #include <${header}>. Qui il programma funziona lo stesso; altri compilatori lo respingono.`,
    );
  },
  guide: [
    [
      it`Vedere la memoria`,
      'int x = 1;\nint* p = &x;\nint& r = x;\nint* q = new int(5);\ndelete q;',
      it`Al rallentatore percorre il programma una fase alla volta: Legge, Valuta, Chiama, Crea, Assegna, Stampa. A sinistra ci sono le variabili delle funzioni in corso, con le ultime cifre del loro indirizzo; a destra array, contenitori e blocchi chiesti con new. Una freccia continua è un puntatore, una tratteggiata un riferimento. Dopo delete il blocco sparisce e il puntatore conserva un indirizzo non più valido. Passo esegue un’istruzione; la barra del tempo riporta a qualunque passaggio; F9 mette un punto di arresto. Il programma viene compilato una seconda volta con le istruzioni che servono a osservarlo.`,
    ],
    [
      it`Struttura`,
      it`#include <iostream>\n\nint main() {\n    std::cout << "Ciao\\n";\n    return 0;\n}`,
      it`Il programma comincia da main. Ogni istruzione termina con il punto e virgola.`,
    ],
    [
      it`Tipi`,
      it`int n = 5;\ndouble x = 2.5;\nchar c = 'a';\nbool ok = n > 3;\nstd::string s = "testo";`,
      it`Il tipo si dichiara una volta e non cambia. auto lo ricava dal valore iniziale.`,
    ],
    [
      it`Leggere e scrivere`,
      it`int n;\nstd::cin >> n;\nstd::cout << "Doppio: " << 2 * n << "\\n";`,
      it`std::getline(std::cin, s) legge una riga intera.`,
    ],
    [
      it`Decidere e ripetere`,
      'if (n > 0) { … } else { … }\nfor (int i = 0; i < n; i++) { … }\nwhile (n > 0) { n--; }',
      it`La condizione sta fra parentesi tonde.`,
    ],
    [
      it`Vettori`,
      'std::vector<int> v{3, 1, 2};\nv.push_back(5);\nfor (int x : v) std::cout << x << " ";\nstd::sort(v.begin(), v.end());',
      it`v.size() è il numero di elementi; v.at(i) controlla l’indice.`,
    ],
    [
      it`Funzioni`,
      it`double media(const std::vector<double>& v);\nvoid scambia(int& a, int& b);`,
      it`Con & la funzione lavora sulla variabile originale; const promette di non modificarla.`,
    ],
    [
      it`Puntatori`,
      'int x = 5;\nint* p = &x;\n*p = 7;\nauto q = std::make_unique<int>(3);',
      it`&x è l’indirizzo di x, *p è il valore a quell’indirizzo. unique_ptr libera la memoria da solo.`,
    ],
    [
      it`Classi`,
      it`class Conto {\npublic:\n    void versa(double e) { saldo += e; }\nprivate:\n    double saldo = 0;\n};`,
      it`I dati privati si usano soltanto attraverso i metodi.`,
    ],
    [
      it`Eccezioni`,
      'try { v.at(10); }\ncatch (const std::out_of_range& e) {\n    std::cerr << e.what();\n}',
      it`throw std::runtime_error("messaggio") segnala un errore.`,
    ],
  ],
  limits: it`Compilatore Clang 22, standard C++23, un solo processo: i thread, i socket e le librerie esterne non sono disponibili. Durante l’esecuzione vengono controllati gli indici di array e contenitori, i puntatori nulli, le divisioni per zero e i traboccamenti di int; la memoria già liberata e gli array creati con new non lo sono. Il programma è a 32 bit: long, i puntatori e size_t occupano 4 byte, per numeri oltre due miliardi serve long long. La ricorsione si ferma dopo qualche migliaio di livelli.`,
};
