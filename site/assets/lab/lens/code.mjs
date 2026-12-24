// What the instructions below a line of a program do, in words: those of the interpreter of Python, of the
// virtual machines of Java and R, and of WebAssembly, into which the C++ of the laboratory is compiled. All of
// them work on a stack of values: an instruction takes its operands from the top and leaves its result there.
import { both, it } from '../../common/i18n.mjs';

const OPERATORS = {
  '+': it`Somma`,
  '-': it`Sottrae`,
  '*': it`Moltiplica`,
  '/': it`Divide`,
  '//': it`Divide e scarta i decimali`,
  '%': it`Calcola il resto`,
  '**': it`Eleva a potenza`,
  '@': it`Moltiplica due matrici`,
  '&': it`AND bit a bit`,
  '|': it`OR bit a bit`,
  '^': it`OR esclusivo bit a bit`,
  '<<': it`Sposta i bit a sinistra`,
  '>>': it`Sposta i bit a destra`,
  '[]': it`Prende l’elemento indicato`,
};
const NUMBERS = { i: 'int', l: 'long', f: 'float', d: 'double', b: 'byte', c: 'char', s: 'short' };
const KINDS = { ...NUMBERS, i: it`interi`, l: it`interi long`, a: it`riferimenti` };
const TWO = it`i due valori in cima alla pila`;
const DOES = {
  add: it`Somma`,
  sub: it`Sottrae`,
  mul: it`Moltiplica`,
  div: it`Divide`,
  rem: it`Calcola il resto fra`,
  neg: it`Cambia segno al valore in cima`,
  shl: it`Sposta i bit a sinistra`,
  shr: it`Sposta i bit a destra, ripetendo il segno`,
  ushr: it`Sposta i bit a destra, inserendo zeri`,
  and: it`AND bit a bit fra`,
  or: it`OR bit a bit fra`,
  xor: it`OR esclusivo bit a bit fra`,
};
const NAMES = {
  eq: it`uguale`,
  ne: it`diverso`,
  lt: it`minore`,
  ge: it`maggiore o uguale`,
  gt: it`maggiore`,
  le: it`minore o uguale`,
  null: 'null',
  nonnull: it`diverso da null`,
};
const TYPES = {
  i32: both('a 32 bit', 'of 32 bits'),
  i64: both('a 64 bit', 'of 64 bits'),
  f32: 'float',
  f64: 'double',
};
const push = what => it`Mette ${what} in cima alla pila.`;

