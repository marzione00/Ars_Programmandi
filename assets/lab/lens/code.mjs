// What the instructions below a line of a program do, in words: those of the interpreter of Python, of the
// virtual machines of Java and R, and of WebAssembly, into which the C++ of the laboratory is compiled. All of
// them work on a stack of values: an instruction takes its operands from the top and leaves its result there.
const OPERATORS={'+':'Somma','-':'Sottrae','*':'Moltiplica','/':'Divide','//':'Divide e scarta i decimali','%':'Calcola il resto','**':'Eleva a potenza','@':'Moltiplica due matrici','&':'AND bit a bit','|':'OR bit a bit','^':'OR esclusivo bit a bit','<<':'Sposta i bit a sinistra','>>':'Sposta i bit a destra','[]':'Prende l’elemento indicato'};
const KINDS={i:'interi',l:'interi long',f:'float',d:'double',a:'riferimenti',b:'byte',c:'char',s:'short'};
const TWO='i due valori in cima alla pila',DOES={add:'Somma',sub:'Sottrae',mul:'Moltiplica',div:'Divide',rem:'Calcola il resto fra',neg:'Cambia segno al valore in cima',shl:'Sposta i bit a sinistra',shr:'Sposta i bit a destra, ripetendo il segno',ushr:'Sposta i bit a destra, inserendo zeri',and:'AND bit a bit fra',or:'OR bit a bit fra',xor:'OR esclusivo bit a bit fra'};
const NAMES={eq:'uguale',ne:'diverso',lt:'minore',ge:'maggiore o uguale',gt:'maggiore',le:'minore o uguale',null:'null',nonnull:'diverso da null'};
const TYPES={i32:'a 32 bit',i64:'a 64 bit',f32:'float',f64:'double'};
const push=what=>`Mette ${what} in cima alla pila.`;

