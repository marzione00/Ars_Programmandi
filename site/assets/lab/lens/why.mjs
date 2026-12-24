// Why the machine does what the drawing shows: for each phase of a step, what happens below it. The sentences
// start from the values of the step, so they hold for any program; each names the lesson that goes further.
import { LOCALE, it, word } from '../../i18n.mjs';
export const LESSONS = {
  macchina: '01-macchina',
  testo: '02-dal-testo-all-esecuzione',
  bit: '03-numeri-e-testi',
  memoria: '04-memoria',
  livelli: '05-livelli-della-memoria',
  sistema: '06-sistema-operativo',
  costo: '07-costo',
  nucleo: '09-molte-istruzioni-insieme',
  accensione: '13-dall-accensione-al-programma',
  tastiera: '13-dall-accensione-al-programma',
  scheda: '17-la-scheda-madre',
  tempi: '17-la-scheda-madre',
  ram: '18-dentro-la-ram',
  disco: '19-dentro-un-disco',
  schermo: '20-dai-numeri-ai-punti',
  corrente: '21-corrente-e-calore',
};
const SIZES = { i8: 1, u8: 1, i16: 2, u16: 2, i32: 4, u32: 4, i64: 8, u64: 8, f32: 4, f64: 8 };
const hex = address => '0x' + address.toString(16);
const count = (n, one, many) => (n === 1 ? one : `${n.toLocaleString(LOCALE)} ${many}`);
// The bytes of a variable of C++ or Java, from its text and its type.
export function sizeOf({ text = '', type }, language) {
  if (type) return SIZES[type] ?? 0;
  if (/^(?:true|false)$/.test(text) || /^char /.test(text)) return 1;
  if (/^'/.test(text)) return language === 'java' ? 2 : 1;
  if (/^0x|^nullptr$/.test(text)) return 4;
  if (/^[-+]?\d+$/.test(text)) return 4;
  if (/^[-+]?(?:[\d.]+(?:e[-+]?\d+)?|inf|nan)$/i.test(text)) return 8;
  return 0;
}
const said = n => (n === 1 ? it`un byte` : n + it` byte`);

// The value in a place of the drawing: nome:<frame>:<variable> or parte:<object>:<index>.
function at(state, place) {
  const [kind, id, ...rest] = place.split(':');
  if (kind === 'nome') {
    const frame = state.stack.find(item => item.id === Number(id));
    const item = frame?.vars.find(({ label }) => label === rest.join(':'));
    return item ? { item, name: item.label, frame } : null;
  }
  if (kind === 'parte') {
    const object = state.heap.get(Number(id));
    const item = object?.items[Number(rest[0])];
    return item ? { item, object, index: Number(rest[0]) } : null;
  }
  return null;
}
const isText = text => /^["']/.test(text);
const isReal = text => /^-?\d*\.\d|^-?\d+e/i.test(text);
const isWhole = text => /^-?\d+$/.test(text);

// What a phase does in memory, in the languages with a recording. view: language, scene, step, statement, state
// before and after the step, and the text of the source.
export function reason(view) {
  const { language, scene, after, before, statement, source = '' } = view;
  const { phase } = scene;
  const kind = statement?.kind ?? '';
  const low = language === 'cpp';
  const lit = scene.lit
    .map(place => ({ place, ...(at(scene.from, place) ?? at(scene.to, place) ?? {}) }))
    .filter(({ item }) => item);
  const first = lit[0];
  const depth = after.stack.filter(({ kind: what }) => what !== 'file').length;
  switch (phase) {
    case 'Legge': {
      const part = lit.find(({ object }) => object);
      if (statement?.kind.startsWith('For') && view.step.loop)
        return {
          title: it`Il prossimo elemento`,
          lesson: language === 'python' ? 'memoria' : 'livelli',
          text:
            language === 'python'
              ? it`Il ciclo chiede un elemento a un iteratore, un oggetto che ricorda a che punto è arrivato. Gli elementi non vengono copiati: il nome del ciclo indica ogni volta un oggetto diverso.`
              : it`Il ciclo tiene il conto della posizione e prende l’elemento che si trova lì. Gli elementi sono uno accanto all’altro, quindi il successivo è spesso già arrivato nella cache insieme al precedente.`,
        };
      if (part) {
        const { object, item, index } = part;
        if (object.form === 'chiavi')
          return {
            title: it`Trovare una chiave`,
            lesson: 'costo',
            text: /TreeMap|^map/.test(object.title)
              ? it`Le chiavi stanno in un albero ordinato: a ogni confronto si scarta circa metà di quelle rimaste.`
              : it`Dalla chiave si calcola un numero, l’hash, che indica dove cercare. Per questo trovare una voce richiede quasi lo stesso tempo in una raccolta piccola e in una grande.`,
          };
        if (object.form === 'sequenza') {
          const wide = low ? sizeOf(item, language) : 0;
          return {
            title: it`Indirizzo di un elemento`,
            lesson: 'livelli',
            text:
              low && item.at
                ? it`Gli elementi sono uno accanto all’altro. L’indirizzo si calcola: inizio + ${index} × ${wide || it`dimensione`} = ${hex(item.at)}. Una sola lettura basta, qualunque sia la posizione.`
                : language === 'java'
                  ? it`La macchina virtuale controlla che ${index} sia minore della lunghezza, poi calcola l’indirizzo: inizio + ${index} × dimensione di un elemento. Una sola lettura basta, qualunque sia la posizione.`
                  : language === 'python'
                    ? it`Una lista conserva i riferimenti uno accanto all’altro, otto byte ciascuno su un computer a 64 bit. L’elemento ${index} si trova con un calcolo, inizio + ${index} × 8, senza scorrere gli altri.`
                    : it`Un vettore di R è un solo blocco di memoria con gli elementi uno accanto all’altro: la posizione si trova con un calcolo, senza scorrere gli altri.`,
          };
        }
        return {
          title: it`Un campo dell’oggetto`,
          lesson: 'memoria',
          text:
            language === 'python'
              ? it`Gli attributi di un oggetto stanno in una sua tabella: l’interprete cerca il nome lì, poi nella classe.`
              : it`I campi di un oggetto hanno una posizione fissa rispetto al suo inizio: leggere un campo significa sommare quella distanza all’indirizzo dell’oggetto.`,
        };
      }
      if (low && first?.item.ref && !/^0x/.test(first.item.text))
        return {
          title: it`Un oggetto al suo posto`,
          lesson: 'memoria',
          text: it`${first.name} si trova all’indirizzo ${hex(first.item.at)}. Il programma parte da lì per raggiungere le sue parti: l’oggetto resta dov’è e nessuna copia viene fatta.`,
        };
      if (low && first?.item.at && sizeOf(first.item, language)) {
        const wide = sizeOf(first.item, language);
        return {
          title: it`Dalla RAM al processore`,
          lesson: 'macchina',
          text: it`${first.name} occupa ${said(wide)} all’indirizzo ${hex(first.item.at)}. Il processore ne riceve una copia in un registro e la variabile resta com’è: il calcolo avviene sulla copia.`,
        };
      }
      if (low)
        return {
          title: it`Dalla RAM al processore`,
          lesson: 'macchina',
          text: it`Il processore riceve in un registro una copia di ciò che gli serve e la variabile resta com’è: il calcolo avviene sulla copia.`,
        };
      if (language === 'java')
        return first?.item.ref
          ? {
              title: it`Un riferimento`,
              lesson: 'memoria',
              text: it`La variabile contiene la posizione dell’oggetto nello heap. Leggerla copia questo riferimento, un numero di pochi byte: l’oggetto resta dov’è.`,
            }
          : {
              title: it`Dalla variabile alla pila`,
              lesson: 'macchina',
              text: it`Il valore viene copiato dalla variabile alla pila di calcolo, dove le istruzioni della macchina virtuale prendono i loro operandi. La variabile resta com’è.`,
            };
      if (language === 'r')
        return {
          title: it`Cercare un nome`,
          lesson: 'memoria',
          text: depth
            ? it`R cerca il nome nell’ambiente della funzione e, se non c’è, in quello in cui la funzione è stata scritta. Trova il vettore e ne usa l’indirizzo: nessun elemento viene copiato.`
            : it`R cerca il nome nell’ambiente globale e trova il vettore a cui è legato. Leggere un vettore lungo costa quanto leggerne uno corto, perché nessun elemento viene copiato.`,
        };
      return {
        title: it`Cercare un nome`,
        lesson: 'memoria',
        text: depth
          ? it`Le variabili di una funzione hanno un posto numerato, che si raggiunge subito. Un nome che non è della funzione si cerca nella tabella del file, poi fra quelli predefiniti.`
          : it`I nomi del file stanno in una tabella. L’interprete vi cerca il nome e trova l’indirizzo dell’oggetto: il valore resta dov’è.`,
      };
    }
    case 'Ricicla':
      return {
        title: it`Un’istruzione per molti elementi`,
        lesson: 'costo',
        text: it`Il ciclo sugli elementi esiste, ma lo esegue codice già tradotto per il processore: per questo un’operazione su un vettore è molto più veloce di un for scritto in R.`,
      };
    case 'Filtra':
      return {
        title: it`Un vettore logico come filtro`,
        lesson: 'costo',
        text: it`R percorre i due vettori insieme e copia in un vettore nuovo gli elementi che corrispondono a TRUE. L’originale resta com’è, e servono memoria e tempo per la copia.`,
      };
    case 'Valuta': {
      const formula = scene.formula ?? '';
      const result = /= ([^=]*)$/.exec(formula)?.[1] ?? '';
      const left = formula.split(' = ')[0] ?? '';
      if (/^(?:Fine|Il ciclo ha finito|La sequenza|The sequence)/.test(scene.text))
        return {
          title: it`La fine del ciclo`,
          lesson: 'macchina',
          text: it`Non c’è un altro elemento: il salto all’indietro questa volta non avviene e l’esecuzione prosegue con l’istruzione che segue.`,
        };
      if (
        /^(?:La funzione|Il metodo) prepara il risultato|^The (?:function|method) prepares the result/.test(
          scene.text,
        )
      )
        return {
          title: it`Il valore da restituire`,
          lesson: 'memoria',
          text:
            language === 'cpp'
              ? it`Il risultato viene messo in un registro stabilito, rax su x86-64: chi ha chiamato lo cercherà lì.`
              : it`Il risultato resta in cima alla pila di calcolo: chi ha chiamato lo troverà lì.`,
        };
      if (/^(?:break|continue|next|Il programma salta|The program jumps)\b/.test(scene.text))
        return {
          title: it`Un salto`,
          lesson: 'macchina',
          text: it`La riga diventa un solo salto: nel contatore di programma viene scritto l’indirizzo del punto da cui proseguire.`,
        };
      if (
        /^L’istruzione (?:è stata eseguita|non cambia)|^The instruction (?:has been run|changes no)/.test(
          scene.text,
        )
      )
        return {
          title: it`Nessuna variabile cambia`,
          lesson: 'macchina',
          text: it`Le istruzioni della riga sono state eseguite. Il loro effetto non riguarda le variabili del programma, che conservano i valori di prima.`,
        };
      if (
        /^(?:If|While|Switch|Match|DoWhile)$|^For$/.test(kind) &&
        !/^Per completare|passa al suo codice|^To complete|moves to its code/.test(scene.text)
      )
        return {
          title: it`Una decisione`,
          lesson: 'macchina',
          text: it`Il processore confronta due numeri facendone la differenza e segna l’esito nei flag. Poi un salto condizionato li legge e sceglie l’indirizzo della prossima istruzione: è così che un programma prende strade diverse.`,
        };
      if (/passa al suo codice|esegue prima|moves to its code|first runs/.test(scene.text))
        return {
          title: it`Una chiamata in mezzo alla riga`,
          lesson: 'memoria',
          text: it`La riga resta a metà: ciò che ha già calcolato aspetta in memoria finché la funzione non restituisce il suo valore.`,
        };
      if (isText(result) && /["'].*\+|\+.*["']/.test(left) && !(low && kind === 'AugAssign'))
        return {
          title: it`Un testo nuovo`,
          lesson: 'costo',
          text: it`Un testo non si allunga sul posto: ne nasce uno nuovo, in cui vengono copiati i caratteri di entrambi. Unire testi molte volte in un ciclo ripete ogni volta la copia.`,
        };
      if (/^0x/.test(result) && left.startsWith('&'))
        return {
          title: it`L’indirizzo di una variabile`,
          lesson: 'memoria',
          text: it`L’indirizzo si calcola senza leggere la variabile: è la cima dello stack più una distanza fissa, decisa dal compilatore.`,
        };
      if (/^[\w.:]+(?:<[^<>]*>)?\([\s\S]*\)$/.test(left) && language !== 'r')
        return {
          title: it`Una funzione già pronta`,
          lesson: 'testo',
          text: {
            python: it`È codice della libreria, quasi sempre scritto in C e già tradotto per il processore: l’interprete lo chiama, aspetta e riceve il risultato.`,
            java: it`È codice della libreria di Java, cioè bytecode: la macchina virtuale lo esegue e, se serve spesso, lo traduce in codice macchina.`,
            cpp: it`Il suo codice è già stato tradotto, insieme al programma o in una libreria: la chiamata è un salto a quell’indirizzo.`,
          }[language],
        };
      if (isReal(result))
        return {
          title: it`Un calcolo con la virgola`,
          lesson: 'bit',
          text: it`Un numero a 64 bit ha 53 cifre binarie significative. Il processore calcola il risultato e lo arrotonda alla cifra più vicina che riesce a scrivere: l’ultima cifra può quindi differire da quella attesa.`,
        };
      if (/(?:^|[^/])\/(?!\/)|÷/.test(left) && isWhole(result) && (low || language === 'java'))
        return {
          title: it`Una divisione fra interi`,
          lesson: 'bit',
          text: it`La divisione fra interi produce quoziente e resto, due numeri interi. Il quoziente è il risultato della riga e la parte decimale non viene calcolata.`,
        };
      if (/[\w)\]] \* [\w(-]/.test(left) && isWhole(result) && (low || language === 'java'))
        return {
          title: it`Un calcolo fra interi`,
          lesson: 'bit',
          text: it`La ALU moltiplica i due numeri in un registro di grandezza fissa. Se il risultato non entra, le cifre binarie in più vanno perdute.`,
        };
      if (/^(?:true|false|True|False|TRUE|FALSE)$/.test(result))
        return {
          title: it`Un confronto`,
          lesson: 'macchina',
          text: it`Per confrontare due numeri la ALU ne calcola la differenza: se è zero sono uguali, il segno dice quale è maggiore. Il risultato è vero o falso, cioè 1 o 0.`,
        };
      if (isWhole(result))
        return {
          title: it`Un calcolo fra interi`,
          lesson: 'bit',
          text:
            language === 'python'
              ? it`Con numeri piccoli basta una somma del processore; con numeri oltre 30 cifre binarie l’interprete calcola a pezzi, come si fa a mano con i riporti. Per questo un int di Python non trabocca mai.`
              : it`La ALU combina i due numeri bit per bit, dal meno importante, portando il riporto alla cifra seguente. Il risultato occupa un registro.`,
        };
      if (language === 'r' && /^R (?:esegue|runs)/.test(scene.text))
        return {
          title: it`Una funzione di R`,
          lesson: 'testo',
          text: it`Il codice della funzione è già in memoria: molte funzioni di base sono scritte in C o in Fortran e già tradotte per il processore.`,
        };
      return {
        title: it`Il calcolo`,
        lesson: 'macchina',
        text: it`Gli operandi arrivano dalla memoria ai registri, la ALU calcola e il risultato resta in un registro finché un’istruzione non lo conserva.`,
      };
    }
    case 'Chiama': {
      const frame = after.stack.at(-1);
      const name = (frame?.name ?? '').replace(/\(.*$/s, '');
      const again = after.stack.filter(item => item.name === frame?.name).length;
      if (again > 1)
        return {
          title: it`La stessa funzione, un altro riquadro`,
          lesson: 'memoria',
          text: it`Nello stack ci sono ${again} riquadri di ${name}, ciascuno con le proprie variabili: per questo la stessa variabile può avere un valore diverso in ogni chiamata. Se la ricorsione non si ferma, lo spazio dello stack finisce.`,
        };
      return {
        title: it`Un riquadro nello stack`,
        lesson: 'memoria',
        text:
          language === 'r'
            ? it`Per la chiamata nasce un ambiente, cioè una tabella di nomi. R ricorda anche il punto da cui è partita la chiamata, per tornarci con il risultato.`
            : it`Il riquadro contiene gli argomenti, le variabili della funzione e il punto a cui tornare. ${language === 'python' ? it`Argomenti e parametri indicano gli stessi oggetti: si copiano soltanto i riferimenti.` : it`Gli argomenti vengono copiati: ` + (low ? it`chi chiama vede le modifiche soltanto attraverso riferimenti e puntatori.` : it`per un oggetto si copia il riferimento, quindi il metodo può modificarlo.`)} Ora i riquadri sono ${depth}.`,
      };
    }
    case 'Ritorna':
      return {
        title: it`Il riquadro sparisce`,
        lesson: 'memoria',
        text:
          language === 'r'
            ? it`Il risultato torna a chi ha chiamato. L’ambiente della funzione si può liberare, a meno che qualcosa lo usi ancora, per esempio una funzione creata al suo interno.`
            : it`Il risultato passa a chi ha chiamato, di solito in un registro. Per togliere il riquadro basta spostare l’indirizzo della cima dello stack: i byte restano in memoria finché un’altra chiamata non li riscrive.`,
      };
    case 'Crea': {
      if (/^(?:FunctionDef|ClassDef)$/.test(kind))
        return {
          title: it`Una definizione è un oggetto`,
          lesson: 'testo',
          text: it`Il corpo è già stato tradotto, ma nessuna sua istruzione viene eseguita ora. In memoria nasce un oggetto che lo contiene, e il nome indica quell’oggetto.`,
        };
      const fresh = scene.lit
        .filter(place => place.startsWith('oggetto:'))
        .map(place => after.heap.get(Number(place.slice(8))) ?? scene.to.heap.get(Number(place.slice(8))))
        .filter(Boolean);
      const object = fresh[0];
      const n = object?.size ?? 0;
      if (low) {
        return object?.where === it`nello heap`
          ? {
              title: it`Memoria chiesta con new`,
              lesson: 'memoria',
              text: it`Il gestore dello heap cerca un blocco libero abbastanza grande, lo segna come occupato e ne restituisce l’indirizzo${object.items[0]?.at ? `, ${hex(object.items[0].at)}` : ''}. Resta occupato finché il programma non lo libera.`,
            }
          : object &&
              after.stack.some(
                ({ kind: what, vars }) => what === 'file' && vars.some(({ ref }) => ref === object.id),
              )
            ? {
                title: it`I dati globali`,
                lesson: 'memoria',
                text: it`Lo spazio si trova fra i dati globali, fuori dallo stack e dallo heap: esiste dall’inizio alla fine del programma e parte da zero.`,
              }
            : {
                title: it`Un contenitore`,
                lesson: 'memoria',
                text:
                  object && /^(?:vector|string|deque|map|set|unordered|list)/.test(object.title)
                    ? it`La variabile, nello stack, contiene un indirizzo, il numero degli elementi e lo spazio disponibile. Gli elementi${n ? it`, qui ${n},` : ''} stanno nello heap, in un blocco che il contenitore chiede e libera da sé.`
                    : it`Lo spazio è nello stack, dentro il riquadro della funzione: era già riservato quando la funzione è cominciata.`,
              };
      }
      if (language === 'java')
        return {
          title: it`Un oggetto nello heap`,
          lesson: 'memoria',
          text:
            object && /\[\]$/.test(object.title)
              ? it`Nello heap viene riservato un blocco per la lunghezza e ${count(n, it`un elemento`, it`elementi`)}, uno accanto all’altro. Gli elementi partono da zero e ricevono poi i valori indicati; la variabile riceverà soltanto il riferimento.`
              : it`Nello heap viene riservato lo spazio per un’intestazione e i campi, tutti a zero, poi viene eseguito il costruttore. La variabile riceverà soltanto il riferimento.`,
        };
      if (language === 'r')
        return {
          title: it`Un vettore in memoria`,
          lesson: 'memoria',
          text: it`R riserva un blocco: un’intestazione con tipo e lunghezza, poi ${n ? count(n, it`un elemento`, it`elementi`) : it`gli elementi`} uno accanto all’altro${object && /numeric/.test(object.title) ? it`, otto byte ciascuno` : object && /interi|logico|integer|logical/.test(object.title) ? it`, quattro byte ciascuno` : ''}. Anche un valore singolo è un vettore, di lunghezza uno.`,
        };
      return {
        title: it`Un oggetto nello heap`,
        lesson: 'memoria',
        text: it`L’interprete riserva lo spazio per un’intestazione, con il tipo e il numero dei riferimenti, e per ${object && object.form === 'sequenza' ? it`${count(n, it`un riferimento`, it`riferimenti`)}: gli elementi sono oggetti a parte` : it`il contenuto`}. Quando nessuno lo indica più, lo spazio torna libero.`,
      };
    }
    case 'Assegna': {
      if (
        / non (?:esiste|esistono) più| no longer exists?\b/.test(scene.text) &&
        !lit.length &&
        (language === 'python' || language === 'r')
      )
        return {
          title: it`Un nome cancellato`,
          lesson: 'memoria',
          text:
            language === 'r'
              ? it`Il nome sparisce dall’ambiente. Il vettore che indicava resta in memoria soltanto se un altro nome lo usa.`
              : it`Il nome sparisce dalla tabella dei nomi: succede con del e alla fine di un blocco except. L’oggetto che indicava resta in memoria soltanto se qualcun altro lo usa.`,
        };
      if (/ non (?:esiste|esistono) più| no longer exists?\b/.test(scene.text) && !lit.length)
        return {
          title: it`La fine del blocco`,
          lesson: 'memoria',
          text: it`Le variabili valgono fino alla parentesi che chiude il loro blocco. Il loro posto nello stack potrà servire ad altre.`,
        };
      const part = lit.find(({ object }) => object);
      const name = lit.find(({ frame }) => frame);
      const shared = part
        ? [...after.stack.flatMap(({ vars }) => vars)].filter(({ ref }) => ref === part.object.id).length
        : 0;
      if (
        part &&
        (!name ||
          (/ (?:cambia|changes): /.test(scene.text) &&
            !/ (?:passa da|riceve|contiene|indica|goes from|receives|holds|points to) /.test(scene.text)))
      ) {
        const grown = /copiati in un blocco più grande|copied into a larger block/.test(scene.text);
        if (grown)
          return {
            title: it`Un blocco più grande`,
            lesson: 'costo',
            text: it`Gli elementi devono restare uno accanto all’altro e dopo l’ultimo non c’era posto. Il contenitore ha chiesto un blocco più grande, ha copiato tutto e ha liberato il vecchio: succede di rado, perché lo spazio cresce ogni volta di molto.`,
          };
        return {
          title: it`L’oggetto cambia sul posto`,
          lesson: 'memoria',
          text:
            language === 'r'
              ? it`Il vettore ha un solo nome, quindi R lo modifica senza copiarlo. Con due nomi ne avrebbe fatta prima una copia, e l’altro sarebbe rimasto com’era.`
              : low && part.item.at
                ? part.object.form === 'sequenza' &&
                  / (?:entra|there is now) /.test(scene.text) &&
                  !/ (?:diventa|becomes) /.test(scene.text)
                  ? it`Il nuovo elemento viene scritto all’indirizzo ${hex(part.item.at)}, in un posto del blocco che era ancora libero.`
                  : it`Il nuovo valore viene scritto all’indirizzo ${hex(part.item.at)}, al posto di quello che c’era. Chiunque conosca questo indirizzo vede il cambiamento.`
                : it`Il nuovo valore prende il posto del vecchio dentro l’oggetto${shared > 1 ? it`, che qui ha ${shared} nomi: tutti vedono il cambiamento, perché l’oggetto è uno solo` : it`. Se un altro nome indicasse lo stesso oggetto, vedrebbe lo stesso cambiamento`}.`,
        };
      }
      const item = name ? (at(scene.to, name.place)?.item ?? name.item) : null;
      const twin = item?.ref
        ? after.stack.flatMap(({ vars }) => vars).filter(({ ref }) => ref === item.ref).length
        : 0;
      if (low && item) {
        const wide = sizeOf(item, language);
        return /^0x/.test(item.text) || (item.to && !item.alias)
          ? {
              title: it`Un indirizzo in una variabile`,
              lesson: 'memoria',
              text: it`Un puntatore è un numero come gli altri: l’indirizzo di un byte. Nel laboratorio occupa 4 byte, in un programma a 64 bit 8. Copiarlo non copia ciò che si trova a quell’indirizzo.`,
            }
          : item.alias
            ? {
                title: it`Un altro nome`,
                lesson: 'memoria',
                text: it`Un riferimento è un altro nome della stessa variabile: scrivere in uno significa scrivere nell’altra.`,
              }
            : item.at && wide
              ? {
                  title: it`Una scrittura in memoria`,
                  lesson: 'macchina',
                  text: it`Il valore passa dal registro alla RAM: ${said(wide)} a partire dall’indirizzo ${hex(item.at)}. ${scene.from.stack.some(({ id, vars }) => id === name.frame.id && vars.some(({ label }) => label === item.label)) ? it`Quello che c’era prima va perduto.` : it`Il posto era già riservato nel riquadro della funzione.`}`,
                }
              : {
                  title: it`Una variabile nello stack`,
                  lesson: 'memoria',
                  text: it`Il suo posto si trova nel riquadro della funzione, a una distanza fissa dall’inizio: il compilatore l’ha decisa prima dell’esecuzione.`,
                };
      }
      if (low)
        return {
          title: it`Una scrittura in memoria`,
          lesson: 'macchina',
          text: it`Il valore passa dal registro alla RAM, nel posto della variabile o del campo. Quello che c’era prima va perduto.`,
        };
      if (language === 'java' && item && !item.ref && !sizeOf(item, language))
        return item.text === 'null'
          ? {
              title: it`Nessun oggetto`,
              lesson: 'memoria',
              text: it`null significa che la variabile non porta a nessun oggetto. Usarla come se ne avesse uno produce una NullPointerException.`,
            }
          : {
              title: it`Un riferimento`,
              lesson: 'memoria',
              text: isText(item.text)
                ? it`Anche una String è un oggetto nello heap e la variabile ne contiene la posizione. Il testo non può cambiare, quindi due variabili possono condividerlo senza rischi.`
                : it`La variabile contiene la posizione dell’oggetto nello heap, pochi byte qualunque sia la sua grandezza.`,
            };
      if (language === 'java')
        return item?.ref
          ? {
              title: twin > 1 ? it`Due variabili, un oggetto` : it`La variabile riceve un riferimento`,
              lesson: 'memoria',
              text:
                twin > 1
                  ? it`Si copia il riferimento e l’oggetto resta uno solo: una modifica fatta attraverso una variabile si vede anche dall’altra.`
                  : it`Nella variabile entra la posizione dell’oggetto nello heap, pochi byte qualunque sia la sua grandezza.`,
            }
          : {
              title: it`Una copia del valore`,
              lesson: 'memoria',
              text: it`La variabile contiene direttamente il valore${item && sizeOf(item, language) ? `, ${said(sizeOf(item, language))}` : ''}. Assegnarla a un’altra ne fa una copia: da quel momento le due sono indipendenti.`,
            };
      if (language === 'r')
        return twin > 1
          ? {
              title: it`Due nomi, un vettore`,
              lesson: 'memoria',
              text: it`R lega il secondo nome allo stesso vettore senza copiarlo. La copia avverrà quando uno dei due nomi servirà a modificarlo.`,
            }
          : {
              title: it`Un nome per un vettore`,
              lesson: 'memoria',
              text: it`L’assegnazione scrive una voce nella tabella dei nomi: il nome indica il vettore appena calcolato. Se prima ne indicava un altro, quello resta in memoria finché serve a qualcuno.`,
            };
      return twin > 1
        ? {
            title: it`Due nomi, un oggetto`,
            lesson: 'memoria',
            text: it`In Python assegnare significa far indicare a un nome un oggetto. Qui l’oggetto ha già un altro nome: non viene copiato, e una sua modifica si vedrà da entrambi.`,
          }
        : {
            title: it`Un nome per un oggetto`,
            lesson: 'memoria',
            text: it`In Python assegnare significa scrivere, nella tabella dei nomi, l’indirizzo di un oggetto. Il valore precedente non viene modificato: il nome smette di indicarlo.`,
          };
    }
    case 'Stampa': {
      const bytes = new TextEncoder().encode(view.printed).length;
      return {
        title: it`Dal programma allo schermo`,
        lesson: 'sistema',
        text: it`Il testo è una sequenza di ${count(bytes, it`un byte`, 'byte')}, uno o più per carattere. Il programma li mette da parte in un’area di memoria, il buffer, e li consegna al sistema operativo, il solo che può usare lo schermo.`,
      };
    }
    case 'Disegna':
      return {
        title: it`Un grafico`,
        lesson: 'sistema',
        text: it`R descrive linee, punti e scritte a un dispositivo grafico, che li trasforma nei pixel dell’immagine: una griglia di numeri, tre per ogni punto colorato.`,
      };
    case 'Libera':
      if (language === 'java')
        return {
          title: it`Un oggetto che nessuno usa`,
          lesson: 'memoria',
          text: it`Il garbage collector parte dalle variabili e segue i riferimenti: gli oggetti che non raggiunge sono spazio da recuperare. Lavora ogni tanto e per molti oggetti insieme, quindi la memoria torna libera più tardi.`,
        };
      return {
        title: it`Il blocco torna libero`,
        lesson: 'memoria',
        text: it`Il gestore dello heap segna il blocco come disponibile. I byte non vengono cancellati e un puntatore rimasto continua a contenere l’indirizzo: usarlo è un errore che il compilatore non può sempre vedere.`,
      };
    case 'Errore':
      return {
        title: it`Il percorso di un errore`,
        lesson: 'sistema',
        text:
          view.step?.event !== 'esce' && /ZeroDivision|by zero/i.test(scene.text + (view.step?.error ?? ''))
            ? it`Una divisione fra interi per zero non ha risultato: un processore x86-64 sospende il programma e avvisa il sistema operativo. Qui il controllo avviene prima, e l’errore diventa un messaggio leggibile.`
            : low
              ? it`Il controllo aggiunto dal laboratorio ferma il programma nel punto dell’errore. In un programma ordinario un accesso sbagliato può passare inosservato, oppure arrivare al sistema operativo, che chiude il programma.`
              : it`L’istruzione si interrompe. Si percorre lo stack a ritroso, un riquadro dopo l’altro, in cerca di chi sa gestire l’errore: se nessuno lo raccoglie il programma termina.`,
      };
    case 'Cambia':
      return {
        title: it`Il cambio di contesto`,
        lesson: 'sistema',
        text: it`Il thread che lavorava ora aspetta. I suoi registri vengono messi da parte e si caricano quelli dell’altro, che riprende dal punto in cui si era fermato. Ogni thread ha uno stack proprio, mentre gli oggetti sono in comune: se due thread modificano lo stesso oggetto, il risultato può dipendere dall’ordine.`,
      };
    default:
      return {
        title: word(phase),
        lesson: 'macchina',
        text: it`Il programma prosegue con l’istruzione che segue.`,
      };
  }
}