// For each language: instructions, and what they do. The argument is written beside the name.
const RULES = {
  python: [
    [/^LOAD_(?:CONST|SMALL_INT|COMMON_CONSTANT)$/, it`Mette la costante in cima alla pila.`],
    [
      /^LOAD_(?:NAME|GLOBAL|FROM_DICT_OR_GLOBALS)$/,
      it`Cerca il nome nella tabella e mette sulla pila il riferimento al suo oggetto.`,
    ],
    [
      /^LOAD_FAST_(?:BORROW_)?LOAD_FAST/,
      it`Mette sulla pila due variabili della funzione, in un’istruzione sola.`,
    ],
    [
      /^LOAD_(?:FAST|DEREF|CLOSURE|FROM_DICT_OR_DEREF|LOCALS)/,
      it`Mette sulla pila una variabile della funzione: ha un posto numerato, quindi non serve cercarla.`,
    ],
    [/^LOAD_ATTR$/, it`Toglie l’oggetto dalla pila e mette al suo posto l’attributo o il metodo.`],
    [/^LOAD_SUPER_ATTR$/, it`Prende l’attributo o il metodo dalla classe superiore.`],
    [/^LOAD_(?:BUILD_CLASS|SPECIAL)$/, it`Prende una funzione interna dell’interprete.`],
    [
      /^STORE_FAST_LOAD_FAST$/,
      it`Conserva il valore in cima in una variabile e ne mette un’altra sulla pila.`,
    ],
    [/^STORE_(?:NAME|FAST|GLOBAL|DEREF)/, it`Toglie il valore dalla cima e lo lega al nome.`],
    [/^STORE_ATTR$/, it`Conserva il valore nell’attributo dell’oggetto.`],
    [/^STORE_(?:SUBSCR|SLICE)$/, it`Conserva il valore nella posizione indicata dell’oggetto.`],
    [/^DELETE_/, it`Toglie il nome o l’elemento.`],
    [
      /^BINARY_OP$/,
      argument =>
        argument.endsWith('=') && OPERATORS[argument.slice(0, -1)]
          ? it`${OPERATORS[argument.slice(0, -1)]}: prende ${TWO} e lascia il risultato, anche al posto del primo quando l’oggetto può cambiare.`
          : it`${OPERATORS[argument] ?? it`Calcola`}: prende ${TWO} e lascia il risultato.`,
    ],
    [/^BINARY_SLICE$/, it`Prende una porzione dell’oggetto.`],
    [/^UNARY_/, it`Trasforma il valore in cima alla pila.`],
    [/^TO_BOOL$/, it`Trasforma il valore in vero o falso.`],
    [/^COMPARE_OP$/, it`Confronta ${TWO} e lascia True o False.`],
    [/^IS_OP$/, it`Controlla se i due riferimenti portano allo stesso oggetto.`],
    [/^CONTAINS_OP$/, it`Controlla se il primo valore si trova nel secondo.`],
    [/^POP_JUMP_IF_FALSE$/, it`Toglie la condizione dalla pila: se è falsa salta a quella riga.`],
    [/^POP_JUMP_IF_TRUE$/, it`Toglie la condizione dalla pila: se è vera salta a quella riga.`],
    [/^POP_JUMP_IF_/, it`Salta a quella riga secondo il valore in cima.`],
    [/^JUMP_BACKWARD/, it`Torna indietro: comincia un altro giro.`],
    [/^JUMP/, it`Continua da quella riga.`],
    [/^GET_ITER$/, it`Prepara l’iteratore: l’oggetto che darà un elemento per volta.`],
    [/^FOR_ITER$/, it`Chiede all’iteratore il prossimo elemento; quando sono finiti esce dal ciclo.`],
    [/^(?:END_FOR|POP_ITER)$/, it`Il ciclo è finito: toglie l’iteratore.`],
    [
      /^CALL(?:_KW|_FUNCTION_EX)?$/,
      argument =>
        it`Chiama la funzione ${/^\d+$/.test(argument) ? (argument === '0' ? it`senza argomenti` : argument === '1' ? it`con un argomento` : it`con ${argument} argomenti`) : ''}: al loro posto resta il risultato.`.replace(
          ' :',
          ':',
        ),
    ],
    [/^CALL_INTRINSIC/, it`Chiama un servizio interno dell’interprete.`],
    [/^RETURN_VALUE$/, it`Restituisce il valore in cima a chi ha chiamato.`],
    [/^YIELD_VALUE$/, it`Consegna un valore e sospende la funzione.`],
    [/^(?:SEND|END_SEND|GET_YIELD_FROM_ITER)$/, it`Passa un valore al generatore interno.`],
    [/^BUILD_LIST$/, it`Crea una lista con i valori in cima alla pila.`],
    [/^BUILD_TUPLE$/, it`Crea una tupla con i valori in cima alla pila.`],
    [/^BUILD_MAP$/, it`Crea un dizionario.`],
    [/^BUILD_SET$/, it`Crea un insieme.`],
    [/^BUILD_STRING$/, it`Unisce i pezzi in un testo solo.`],
    [/^BUILD_SLICE$/, it`Prepara gli estremi di una porzione.`],
    [/^BUILD_/, it`Crea un oggetto con i valori in cima alla pila.`],
    [/^(?:LIST_APPEND|SET_ADD|MAP_ADD)$/, it`Aggiunge un elemento alla raccolta in costruzione.`],
    [
      /^(?:LIST_EXTEND|SET_UPDATE|DICT_UPDATE|DICT_MERGE)$/,
      it`Aggiunge alla raccolta tutti gli elementi indicati.`,
    ],
    [/^LIST_TO_TUPLE/, it`Trasforma la lista in tupla.`],
    [/^FORMAT_|^CONVERT_VALUE$/, it`Trasforma il valore in testo.`],
    [/^MAKE_FUNCTION$/, it`Crea l’oggetto funzione dal codice già tradotto.`],
    [/^SET_FUNCTION_ATTRIBUTE$/, it`Aggiunge alla funzione i suoi valori predefiniti.`],
    [/^UNPACK_/, it`Divide la sequenza nei suoi elementi.`],
    [/^POP_TOP$/, it`Butta il valore in cima: nessuno lo usa.`],
    [/^COPY$/, it`Copia un valore in cima alla pila.`],
    [/^SWAP$/, it`Scambia due valori della pila.`],
    [/^IMPORT_NAME$/, it`Carica il modulo, la prima volta eseguendo il suo codice.`],
    [/^IMPORT_FROM$/, it`Prende un nome dal modulo.`],
    [/^RAISE_VARARGS$/, it`Solleva l’eccezione.`],
    [/^RERAISE$/, it`Rilancia l’eccezione a chi sta sopra.`],
    [/^(?:CHECK_EXC_MATCH|CHECK_EG_MATCH)$/, it`Controlla se l’eccezione è del tipo previsto.`],
    [/EXC|SETUP_|CLEANUP|WITH_EXCEPT/, it`Gestisce un’eccezione o la fine di un blocco.`],
    [/^MATCH_|^GET_LEN$/, it`Confronta il valore con la forma del caso.`],
    [/AWAIT|ANEXT|AITER|ASYNC/, it`Fa avanzare un’operazione asincrona.`],
  ],
  java: [
    [/^aconst_null$/, push('null')],
    [/^[ilfd]const_/, (_, name) => push(it`la costante ` + name.split('_')[1].replace('m1', '−1'))],
    [/^(?:bipush|sipush|ldc)/, push(it`la costante`)],
    [/^[ilfda]load/, it`Copia la variabile in cima alla pila.`],
    [
      /^[ilfdabcs]aload$/,
      it`Prende dalla pila array e posizione, controlla che la posizione esista e mette al loro posto l’elemento.`,
    ],
    [/^[ilfda]store/, it`Toglie il valore dalla pila e lo conserva nella variabile.`],
    [
      /^[ilfdabcs]astore$/,
      it`Conserva il valore nell’elemento dell’array, dopo aver controllato la posizione.`,
    ],
    [/^iinc$/, it`Aggiunge la costante alla variabile, senza passare dalla pila.`],
    [
      /^[ilfd](?:add|sub|mul|div|rem|neg|shl|shr|ushr|and|or|xor)$/,
      (_, name) => {
        const what = DOES[name.slice(1)];
        return `${what} ${/neg/.test(name) ? it`della pila` : /sh/.test(name) ? it`del valore sotto la cima` : TWO} (${KINDS[name[0]]})${/^[il]div/.test(name) ? it`: il resto si perde` : ''}.`;
      },
    ],
    [/^[ilfd]2[ilfdbcs]$/, (_, name) => it`Converte da ${NUMBERS[name[0]]} a ${NUMBERS[name[2]]}.`],
    [/^(?:lcmp|[fd]cmp[lg])$/, it`Confronta ${TWO} e lascia −1, 0 o 1.`],
    [
      /^if_icmp|^if_acmp/,
      (argument, name) => it`Toglie ${TWO}: se il primo è ${NAMES[name.slice(-2)]} salta a quella riga.`,
    ],
    [
      /^if(?:null|nonnull)$/,
      (_, name) => it`Salta a quella riga se il riferimento è ${NAMES[name.slice(2)]}.`,
    ],
    [
      /^if/,
      (_, name) =>
        it`Toglie il valore in cima: se è ${NAMES[name.slice(2)]} ${/eq|ne/.test(name) ? (name === 'ifeq' ? it`a zero, cioè falso,` : it`da zero, cioè vero,`) : name === 'ifgt' || name === 'iflt' ? it`di zero` : it`a zero`} salta a quella riga.`,
    ],
    [/^goto/, it`Continua da quella riga.`],
    [/switch$/, it`Salta al caso che corrisponde al valore.`],
    [/^getstatic$/, it`Prende una variabile della classe.`],
    [/^putstatic$/, it`Conserva il valore in una variabile della classe.`],
    [/^getfield$/, it`Toglie il riferimento e mette al suo posto il campo dell’oggetto.`],
    [/^putfield$/, it`Conserva il valore nel campo dell’oggetto.`],
    [
      /^invokestatic$/,
      it`Chiama il metodo: gli argomenti lasciano la pila e il risultato prende il loro posto.`,
    ],
    [
      /^invoke(?:virtual|interface)$/,
      it`Chiama il metodo dell’oggetto, scelto secondo la sua classe effettiva.`,
    ],
    [/^invokespecial$/, it`Chiama il costruttore o il metodo della classe superiore.`],
    [
      /^invokedynamic$/,
      argument =>
        /^makeConcat/.test(argument)
          ? it`Unisce i pezzi in un testo solo.`
          : it`Prepara la prima volta il codice della funzione anonima, poi lo riusa.`,
    ],
    [/^new$/, it`Riserva nello heap lo spazio per l’oggetto, con tutti i campi a zero.`],
    [/^(?:multi)?a?newarray$/, it`Riserva nello heap lo spazio per l’array, con gli elementi a zero.`],
    [/^arraylength$/, it`Toglie l’array e lascia la sua lunghezza.`],
    [
      /return$/,
      (_, name) =>
        name === 'return'
          ? it`Termina il metodo.`
          : it`Termina il metodo e consegna il valore in cima a chi ha chiamato.`,
    ],
    [/^dup/, it`Copia il valore in cima alla pila.`],
    [/^pop/, it`Butta il valore in cima: nessuno lo usa.`],
    [/^swap$/, it`Scambia i due valori in cima.`],
    [/^checkcast$/, it`Controlla che l’oggetto sia di quella classe.`],
    [/^instanceof$/, it`Lascia 1 se l’oggetto è di quella classe, 0 altrimenti.`],
    [/^athrow$/, it`Lancia l’eccezione.`],
    [/^monitor/, it`Prende o lascia il controllo esclusivo dell’oggetto.`],
  ],
  cpp: [
    [
      /^local\.get$/,
      argument =>
        argument === 'stack'
          ? it`Mette sulla pila l’indirizzo del riquadro della funzione.`
          : it`Mette sulla pila un valore tenuto da parte.`,
    ],
    [/^local\.(?:set|tee)$/, it`Tiene da parte il valore in cima.`],
    [/^global\.get$/, it`Prende l’indirizzo della cima dello stack.`],
    [/^global\.set$/, it`Sposta la cima dello stack.`],
    [
      /\.const$/,
      argument =>
        argument.startsWith('&')
          ? it`Mette sulla pila la distanza di ${argument.slice(1)} dall’inizio del riquadro.`
          : argument.startsWith('"')
            ? it`Mette sulla pila l’indirizzo del testo, che sta fra i dati del programma.`
            : /^std::/.test(argument)
              ? it`Mette sulla pila l’indirizzo dell’oggetto.`
              : push(it`la costante`),
    ],
    [
      /\.load/,
      (argument, name) =>
        it`Legge dalla memoria ${size(name)}${/^[A-Za-z_~]/.test(argument) ? `: ${argument}` : it` all’indirizzo in cima alla pila`}.`,
    ],
    [
      /\.store/,
      (argument, name) =>
        it`Scrive in memoria ${size(name)}${/^[A-Za-z_~]/.test(argument) ? `: ${argument}` : it` all’indirizzo indicato`}.`,
    ],
    [
      /^[if]\d\d\.(?:add|sub|mul|div(?:_[su])?)$/,
      (_, name) =>
        `${DOES[/\.([a-z]+)/.exec(name)[1]]} ${TWO} (${name[0] === 'i' ? it`interi` : it`numeri`} ${TYPES[name.slice(0, 3)]}).`,
    ],
    [/\.rem_/, it`Calcola il resto della divisione fra ${TWO}.`],
    [/\.shl$/, it`Sposta i bit a sinistra: con 2 posti moltiplica per 4, con 3 per 8.`],
    [/\.shr_/, it`Sposta i bit a destra.`],
    [/\.(?:and|or|xor)$/, (_, name) => `${DOES[name.split('.')[1]]} ${TWO}.`],
    [/\.eqz$/, it`Lascia 1 se il valore è zero, 0 altrimenti: inverte vero e falso.`],
    [
      /\.(?:eq|ne|lt|gt|le|ge)(?:_[su])?$/,
      (_, name) =>
        it`Confronta ${TWO}: lascia 1 se il primo è ${NAMES[/\.([a-z]+)/.exec(name)[1]]}, 0 altrimenti.`,
    ],
    [
      /\.(?:convert|trunc|extend|wrap|promote|demote|reinterpret)/,
      it`Converte il valore da un tipo all’altro.`,
    ],
    [
      /\.(?:sqrt|abs|neg|ceil|floor|nearest|min|max|copysign|clz|ctz|popcnt|rot[lr])$/,
      it`Calcola la funzione con un’istruzione sola.`,
    ],
    [/^block$/, it`Apre un blocco: un salto può uscirne.`],
    [/^loop$/, it`Apre un ciclo: un salto può tornare qui.`],
    [/^end_/, it`Chiude il blocco.`],
    [/^if$/, it`Esegue il blocco se il valore in cima non è zero.`],
    [/^else$/, it`L’altra strada.`],
    [/^br_if$/, it`Salta fuori dal blocco, o torna all’inizio del ciclo, se il valore in cima non è zero.`],
    [/^br_table$/, it`Salta al caso che corrisponde al valore.`],
    [/^br$/, it`Salta all’inizio del ciclo o fuori dal blocco.`],
    [
      /^(?:return_)?call$/,
      it`Chiama la funzione: gli argomenti lasciano la pila e il risultato prende il loro posto.`,
    ],
    [/^(?:return_)?call_indirect$/, it`Chiama la funzione il cui indirizzo è in cima alla pila.`],
    [/^return$/, it`Termina la funzione.`],
    [/^drop$/, it`Butta il valore in cima: nessuno lo usa.`],
    [/^(?:[if]\d\d\.)?select$/, it`Sceglie uno fra due valori secondo la condizione, senza saltare.`],
    [/^nop$/, it`Non fa nulla.`],
    [/^memory\.(?:copy|fill)$/, it`Copia o riempie un tratto di memoria.`],
    [/^memory\./, it`Riguarda la memoria del programma.`],
    [
      /^(?:try|catch|throw|rethrow|delegate)/,
      it`Serve alle eccezioni: se qualcosa le lancia, il controllo passa da qui.`,
    ],
    [/^unreachable$/, it`Un punto a cui il programma non può arrivare.`],
  ],
  r: [
    [
      /^GETVAR|^DDVAL/,
      it`Cerca il nome nell’ambiente, poi in quelli che lo contengono, e mette sulla pila il suo vettore.`,
    ],
    [/^(?:LDCONST|LDNULL|LDTRUE|LDFALSE)$/, it`Mette la costante in cima alla pila.`],
    [/^SETVAR/, it`Lega al nome il vettore in cima alla pila.`],
    [
      /^BASEGUARD$/,
      it`Controlla che la funzione sia ancora quella di R: se lo script l’ha ridefinita, usa quella dello script.`,
    ],
    [/^GET(?:BUILTIN|INTLBUILTIN)$/, it`Prende una funzione interna di R, scritta in C.`],
    [/^GET(?:FUN|GLOBFUN|SYMFUN)$/, it`Cerca la funzione con quel nome.`],
    [/^CHECKFUN$/, it`Controlla che sia una funzione.`],
    [/^MAKEPROM$/, it`Prepara l’argomento senza calcolarlo: R lo farà quando la funzione lo usa.`],
    [/^PUSH/, it`Aggiunge il valore agli argomenti della chiamata.`],
    [/^SETTAG$/, it`Dà un nome all’argomento.`],
    [/^(?:DODOTS|DOMISSING)$/, it`Prepara gli argomenti della chiamata.`],
    [/^CALL/, it`Chiama la funzione: al posto degli argomenti resta il risultato.`],
    [/^DOTCALL$/, it`Chiama una funzione scritta in C.`],
    [/^MAKECLOSURE$/, it`Crea la funzione, con l’ambiente in cui è nata.`],
    [
      /^(?:ADD|SUB|MUL|DIV|EXPT)$/,
      (_, name) =>
        it`${{ ADD: it`Somma`, SUB: it`Sottrae`, MUL: it`Moltiplica`, DIV: it`Divide`, EXPT: it`Eleva a potenza` }[name]} i due vettori in cima, elemento per elemento.`,
    ],
    [/^(?:UMINUS|UPLUS|SQRT|EXP|LOG|LOGBASE|MATH1)$/, it`Calcola la funzione per ogni elemento.`],
    [
      /^(?:EQ|NE|LT|LE|GE|GT)$/,
      it`Confronta i due vettori elemento per elemento: il risultato è un vettore logico.`,
    ],
    [/^(?:AND|OR|NOT)$/, it`Combina i valori logici, elemento per elemento.`],
    [/^(?:AND|OR)(?:1ST|2ND)$/, it`Valuta una delle due condizioni: la seconda si guarda soltanto se serve.`],
    [
      /^(?:START|DFLT)SUBSET/,
      it`Controlla se il vettore appartiene a una classe con regole proprie per le parentesi.`,
    ],
    [/^(?:VEC|MAT)?SUBSET2?/, it`Prende gli elementi indicati.`],
    [/^DOLLAR$/, it`Prende l’elemento con quel nome.`],
    [/^DOLLARGETS$/, it`Scrive l’elemento con quel nome.`],
    [/^STARTASSIGN/, it`Prende il vettore da modificare: se ha più di un nome R ne fa prima una copia.`],
    [/SUBASSIGN/, it`Scrive i nuovi elementi nel vettore.`],
    [/^ENDASSIGN/, it`Lega di nuovo il nome al vettore modificato.`],
    [/^(?:SETTER|GETTER)_CALL$/, it`Chiama la funzione che modifica una parte dell’oggetto.`],
    [/^STARTFOR$/, it`Prepara il ciclo sulla sequenza in cima alla pila.`],
    [/^STEPFOR$/, it`Prende il prossimo elemento; quando sono finiti esce dal ciclo.`],
    [/^ENDFOR$/, it`Il ciclo è finito.`],
    [/LOOP/, it`Riguarda l’andamento del ciclo.`],
    [/^BRIFNOT$/, it`Se la condizione è FALSE salta oltre il blocco.`],
    [/^GOTO$/, it`Continua da un altro punto.`],
    [/^SWITCH$/, it`Salta al caso che corrisponde.`],
    [/^COLON$/, it`Crea la sequenza fra i due estremi.`],
    [/^SEQ/, it`Crea la sequenza degli indici.`],
    [/^IS/, it`Controlla il tipo del vettore.`],
    [/^RETURN/, it`Restituisce il valore in cima.`],
    [/^(?:INVISIBLE|VISIBLE)$/, it`Decide se il risultato va mostrato.`],
    [/^(?:POP|DUP|SWAP)/, it`Sistema i valori della pila.`],
  ],
};
function size(name) {
  const [, type, bits] = /^([if]\d\d)\.(?:load|store)(\d*)/.exec(name);
  const bytes = (bits ? Number(bits) : Number(type.slice(1))) / 8;
  return bytes === 1 ? it`un byte` : bytes + it` byte`;
}