// For each language: instructions, and what they do. The argument is written beside the name.
const RULES={
  python:[
    [/^LOAD_(?:CONST|SMALL_INT|COMMON_CONSTANT)$/,'Mette la costante in cima alla pila.'],
    [/^LOAD_(?:NAME|GLOBAL|FROM_DICT_OR_GLOBALS)$/,'Cerca il nome nella tabella e mette sulla pila il riferimento al suo oggetto.'],
    [/^LOAD_FAST_(?:BORROW_)?LOAD_FAST/,'Mette sulla pila due variabili della funzione, in un’istruzione sola.'],
    [/^LOAD_(?:FAST|DEREF|CLOSURE|FROM_DICT_OR_DEREF|LOCALS)/,'Mette sulla pila una variabile della funzione: ha un posto numerato, quindi non serve cercarla.'],
    [/^LOAD_ATTR$/,'Toglie l’oggetto dalla pila e mette al suo posto l’attributo o il metodo.'],[/^LOAD_SUPER_ATTR$/,'Prende l’attributo o il metodo dalla classe superiore.'],
    [/^LOAD_(?:BUILD_CLASS|SPECIAL)$/,'Prende una funzione interna dell’interprete.'],
    [/^STORE_FAST_LOAD_FAST$/,'Conserva il valore in cima in una variabile e ne mette un’altra sulla pila.'],
    [/^STORE_(?:NAME|FAST|GLOBAL|DEREF)/,'Toglie il valore dalla cima e lo lega al nome.'],
    [/^STORE_ATTR$/,'Conserva il valore nell’attributo dell’oggetto.'],[/^STORE_(?:SUBSCR|SLICE)$/,'Conserva il valore nella posizione indicata dell’oggetto.'],
    [/^DELETE_/,'Toglie il nome o l’elemento.'],
    [/^BINARY_OP$/,argument=>argument.endsWith('=')&&OPERATORS[argument.slice(0,-1)]?`${OPERATORS[argument.slice(0,-1)]}: prende ${TWO} e lascia il risultato, anche al posto del primo quando l’oggetto può cambiare.`:`${OPERATORS[argument]??'Calcola'}: prende ${TWO} e lascia il risultato.`],
    [/^BINARY_SLICE$/,'Prende una porzione dell’oggetto.'],[/^UNARY_/,'Trasforma il valore in cima alla pila.'],[/^TO_BOOL$/,'Trasforma il valore in vero o falso.'],
    [/^COMPARE_OP$/,`Confronta ${TWO} e lascia True o False.`],[/^IS_OP$/,'Controlla se i due riferimenti portano allo stesso oggetto.'],[/^CONTAINS_OP$/,'Controlla se il primo valore si trova nel secondo.'],
    [/^POP_JUMP_IF_FALSE$/,'Toglie la condizione dalla pila: se è falsa salta a quella riga.'],[/^POP_JUMP_IF_TRUE$/,'Toglie la condizione dalla pila: se è vera salta a quella riga.'],[/^POP_JUMP_IF_/,'Salta a quella riga secondo il valore in cima.'],
    [/^JUMP_BACKWARD/,'Torna indietro: comincia un altro giro.'],[/^JUMP/,'Continua da quella riga.'],
    [/^GET_ITER$/,'Prepara l’iteratore: l’oggetto che darà un elemento per volta.'],[/^FOR_ITER$/,'Chiede all’iteratore il prossimo elemento; quando sono finiti esce dal ciclo.'],[/^(?:END_FOR|POP_ITER)$/,'Il ciclo è finito: toglie l’iteratore.'],
    [/^CALL(?:_KW|_FUNCTION_EX)?$/,argument=>`Chiama la funzione ${/^\d+$/.test(argument)?argument==='0'?'senza argomenti':argument==='1'?'con un argomento':`con ${argument} argomenti`:''}: al loro posto resta il risultato.`.replace(' :',':')],[/^CALL_INTRINSIC/,'Chiama un servizio interno dell’interprete.'],
    [/^RETURN_VALUE$/,'Restituisce il valore in cima a chi ha chiamato.'],[/^YIELD_VALUE$/,'Consegna un valore e sospende la funzione.'],[/^(?:SEND|END_SEND|GET_YIELD_FROM_ITER)$/,'Passa un valore al generatore interno.'],
    [/^BUILD_LIST$/,'Crea una lista con i valori in cima alla pila.'],[/^BUILD_TUPLE$/,'Crea una tupla con i valori in cima alla pila.'],[/^BUILD_MAP$/,'Crea un dizionario.'],[/^BUILD_SET$/,'Crea un insieme.'],[/^BUILD_STRING$/,'Unisce i pezzi in un testo solo.'],[/^BUILD_SLICE$/,'Prepara gli estremi di una porzione.'],[/^BUILD_/,'Crea un oggetto con i valori in cima alla pila.'],
    [/^(?:LIST_APPEND|SET_ADD|MAP_ADD)$/,'Aggiunge un elemento alla raccolta in costruzione.'],[/^(?:LIST_EXTEND|SET_UPDATE|DICT_UPDATE|DICT_MERGE)$/,'Aggiunge alla raccolta tutti gli elementi indicati.'],[/^LIST_TO_TUPLE/,'Trasforma la lista in tupla.'],
    [/^FORMAT_|^CONVERT_VALUE$/,'Trasforma il valore in testo.'],[/^MAKE_FUNCTION$/,'Crea l’oggetto funzione dal codice già tradotto.'],[/^SET_FUNCTION_ATTRIBUTE$/,'Aggiunge alla funzione i suoi valori predefiniti.'],
    [/^UNPACK_/,'Divide la sequenza nei suoi elementi.'],[/^POP_TOP$/,'Butta il valore in cima: nessuno lo usa.'],[/^COPY$/,'Copia un valore in cima alla pila.'],[/^SWAP$/,'Scambia due valori della pila.'],
    [/^IMPORT_NAME$/,'Carica il modulo, la prima volta eseguendo il suo codice.'],[/^IMPORT_FROM$/,'Prende un nome dal modulo.'],
    [/^RAISE_VARARGS$/,'Solleva l’eccezione.'],[/^RERAISE$/,'Rilancia l’eccezione a chi sta sopra.'],[/^(?:CHECK_EXC_MATCH|CHECK_EG_MATCH)$/,'Controlla se l’eccezione è del tipo previsto.'],[/EXC|SETUP_|CLEANUP|WITH_EXCEPT/,'Gestisce un’eccezione o la fine di un blocco.'],
    [/^MATCH_|^GET_LEN$/,'Confronta il valore con la forma del caso.'],[/AWAIT|ANEXT|AITER|ASYNC/,'Fa avanzare un’operazione asincrona.'],
  ],
  java:[
    [/^aconst_null$/,push('null')],[/^[ilfd]const_/,(_,name)=>push('la costante '+name.split('_')[1].replace('m1','−1'))],[/^(?:bipush|sipush|ldc)/,push('la costante')],
    [/^[ilfda]load/,'Copia la variabile in cima alla pila.'],[/^[ilfdabcs]aload$/,'Prende dalla pila array e posizione, controlla che la posizione esista e mette al loro posto l’elemento.'],
    [/^[ilfda]store/,'Toglie il valore dalla pila e lo conserva nella variabile.'],[/^[ilfdabcs]astore$/,'Conserva il valore nell’elemento dell’array, dopo aver controllato la posizione.'],
    [/^iinc$/,'Aggiunge la costante alla variabile, senza passare dalla pila.'],
    [/^[ilfd](?:add|sub|mul|div|rem|neg|shl|shr|ushr|and|or|xor)$/,(_,name)=>{const what=DOES[name.slice(1)];return `${what} ${/neg/.test(name)?'della pila':/sh/.test(name)?'del valore sotto la cima':TWO} (${KINDS[name[0]]})${/^[il]div/.test(name)?': il resto si perde':''}.`;}],
    [/^[ilfd]2[ilfdbcs]$/,(_,name)=>`Converte da ${KINDS[name[0]].replace('interi','int').replace('int long','long')} a ${KINDS[name[2]].replace('interi','int').replace('int long','long')}.`],
    [/^(?:lcmp|[fd]cmp[lg])$/,`Confronta ${TWO} e lascia −1, 0 o 1.`],
    [/^if_icmp|^if_acmp/,(argument,name)=>`Toglie ${TWO}: se il primo è ${NAMES[name.slice(-2)]} salta a quella riga.`],[/^if(?:null|nonnull)$/,(_,name)=>`Salta a quella riga se il riferimento è ${NAMES[name.slice(2)]}.`],[/^if/,(_,name)=>`Toglie il valore in cima: se è ${NAMES[name.slice(2)]} ${/eq|ne/.test(name)?name==='ifeq'?'a zero, cioè falso,':'da zero, cioè vero,':name==='ifgt'||name==='iflt'?'di zero':'a zero'} salta a quella riga.`],
    [/^goto/,'Continua da quella riga.'],[/switch$/,'Salta al caso che corrisponde al valore.'],
    [/^getstatic$/,'Prende una variabile della classe.'],[/^putstatic$/,'Conserva il valore in una variabile della classe.'],[/^getfield$/,'Toglie il riferimento e mette al suo posto il campo dell’oggetto.'],[/^putfield$/,'Conserva il valore nel campo dell’oggetto.'],
    [/^invokestatic$/,'Chiama il metodo: gli argomenti lasciano la pila e il risultato prende il loro posto.'],[/^invoke(?:virtual|interface)$/,'Chiama il metodo dell’oggetto, scelto secondo la sua classe effettiva.'],[/^invokespecial$/,'Chiama il costruttore o il metodo della classe superiore.'],
    [/^invokedynamic$/,argument=>/^makeConcat/.test(argument)?'Unisce i pezzi in un testo solo.':'Prepara la prima volta il codice della funzione anonima, poi lo riusa.'],
    [/^new$/,'Riserva nello heap lo spazio per l’oggetto, con tutti i campi a zero.'],[/^(?:multi)?a?newarray$/,'Riserva nello heap lo spazio per l’array, con gli elementi a zero.'],[/^arraylength$/,'Toglie l’array e lascia la sua lunghezza.'],
    [/return$/,(_,name)=>name==='return'?'Termina il metodo.':'Termina il metodo e consegna il valore in cima a chi ha chiamato.'],[/^dup/,'Copia il valore in cima alla pila.'],[/^pop/,'Butta il valore in cima: nessuno lo usa.'],[/^swap$/,'Scambia i due valori in cima.'],
    [/^checkcast$/,'Controlla che l’oggetto sia di quella classe.'],[/^instanceof$/,'Lascia 1 se l’oggetto è di quella classe, 0 altrimenti.'],[/^athrow$/,'Lancia l’eccezione.'],[/^monitor/,'Prende o lascia il controllo esclusivo dell’oggetto.'],
  ],
  cpp:[
    [/^local\.get$/,argument=>argument==='stack'?'Mette sulla pila l’indirizzo del riquadro della funzione.':'Mette sulla pila un valore tenuto da parte.'],[/^local\.(?:set|tee)$/,'Tiene da parte il valore in cima.'],[/^global\.get$/,'Prende l’indirizzo della cima dello stack.'],[/^global\.set$/,'Sposta la cima dello stack.'],
    [/\.const$/,argument=>argument.startsWith('&')?`Mette sulla pila la distanza di ${argument.slice(1)} dall’inizio del riquadro.`:argument.startsWith('"')?'Mette sulla pila l’indirizzo del testo, che sta fra i dati del programma.':/^std::/.test(argument)?'Mette sulla pila l’indirizzo dell’oggetto.':push('la costante')],
    [/\.load/,(argument,name)=>`Legge dalla memoria ${size(name)}${/^[A-Za-z_~]/.test(argument)?`: ${argument}`:' all’indirizzo in cima alla pila'}.`],[/\.store/,(argument,name)=>`Scrive in memoria ${size(name)}${/^[A-Za-z_~]/.test(argument)?`: ${argument}`:' all’indirizzo indicato'}.`],
    [/^[if]\d\d\.(?:add|sub|mul|div(?:_[su])?)$/,(_,name)=>`${DOES[/\.([a-z]+)/.exec(name)[1]]} ${TWO} (${name[0]==='i'?'interi':'numeri'} ${TYPES[name.slice(0,3)]}).`],[/\.rem_/,`Calcola il resto della divisione fra ${TWO}.`],
    [/\.shl$/,'Sposta i bit a sinistra: con 2 posti moltiplica per 4, con 3 per 8.'],[/\.shr_/,'Sposta i bit a destra.'],[/\.(?:and|or|xor)$/,(_,name)=>`${DOES[name.split('.')[1]]} ${TWO}.`],
    [/\.eqz$/,'Lascia 1 se il valore è zero, 0 altrimenti: inverte vero e falso.'],[/\.(?:eq|ne|lt|gt|le|ge)(?:_[su])?$/,(_,name)=>`Confronta ${TWO}: lascia 1 se il primo è ${NAMES[/\.([a-z]+)/.exec(name)[1]]}, 0 altrimenti.`],
    [/\.(?:convert|trunc|extend|wrap|promote|demote|reinterpret)/,'Converte il valore da un tipo all’altro.'],[/\.(?:sqrt|abs|neg|ceil|floor|nearest|min|max|copysign|clz|ctz|popcnt|rot[lr])$/,'Calcola la funzione con un’istruzione sola.'],
    [/^block$/,'Apre un blocco: un salto può uscirne.'],[/^loop$/,'Apre un ciclo: un salto può tornare qui.'],[/^end_/,'Chiude il blocco.'],[/^if$/,'Esegue il blocco se il valore in cima non è zero.'],[/^else$/,'L’altra strada.'],
    [/^br_if$/,'Salta fuori dal blocco, o torna all’inizio del ciclo, se il valore in cima non è zero.'],[/^br_table$/,'Salta al caso che corrisponde al valore.'],[/^br$/,'Salta all’inizio del ciclo o fuori dal blocco.'],
    [/^(?:return_)?call$/,'Chiama la funzione: gli argomenti lasciano la pila e il risultato prende il loro posto.'],[/^(?:return_)?call_indirect$/,'Chiama la funzione il cui indirizzo è in cima alla pila.'],[/^return$/,'Termina la funzione.'],
    [/^drop$/,'Butta il valore in cima: nessuno lo usa.'],[/^select$/,'Sceglie uno fra due valori secondo la condizione.'],[/^memory\.(?:copy|fill)$/,'Copia o riempie un tratto di memoria.'],[/^memory\./,'Riguarda la memoria del programma.'],
    [/^(?:try|catch|throw|rethrow|delegate)/,'Serve alle eccezioni: se qualcosa le lancia, il controllo passa da qui.'],[/^unreachable$/,'Un punto a cui il programma non può arrivare.'],
  ],
  r:[
    [/^GETVAR|^DDVAL/,'Cerca il nome nell’ambiente, poi in quelli che lo contengono, e mette sulla pila il suo vettore.'],[/^(?:LDCONST|LDNULL|LDTRUE|LDFALSE)$/,'Mette la costante in cima alla pila.'],
    [/^SETVAR/,'Lega al nome il vettore in cima alla pila.'],[/^BASEGUARD$/,'Controlla che la funzione sia ancora quella di R: se lo script l’ha ridefinita, usa quella dello script.'],
    [/^GET(?:BUILTIN|INTLBUILTIN)$/,'Prende una funzione interna di R, scritta in C.'],[/^GET(?:FUN|GLOBFUN|SYMFUN)$/,'Cerca la funzione con quel nome.'],[/^CHECKFUN$/,'Controlla che sia una funzione.'],
    [/^MAKEPROM$/,'Prepara l’argomento senza calcolarlo: R lo farà quando la funzione lo usa.'],[/^PUSH/,'Aggiunge il valore agli argomenti della chiamata.'],[/^SETTAG$/,'Dà un nome all’argomento.'],[/^(?:DODOTS|DOMISSING)$/,'Prepara gli argomenti della chiamata.'],
    [/^CALL/,'Chiama la funzione: al posto degli argomenti resta il risultato.'],[/^DOTCALL$/,'Chiama una funzione scritta in C.'],[/^MAKECLOSURE$/,'Crea la funzione, con l’ambiente in cui è nata.'],
    [/^(?:ADD|SUB|MUL|DIV|EXPT)$/,(_,name)=>`${{ADD:'Somma',SUB:'Sottrae',MUL:'Moltiplica',DIV:'Divide',EXPT:'Eleva a potenza'}[name]} i due vettori in cima, elemento per elemento.`],[/^(?:UMINUS|UPLUS|SQRT|EXP|LOG|LOGBASE|MATH1)$/,'Calcola la funzione per ogni elemento.'],
    [/^(?:EQ|NE|LT|LE|GE|GT)$/,'Confronta i due vettori elemento per elemento: il risultato è un vettore logico.'],[/^(?:AND|OR|NOT)$/,'Combina i valori logici, elemento per elemento.'],[/^(?:AND|OR)(?:1ST|2ND)$/,'Valuta una delle due condizioni: la seconda si guarda soltanto se serve.'],
    [/^(?:START|DFLT)SUBSET/,'Controlla se il vettore appartiene a una classe con regole proprie per le parentesi.'],[/^(?:VEC|MAT)?SUBSET2?/,'Prende gli elementi indicati.'],[/^DOLLAR$/,'Prende l’elemento con quel nome.'],[/^DOLLARGETS$/,'Scrive l’elemento con quel nome.'],
    [/^STARTASSIGN/,'Prende il vettore da modificare: se ha più di un nome R ne fa prima una copia.'],[/SUBASSIGN/,'Scrive i nuovi elementi nel vettore.'],[/^ENDASSIGN/,'Lega di nuovo il nome al vettore modificato.'],[/^(?:SETTER|GETTER)_CALL$/,'Chiama la funzione che modifica una parte dell’oggetto.'],
    [/^STARTFOR$/,'Prepara il ciclo sulla sequenza in cima alla pila.'],[/^STEPFOR$/,'Prende il prossimo elemento; quando sono finiti esce dal ciclo.'],[/^ENDFOR$/,'Il ciclo è finito.'],[/LOOP/,'Riguarda l’andamento del ciclo.'],[/^BRIFNOT$/,'Se la condizione è FALSE salta oltre il blocco.'],[/^GOTO$/,'Continua da un altro punto.'],[/^SWITCH$/,'Salta al caso che corrisponde.'],
    [/^COLON$/,'Crea la sequenza fra i due estremi.'],[/^SEQ/,'Crea la sequenza degli indici.'],[/^IS/,'Controlla il tipo del vettore.'],[/^RETURN/,'Restituisce il valore in cima.'],[/^(?:INVISIBLE|VISIBLE)$/,'Decide se il risultato va mostrato.'],[/^(?:POP|DUP|SWAP)/,'Sistema i valori della pila.'],
  ],
};
function size(name){const [,type,bits]=/^([if]\d\d)\.(?:load|store)(\d*)/.exec(name),bytes=(bits?Number(bits):Number(type.slice(1)))/8;return bytes===1?'un byte':bytes+' byte';}

