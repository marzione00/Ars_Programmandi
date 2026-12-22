import {WorkerEngine} from '../engines/worker-engine.mjs';

const ERRORS=[
  [/error: use of undeclared identifier '(cout|cin|endl|string|vector|map|cerr)'/,'Manca std::',m=>`${m[1]} appartiene alla libreria standard: scrivi std::${m[1]}, oppure using namespace std; dopo gli #include.`],
  [/error: no (?:type|member|template) named '(.+?)' in namespace 'std'/,'Manca un #include',m=>`std::${m[1]} si trova in un’intestazione che il programma non include.`],
  [/error: use of undeclared identifier '(.+?)'; did you mean '(.+?)'/,'Nome sconosciuto',m=>`${m[1]} non esiste. Esiste ${m[2]}: potrebbe essere un errore di battitura.`],
  [/error: use of undeclared identifier '(.+?)'/,'Nome sconosciuto',m=>`${m[1]} non è stato dichiarato, oppure è stato dichiarato in un altro blocco di parentesi graffe. In C++ una variabile si dichiara con il suo tipo prima di usarla.`],
  [/error: expected ';'(.*)/,'Manca un punto e virgola','Ogni istruzione termina con il punto e virgola. La riga da correggere è spesso quella prima della riga indicata.'],
  [/error: expected '\}'|error: extraneous closing brace/,'Parentesi graffe non bilanciate','A ogni { corrisponde una }. Il rientro aiuta a trovare quella che manca.'],
  [/error: reference to '(.+?)' is ambiguous/,'Nome già usato dalla libreria',m=>`Con using namespace std; il nome ${m[1]} indica anche std::${m[1]}. Cambia nome alla tua variabile o togli using namespace std;.`],
  [/error: cannot initialize a variable of type '(.+?)' with an? .*?of type '(.+?)'/,'Tipi incompatibili',m=>`La variabile è di tipo ${m[1]} ma il valore è di tipo ${m[2]}.`],
  [/error: assigning to '(.+?)' from incompatible type '(.+?)'/,'Tipi incompatibili',m=>`Un valore di tipo ${m[2]} non si può mettere in una variabile di tipo ${m[1]}.`],
  [/error: no matching function for call to '(.+?)'/,'Argomenti non adatti',m=>`Nessuna versione di ${m[1]} accetta gli argomenti scritti nella chiamata: controlla numero e tipi.`],
  [/error: invalid operands to binary expression/,'Operazione non definita','I due valori hanno tipi per cui questa operazione non esiste.'],
  [/error: cannot assign to variable '(.+?)' with const-qualified type/,'Valore costante',m=>`${m[1]} è dichiarata const: il suo valore resta quello iniziale.`],
  [/error: '(.+?)' is a private member of '(.+?)'/,'Membro privato',m=>`${m[1]} si può usare soltanto nei metodi della classe ${m[2]}.`],
  [/undefined symbol: main|undefined symbol: __main_void|undefined symbol: __main_argc_argv/,'Manca main','Il programma comincia dalla funzione int main(): deve esserci in uno dei file.'],
  [/wasm-ld: error: .*undefined symbol: (.+)/,'Funzione dichiarata e mai scritta',m=>`${m[1]} è stata dichiarata, ma nessun file .cpp contiene il suo corpo.`],
  [/wasm-ld: error: duplicate symbol: (.+)/,'Definizione ripetuta',m=>`${m[1]} è definita in più di un file .cpp.`],
  [/file not found/,'File non trovato','Il nome scritto in #include non corrisponde a nessun file. Le intestazioni del progetto vanno fra virgolette, quelle della libreria fra < e >.'],
  [/runtime error: signed integer overflow/,'Numero troppo grande','Il risultato supera il massimo del tipo int, 2 147 483 647. Usa long long, e controlla che anche i fattori siano long long.'],
  [/runtime error: division by zero/,'Divisione per zero','Il divisore vale zero: controllalo prima di dividere.'],
  [/runtime error: index (-?\d+) out of bounds for type '(.+?)'/,'Indice fuori dall’array',m=>`L’indice ${m[1]} non esiste in un array di tipo ${m[2]}: gli indici vanno da 0 alla dimensione meno uno.`],
  [/runtime error: .*null pointer/,'Puntatore nullo','Il puntatore vale nullptr, quindi non indica alcun oggetto. Va controllato, o assegnato, prima di usarlo.'],
  [/runtime error: execution reached the end of a value-returning function/,'Manca un return','La funzione promette un valore ma, in questo caso, termina senza return.'],
  [/Hardening assertion __n < size\(\)|index out of bounds/,'Indice fuori dal contenitore','L’elemento richiesto non esiste. Gli indici vanno da 0 a size() - 1.'],
  [/Hardening assertion !empty\(\)|called on (?:an )?empty/,'Contenitore vuoto','L’operazione richiede almeno un elemento: controlla prima con empty().'],
  [/Hardening assertion/,'Uso non valido della libreria','La libreria standard ha trovato un’operazione non consentita, per esempio su un elemento che non esiste.'],
  [/terminate called after throwing an instance of 'std::out_of_range'/,'Elemento inesistente','at() ha ricevuto un indice o una chiave che il contenitore non ha.'],
  [/terminate called after throwing an instance of '(.+?)'/,'Eccezione non gestita',m=>`È stata lanciata un’eccezione di tipo ${m[1]} e nessun catch l’ha raccolta.`],
  [/Maximum call stack size exceeded/,'Ricorsione senza fine','La funzione richiama se stessa troppe volte. Serve un caso in cui restituisce un valore senza richiamarsi.'],
  [/memory access out of bounds|table index is out of bounds/,'Accesso alla memoria non valido','Il programma ha usato un indirizzo fuori dalla propria memoria: un puntatore non inizializzato, già liberato o spostato oltre l’array.'],
  [/warning: variable '(.+?)' is uninitialized/,'Variabile senza valore iniziale',m=>`${m[1]} viene letta prima di ricevere un valore: il contenuto è imprevedibile.`],
  [/warning: non-void function does not return a value/,'Manca un return','In almeno un caso la funzione termina senza restituire il valore promesso.'],
  [/warning: using the result of an assignment as a condition/,'Assegnazione al posto del confronto','Nella condizione c’è un solo =. Per confrontare si scrive ==.'],
  [/warning: comparison of integers of different signs/,'Confronto fra int e size()','size() è senza segno. Il confronto funziona finché i numeri sono positivi; un indice di tipo size_t toglie l’avviso.'],
];
// Names of the library and the header that declares them: the prepared headers of the laboratory hide a
// missing #include, which another compiler would not accept.
const HEADERS={iostream:'cout cin cerr endl',vector:'vector',string:'string to_string stoi stod getline',map:'map multimap',set:'set multiset',unordered_map:'unordered_map',unordered_set:'unordered_set',algorithm:'sort find count reverse max_element min_element binary_search transform for_each count_if find_if unique shuffle',numeric:'accumulate iota',memory:'unique_ptr shared_ptr make_unique make_shared weak_ptr',array:'array',list:'list',deque:'deque',queue:'queue priority_queue',stack:'stack',fstream:'ifstream ofstream fstream',sstream:'stringstream ostringstream istringstream',iomanip:'setw setprecision setfill fixed',stdexcept:'runtime_error invalid_argument out_of_range logic_error domain_error',functional:'function',optional:'optional nullopt',random:'mt19937 random_device uniform_int_distribution normal_distribution',format:'format',limits:'numeric_limits',cmath:'sqrt pow sin cos abs floor ceil round log exp',utility:'pair make_pair swap move',tuple:'tuple make_tuple tie',variant:'variant'};
const GIVES={iostream:['string','iomanip'],fstream:['string'],sstream:['string'],map:['utility'],unordered_map:['utility'],iomanip:[],stdexcept:['string'],algorithm:['utility'],queue:['vector'],vector:[]};