export function explain(language, name, argument = '') {
  const rule = RULES[language]?.find(([pattern]) => pattern.test(name));
  return !rule
    ? it`Un’istruzione di servizio.`
    : typeof rule[1] === 'function'
      ? rule[1](argument, name)
      : rule[1];
}
export const known = (language, name) => Boolean(RULES[language]?.some(([pattern]) => pattern.test(name)));

// Who executes these instructions.
export const MACHINES = {
  python: {
    title: it`Bytecode di Python`,
    text: it`Prima di partire l’interprete traduce il programma in queste istruzioni e poi le esegue una alla volta: ciascuna richiede molte istruzioni del processore.`,
  },
  java: {
    title: it`Bytecode della macchina virtuale Java`,
    text: it`javac traduce il programma in queste istruzioni, uguali su ogni computer. La macchina virtuale le esegue e, quando un tratto si ripete spesso, le trasforma in istruzioni del processore.`,
  },
  cpp: {
    title: it`Istruzioni WebAssembly`,
    text: it`Il compilatore ha trasformato la riga in queste istruzioni, che il browser traduce per il processore. Su un computer la stessa riga diventerebbe istruzioni x86-64 o ARM, con le stesse letture, gli stessi calcoli e le stesse scritture.`,
  },
  r: {
    title: it`Bytecode di R`,
    text: it`R traduce in queste istruzioni i cicli e le funzioni usate più di una volta; un’istruzione isolata la esegue seguendo direttamente la sua struttura, con gli stessi passaggi.`,
  },
  processore: {
    title: it`Codice macchina`,
    text: it`Questi sono i byte che stanno nella RAM e che la CPU riceve durante Fetch. Decode li divide nei campi e riconosce operazione e operandi.`,
  },
};

// The instructions of a statement among those of the program, in their order, with the block they belong to.
// code: [path, title, rows]; rows: [line, column, name, argument].
export function linesOf(code, { path, line, column, endLine, endColumn, kind }, simple) {
  const last = simple ? endLine : line;
  const out = [];
  for (const [file, title, rows] of code) {
    if (file !== path) continue;
    const found = rows.filter(
      ([at, from]) =>
        at >= line &&
        at <= last &&
        (!simple || line !== endLine || !from || (from >= column && from <= endColumn)),
    );
    if (found.length) out.push({ title, rows: found });
  }
  // The body of a function written on the same line as the function is another block.
  if (kind === 'FunctionDef' || kind === 'ClassDef') return out.slice(0, 1);
  // What a function of C++ does before its first statement: its frame, and the arguments put in it.
  return kind === 'FunctionDecl'
    ? out
        .slice(0, 1)
        .map(({ title, rows }) => ({
          title,
          rows: rows.filter(([, from, name]) => !from && /^(?:local|global|i32|i64|f32|f64)\./.test(name)),
        }))
        .filter(({ rows }) => rows.length)
    : out;
}