export function explain(language,name,argument=''){
  const rule=RULES[language]?.find(([pattern])=>pattern.test(name));
  return !rule?'Un’istruzione di servizio.':typeof rule[1]==='function'?rule[1](argument,name):rule[1];
}
export const known=(language,name)=>Boolean(RULES[language]?.some(([pattern])=>pattern.test(name)));

// Who executes these instructions.
export const MACHINES={
  python:{title:'Bytecode di Python',text:'Prima di partire l’interprete traduce il programma in queste istruzioni e poi le esegue una alla volta: ciascuna richiede molte istruzioni del processore.'},
  java:{title:'Bytecode della macchina virtuale Java',text:'javac traduce il programma in queste istruzioni, uguali su ogni computer. La macchina virtuale le esegue e, quando un tratto si ripete spesso, le trasforma in istruzioni del processore.'},
  cpp:{title:'Istruzioni WebAssembly',text:'Il compilatore ha trasformato la riga in queste istruzioni, che il browser traduce per il processore. Su un computer la stessa riga diventerebbe istruzioni x86-64 o ARM, con le stesse letture, gli stessi calcoli e le stesse scritture.'},
  r:{title:'Bytecode di R',text:'R traduce in queste istruzioni i cicli e le funzioni usate più di una volta; un’istruzione isolata la esegue seguendo direttamente la sua struttura, con gli stessi passaggi.'},
  assembly:{title:'Codice macchina',text:'Questi sono i byte che stanno nella RAM e che la CPU riceve durante Fetch. Decode li divide nei campi e riconosce operazione e operandi.'},
};