export default {
  id:'cpp',name:'C++',mark:'C++',file:'main.cpp',extensions:['cpp','cc','cxx'],related:['h','hpp'],grammar:'cpp',comment:'// ',indent:'    ',
  opens:/[{(]\s*(?:\/\/.*)?$/,braces:true,
  symbols:['{','}','(',')','[',']',';','<','>','"','\'','#','=','==','!=','&','*','::','->','+','-','/','%'],
  engine:()=>new WorkerEngine('./cpp.worker.mjs'),
  // The program that checks an exercise includes the one of the student, whose main gets another name.
  checkFile:'verifica.cpp',checkPrefix:'#define main main_dello_studente\n#include "@PROGRAMMA@"\n#undef main\n',
  start:'Preparazione del compilatore C++',
  template:'#include <iostream>\n#include <string>\n\nint main() {\n    std::string nome;\n    std::cout << "Come ti chiami? ";\n    std::cin >> nome;\n    std::cout << "Ciao, " << nome << "!\\n";\n    return 0;\n}\n',
  errors:ERRORS,
  places(text){return [...text.matchAll(/^([^\s:/][^\s:]*\.(?:cpp|cc|cxx|h|hpp)):(\d+)(?::(\d+))?:/gm)].map(m=>({path:m[1],line:Number(m[2]),column:Number(m[3])||0}));},
  summary(text){return text.split('\n').find(line=>/error:|terminate called|Hardening/.test(line))??text;},
  advice(code){
    const included=new Set([...code.matchAll(/^\s*#\s*include\s*<(\w+)>/gm)].map(m=>m[1]));
    for(const name of [...included])for(const other of GIVES[name]??[])included.add(other);
    const std=/using\s+namespace\s+std\b/.test(code),missing=[];
    for(const [header,names] of Object.entries(HEADERS)){
      if(included.has(header))continue;
      const used=names.split(' ').find(name=>new RegExp('\\bstd::'+name+'\\b').test(code)||std&&header!=='cmath'&&new RegExp('(?<![\\w.>:])'+name+'\\s*[<(]').test(code)&&!new RegExp('\\b(?:int|double|void|bool|auto|float|long|char)\\s+'+name+'\\s*\\(').test(code));
      if(used)missing.push([header,used]);
    }
    return missing.map(([header,name])=>`Per usare std::${name} serve #include <${header}>. Qui il programma funziona lo stesso, con altri compilatori potrebbe non essere accettato.`);
  },
  guide:[
    ['Struttura','#include <iostream>\n\nint main() {\n    std::cout << "Ciao\\n";\n    return 0;\n}','Il programma comincia da main. Ogni istruzione termina con il punto e virgola.'],
    ['Tipi','int n = 5;\ndouble x = 2.5;\nchar c = \'a\';\nbool ok = n > 3;\nstd::string s = "testo";','Il tipo si dichiara una volta e non cambia. auto lo ricava dal valore iniziale.'],
    ['Leggere e scrivere','int n;\nstd::cin >> n;\nstd::cout << "Doppio: " << 2 * n << "\\n";','std::getline(std::cin, s) legge una riga intera.'],
    ['Decidere e ripetere','if (n > 0) { … } else { … }\nfor (int i = 0; i < n; i++) { … }\nwhile (n > 0) { n--; }','La condizione sta fra parentesi tonde.'],
    ['Vettori','std::vector<int> v{3, 1, 2};\nv.push_back(5);\nfor (int x : v) std::cout << x << " ";\nstd::sort(v.begin(), v.end());','v.size() è il numero di elementi; v.at(i) controlla l’indice.'],
    ['Funzioni','double media(const std::vector<double>& v);\nvoid scambia(int& a, int& b);','Con & la funzione lavora sulla variabile originale; const promette di non modificarla.'],
    ['Puntatori','int x = 5;\nint* p = &x;\n*p = 7;\nauto q = std::make_unique<int>(3);','&x è l’indirizzo di x, *p è il valore a quell’indirizzo. unique_ptr libera la memoria da solo.'],
    ['Classi','class Conto {\npublic:\n    void versa(double e) { saldo += e; }\nprivate:\n    double saldo = 0;\n};','I dati privati si usano soltanto attraverso i metodi.'],
    ['Eccezioni','try { v.at(10); }\ncatch (const std::out_of_range& e) {\n    std::cerr << e.what();\n}','throw std::runtime_error("messaggio") segnala un errore.'],
  ],
  limits:'Compilatore Clang 22, standard C++23, un solo processo: i thread, i socket e le librerie esterne non sono disponibili. Indici, puntatori nulli, divisioni per zero e traboccamenti vengono controllati durante l’esecuzione.',
};