// The instructions of a statement among those of the program, in their order, with the block they belong to.
// code: [path, title, rows]; rows: [line, column, name, argument].
export function linesOf(code,{path,line,column,endLine,endColumn,kind},simple){
  const last=simple?endLine:line,out=[];
  for(const [file,title,rows] of code){
    if(file!==path)continue;
    const found=rows.filter(([at,from])=>at>=line&&at<=last&&(!simple||line!==endLine||!from||from>=column&&from<=endColumn));
    if(found.length)out.push({title,rows:found});
  }
  // The body of a function written on the same line as the function is another block.
  if(kind==='FunctionDef'||kind==='ClassDef')return out.slice(0,1);
  // What a function of C++ does before its first statement: its frame, and the arguments put in it.
  return kind==='FunctionDecl'?out.slice(0,1).map(({title,rows})=>({title,rows:rows.filter(([,from,name])=>!from&&/^(?:local|global|i32|i64|f32|f64)\./.test(name))})).filter(({rows})=>rows.length):out;
}

// ---- The bytes of an instruction of the processor
const FIELDS={prefisso:'Cambia il modo di leggere i byte che seguono: per esempio operandi a 16 bit o ripetizione.',rex:'REX: indica operandi a 64 bit e i registri da r8 a r15.',opcode:'Il codice dell’operazione.',modrm:'ModR/M: quali registri usare, o come formare l’indirizzo.',sib:'SIB: registro di base, indice e scala dell’indirizzo.',spostamento:'La distanza da sommare all’indirizzo, a cominciare dal byte meno significativo.',immediato:'Il numero scritto nell’istruzione, a cominciare dal byte meno significativo.'};
export const FIELD_NAMES={prefisso:'prefisso',rex:'REX',opcode:'codice operativo',modrm:'ModR/M',sib:'SIB',spostamento:'spostamento',immediato:'immediato'};
// bytes: those of the field, whose number is said when it is short enough to be read.
export function fieldText(name,i,bytes=[]){
  const value=BigInt.asIntN(bytes.length*8,bytes.reduceRight((sum,byte)=>sum<<8n|BigInt(byte),0n)),said=['spostamento','immediato'].includes(name)&&bytes.length<8?` Vale ${value.toString().replace('-','−')}${value>=4096n?`, cioè 0x${value.toString(16)}`:''}.`:'';
  return (name==='spostamento'&&(i.family==='j'||['jmp','call','loop','jrcxz'].includes(i.name))&&i.ops[0]?.kind==='imm'?'Quanti byte aggiungere a rip per arrivare alla destinazione, contati dall’istruzione che segue.':FIELDS[name])+said;
}
