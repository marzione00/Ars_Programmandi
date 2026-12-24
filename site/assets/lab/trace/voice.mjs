// The sentences of the drawing for each language. The first one holds what the languages have in common.
import { EN, LOCALE, an, both, it } from '../../i18n.mjs';
import { cut, list } from './tale.mjs';

const FEMININE = /^(?:lista|tupla|coda|classe|stringa)/;
const KNOWN = both(
  /^(?:lista|tupla|coda|insieme|dizionario|array)/,
  /^(?:list|tuple|queue|set|dictionary|array)\b/,
);
// The kinds of the language have their own name; everything else is an object of a class.
const thing = title => (KNOWN.test(title) ? title : both('oggetto ' + title, title + ' object'));
const one = title => (EN ? an(thing(title)) : FEMININE.test(title) ? 'una ' + title : 'un ' + thing(title));
const the = title =>
  EN
    ? 'the ' + thing(title)
    : FEMININE.test(title)
      ? 'la ' + title
      : /^(?:insieme|oggetto)|^array/.test(thing(title))
        ? 'l’' + thing(title)
        : 'il ' + title;
const fresh = title =>
  EN ? 'the new ' + thing(title) : FEMININE.test(title) ? 'la nuova ' + title : 'il nuovo ' + thing(title);
const PLURAL = both(
  { lista: 'liste', tupla: 'tuple', coda: 'code', insieme: 'insiemi', dizionario: 'dizionari' },
  { list: 'lists', tuple: 'tuples', queue: 'queues', set: 'sets', dictionary: 'dictionaries' },
);
const FEW = [
  '',
  both('un', 'one'),
  it`due`,
  it`tre`,
  it`quattro`,
  it`cinque`,
  it`sei`,
  it`sette`,
  it`otto`,
  it`nove`,
  it`dieci`,
];
const count = (n, word, words) =>
  n === 1 ? both('un ', 'one ') + word : `${n.toLocaleString(LOCALE)} ${words}`;
const FALSE = new Set([
  'False',
  'false',
  '0',
  '0.0',
  "''",
  '""',
  '[]',
  '{}',
  '()',
  'set()',
  'None',
  'null',
  'nullptr',
]);
export const truth = text => !FALSE.has(text);

export const common = {
  reads: ['Name', 'Attribute', 'Subscript'],
  tests: ['If', 'While'],
  defines: ['FunctionDef', 'AsyncFunctionDef', 'ClassDef'],
  nothing: 'None',
  // What the drawing shows before the first step, and what it leaves out.
  // preface: what happens before that.
  start: it`Il programma è pronto. Nessuna riga è stata ancora eseguita.`,
  value: text => text,
  read(items, rest) {
    const what = ({ text, object }) =>
      object ? the(object.title) + (KNOWN.test(object.title) ? ' ' + cut(text, 30) : '') : cut(text, 40);
    const said =
      items.length + rest === 1 || items.length === 1
        ? items.map(item => it`${item.name}, che ${item.object ? it`indica` : it`vale`} ${what(item)}`)
        : items.map(item => `${item.name} (${what(item)})`);
    return it`Legge ${list(said)}${rest > 0 ? it`, e altri ${rest} valori` : ''}.`;
  },
  formula({ filled, result, kind }) {
    const value = cut(result, 40);
    if (kind === 'Compare' || (kind === 'BoolOp' && /^(?:True|False|true|false)$/.test(result)))
      return /^(?:True|true)$/.test(result)
        ? it`${cut(filled, 60)} è vero.`
        : /^(?:False|false)$/.test(result)
          ? it`${cut(filled, 60)} è falso.`
          : it`${cut(filled, 60)} dà ${value}.`;
    return it`${cut(filled, 60)} dà ${value}.`;
  },
  outcome(kind, text, name) {
    const yes = truth(text);
    const said = name
      ? it`${name} ${/^0x/.test(text) ? it`contiene un indirizzo` : it`vale ${cut(text, 30)}`} e conta come ${yes ? it`vero` : it`falso`}. `
      : '';
    return (
      said +
      (kind === 'If'
        ? yes
          ? it`La condizione è vera: si entra nel blocco.`
          : it`La condizione è falsa: il blocco viene saltato.`
        : yes
          ? it`La condizione è vera: il ciclo fa un altro giro.`
          : it`La condizione è falsa: il ciclo termina.`)
    );
  },
  loopTakes: (round, text, names) =>
    it`${round ? it`Giro ${round}` : it`Un altro giro`} del ciclo: l’elemento preso dalla sequenza è ${cut(text, 40)}.`,
  loopEnds: round =>
    round === 1
      ? it`La sequenza è vuota: il ciclo non fa nessun giro.`
      : it`La sequenza non ha altri elementi: il ciclo termina dopo ${count(round - 1, it`giro`, it`giri`)}.`,
  creates(objects) {
    const groups = new Map();
    for (const { title, size } of objects) {
      const key =
        title +
        (KNOWN.test(title) && !/^array/.test(title)
          ? size
            ? it` con ${count(size, it`elemento`, it`elementi`)}`
            : it` senza elementi`
          : '');
      groups.set(key, [title, (groups.get(key)?.[1] ?? 0) + 1]);
    }
    const said = [...groups].map(([key, [title, n]]) =>
      n === 1
        ? one(key)
        : `${FEW[n] ?? n} ${PLURAL[title] ?? (KNOWN.test(title) ? title : both('oggetti ' + title, title + ' objects'))}${key.slice(title.length)}`,
    );
    return it`${objects.length > 1 ? it`Nascono` : it`Nasce`} in memoria ${said.length > 4 ? said.slice(0, 3).join(', ') + it` e altri oggetti` : list(said)}.`;
  },
  define: (kind, name) =>
    kind === 'ClassDef'
      ? it`Python registra la classe ${name}: i suoi metodi verranno eseguiti quando qualcuno li chiama.`
      : it`Python registra la funzione ${name} senza eseguirla: il suo codice verrà eseguito quando qualcuno la chiama.`,
  binds(item, past, target, others, made) {
    const { label, text } = item;
    if (target) {
      return it`${label} indica ${made ? fresh(target.title) : the(target.title)}${!made && others.length ? it`: lo stesso oggetto di ${list(others.slice(0, 3))}` : ''}.`;
    }
    if (!past) return it`Nasce ${label} con il valore ${cut(text, 40)}.`;
    return past.text === text && !past.ref
      ? it`${label} riceve di nuovo ${cut(text, 40)}.`
      : past.ref
        ? it`${label} ora vale ${cut(text, 40)}.`
        : it`${label} passa da ${cut(past.text, 30)} a ${cut(text, 30)}.`;
  },
  quiet: it`Il valore viene scritto al suo posto.`,
  gone: labels =>
    it`${labels.length > 1 ? it`I nomi` : it`Il nome`} ${list(labels)} non ${labels.length > 1 ? it`esistono` : it`esiste`} più.`,
  alters(object, old, altered, names) {
    const where = ({ item: { label } }) =>
      object.form === 'sequenza'
        ? it`in posizione ${label}`
        : object.form === 'chiavi'
          ? it`alla chiave ${label}`
          : object.form === 'campi'
            ? it`nell’attributo ${label}`
            : '';
    const what = cap(the(object.title)) + it` cambia`;
    const parts =
      object.form === 'insieme'
        ? [it`ora ha ${count(object.size, it`elemento`, it`elementi`)}`]
        : altered
            .slice(0, 3)
            .map(part =>
              part.past && part.past.label === part.item.label
                ? it`${where(part)} il valore ${cut(part.past.text, 16)} diventa ${cut(part.item.text, 24)}`
                : it`${where(part)} entra ${cut(part.item.text, 24)}`,
            );
    const size = object.size < old.size ? [it`ora ha ${count(object.size, it`elemento`, it`elementi`)}`] : [];
    return `${what}: ${list([...size, ...(size.length ? [] : parts)]) || it`ha un contenuto diverso`}.${names.length > 1 ? it` La modifica si vede da ${list(names.slice(0, 4))}.` : ''}`;
  },
  prints(recording, from, to) {
    const text = recording.printed(from, to);
    const lines = text.replace(/\n$/, '').split('\n');
    return lines.length > 1
      ? it`Sullo schermo compaiono ${lines.length} righe.`
      : lines[0].trim()
        ? it`Sullo schermo compare: ${cut(lines[0], 70)}`
        : it`Sullo schermo il programma va a capo.`;
  },
  error: text =>
    /^SystemExit/.test(text)
      ? it`Il programma chiede di terminare qui.`
      : it`Errore: ${text}. La riga si interrompe.`,
  call: (name, frame) => `${name}(${frame.vars.map(({ text }) => cut(text, 16)).join(', ')})`,
  // A function that only prepares a new object.
  builds: name => name.endsWith('__init__'),
  // Results of the library that say nothing when they are written.
  opaque: ({ text }) =>
    /^(?:dict_\w+|enumerate|zip|map|filter|reversed|generator|\w*iterator|TextIOWrapper)$/.test(text),
  entra(name, frame, again) {
    const values = frame.vars.slice(0, 4).map(({ label, text }) => `${label} = ${cut(text, 24)}`);
    return again
      ? it`${name} riprende da dove si era fermata.`
      : it`Comincia ${name}: nasce un riquadro${values.length ? it` con ` + list(values) : it` vuoto per i suoi nomi`}. Chi ha chiamato resta in attesa.`;
  },
  torna: (name, { result }) =>
    common.builds(name)
      ? it`Il nuovo oggetto è pronto: __init__ termina e il suo riquadro sparisce.`
      : !result || result.text === 'None'
        ? it`${name} termina senza restituire un valore, cioè dà None. Il suo riquadro sparisce.`
        : it`${name} restituisce ${cut(result.text, 40)} e il suo riquadro sparisce.`,
  cede: (name, { result }) =>
    it`${name} cede ${cut(result?.text ?? '', 40)} con yield e si sospende: riprenderà da qui.`,
  esce: (name, { error }) =>
    it`${name} non gestisce l’errore ${error.split(':')[0]}: termina, e l’errore passa a chi l’ha chiamata.`,
  plain(kind, statement, step, broken) {
    return broken && !['Return', 'Raise'].includes(kind)
      ? it`La riga chiama una funzione: il programma passa al suo codice.`
      : ({
          Pass: it`pass non fa nulla: occupa il posto di un’istruzione.`,
          Break: it`break interrompe il ciclo.`,
          Continue: it`continue passa subito al giro seguente.`,
          Return: it`La funzione prepara il risultato e termina.`,
          Except: it`L’errore viene raccolto qui e il programma prosegue da questo blocco.`,
          Assert: it`La condizione è rispettata: il programma prosegue.`,
          Import: it`Carica il modulo ${statement?.more}.`,
          ImportFrom: it`Prende ciò che serve dal modulo ${statement?.more}.`,
          Raise: it`Il programma segnala un errore.`,
          With: it`Apre il blocco with.`,
        }[kind] ??
          (step.event === 'riga' || step.event === 'giro'
            ? it`L’istruzione è stata eseguita. I nomi e gli oggetti restano come prima.`
            : it`Il programma riprende da qui.`));
  },
};
const cap = text => text[0].toUpperCase() + text.slice(1);
export const VOICES = {
  python: {
    ...common,
    program: 'Script',
    preface: it`L’interprete legge lo script e ne controlla la forma. Il significato di ogni riga, con i suoi nomi e i suoi tipi, lo scoprirà soltanto quando la riga verrà eseguita.`,
    start: it`Lo script è pronto e nessuna riga è stata ancora eseguita. L’interprete le prenderà una alla volta, dalla prima: un nome sbagliato più in basso si scoprirà soltanto arrivandoci.`,
    empty: [
      it`Il disegno mostra i nomi del tuo programma, gli oggetti che indicano e le funzioni in corso, una riga alla volta.`,
    ],
    outline: it`I nomi stanno a sinistra, gli oggetti a destra: una freccia unisce un nome al suo oggetto. Numeri e testi sono scritti accanto al nome; anche per loro Python tiene un oggetto in memoria.`,
  },
  cpp: cpp(),
  java: java(),
};
// C++: variables have a place and a type, a pointer holds an address, memory asked with new must be given back.
function cpp() {
  const HEAP = it`nello heap`;
  const MAKING = it`in costruzione`;
  const plural = (n, word, words) => (n === 1 ? '1 ' + word : `${n} ${words}`);
  const place = (state, { to, ref, part }) =>
    to
      ? to[1]
      : ref && state.heap.has(ref)
        ? part !== undefined && state.heap.get(ref).size > 1
          ? it`l’elemento ${part} di ${called(state, ref)}`
          : called(state, ref)
        : '';
  // How the program calls an object: the variable that contains it, or its type.
  const called = (state, id) => {
    const own = state.stack
      .toReversed()
      .flatMap(({ vars }) => vars)
      .find(item => item.ref === id && item.own)?.label;
    if (own) return own;
    for (const holder of state.heap.values()) {
      const item = holder.items.find(({ ref, own }) => ref === id && own);
      if (item)
        return called(state, holder.id) + (holder.form === 'campi' ? '.' + item.label : `[${item.label}]`);
    }
    return title(state, id);
  };
  const title = (state, id) =>
    state.heap.get(id)
      ? state.heap.get(id).where === HEAP
        ? both(`un ${state.heap.get(id).title} nello heap`, `${an(state.heap.get(id).title)} in the heap`)
        : state.heap.get(id).title
      : '';
  const address = (state, item) =>
    item.text === 'nullptr'
      ? it`nullptr, cioè nessun indirizzo`
      : /^0x/.test(item.text)
        ? place(state, item)
          ? it`l’indirizzo ${of(place(state, item))}`
          : it`l’indirizzo ${item.text}`
        : cut(item.text, 40);
  const of = text => (EN ? 'of ' + text : text.startsWith('l’') ? 'del' + text : 'di ' + text);
  const size = ({ title, size: n, form }) =>
    form === 'campi' || /\[\d+\]$/.test(title) || (n === 1 && !/[<[]/.test(title))
      ? title
      : it`${title} con ${plural(n, it`elemento`, it`elementi`)}`;
  return {
    ...common,
    preface: it`Prima dell’esecuzione il compilatore legge tutto il testo, controlla nomi e tipi in ogni riga e scrive le istruzioni in un file eseguibile. Il processore vedrà soltanto quelle.`,
    start: it`Il compilatore ha tradotto tutto il programma e non ha trovato errori. L’esecuzione comincia da main, in qualunque punto del testo si trovi.`,
    nothing: ' ',
    reads: ['Name', 'Attribute', 'Subscript', 'Deref'],
    tests: ['If', 'While', 'For'],
    defines: [],
    heap: HEAP,
    heading: it`Array, contenitori e heap`,
    empty: [
      it`Il disegno mostra la memoria del tuo programma: le variabili delle funzioni in corso con il loro indirizzo, gli array e i contenitori, i blocchi chiesti con new, i puntatori e i riferimenti.`,
    ],
    outline: it`A sinistra lo stack, con le ultime cifre dell’indirizzo di ogni variabile; a destra array, contenitori e blocchi dello heap. Una freccia continua è un puntatore, una tratteggiata un riferimento, cioè un altro nome della stessa variabile. Gli indirizzi sono quelli di WebAssembly, il processore simulato dal browser; un «?» segna una variabile che non ha ancora ricevuto un valore.`,
    read(items, rest) {
      const what = ({ text, object, to, part }) =>
        /^0x|^nullptr/.test(text) ? address(this.state, { text, to, part, ref: object?.id }) : cut(text, 40);
      const said = items.map(item =>
        items.length === 1 && rest <= 0
          ? it`${item.name}, che ${/^0x|^nullptr/.test(item.text) ? it`contiene` : it`vale`} ${what(item)}`
          : `${item.name} (${what(item)})`,
      );
      return it`Legge ${list(said)}${rest > 0 ? it`, e altri ${rest} valori` : ''}.`;
    },
    creates(objects) {
      const heap = objects.filter(({ where }) => where === HEAP);
      const own = objects
        .filter(({ where }) => where !== HEAP && where !== MAKING)
        .filter(
          ({ id }, i, all) =>
            all.length === 1 ||
            this.state.stack.some(({ vars }) => vars.some(item => item.ref === id && item.own)),
        );
      const making = objects.find(({ where }) => where === MAKING);
      return [
        making ? it`Prende forma un oggetto ${making.title}: i suoi campi hanno già un valore.` : '',
        heap.length
          ? it`Nello heap ${heap.length > 1 ? it`nascono` : it`nasce`} ${list(heap.slice(0, 3).map(object => (EN ? an(size(object)) : 'un ' + size(object))))}${heap.length > 3 ? it` e altri ${heap.length - 3} blocchi` : ''}.`
          : '',
        own.length
          ? `${own.length > 1 ? it`Nascono` : it`Nasce`} ${list(own.slice(0, 3).map(object => `${called(this.state, object.id)} (${size(object)})`))}.`
          : '',
      ]
        .filter(Boolean)
        .join(' ');
    },
    binds(item, past, target, others, made, { after, frame, old }) {
      const { label, text } = item;
      const inside =
        label.includes('.') && frame.vars.some(other => other.head && label.startsWith(other.label + '.'));
      if (inside && !old.vars.some(other => other.head && label.startsWith(other.label + '.'))) return '';
      if (item.head) {
        const fields = frame.vars
          .filter(other => other.label.startsWith(label + '.'))
          .slice(0, 4)
          .map(other => `${other.label.slice(label.length + 1)} = ${cut(other.text, 20)}`);
        return it`Nasce ${label}, di tipo ${text}${fields.length ? `: ${list(fields)}` : ''}.`;
      }
      if (item.own) return '';
      if (item.alias)
        return past
          ? ''
          : place(after, item)
            ? it`${label} è un altro nome ${of(place(after, item))}.`
            : it`${label} è un riferimento a un valore: ${cut(text, 40)}.`;
      if (text === '?')
        return it`Nasce ${label} senza un valore: il suo contenuto è casuale finché non riceve un’assegnazione.`;
      if (/^0x|^nullptr/.test(text)) return it`${label} contiene ${address(after, item)}.`;
      return !past
        ? it`Nasce ${label} con il valore ${cut(text, 40)}.`
        : past.text === text
          ? it`${label} riceve di nuovo ${cut(text, 40)}.`
          : past.text === '?'
            ? it`${label} riceve il suo primo valore, ${cut(text, 40)}.`
            : it`${label} passa da ${cut(past.text, 30)} a ${cut(text, 30)}.`;
    },
    gone: labels => {
      const names = labels.filter(label => !labels.some(other => label.startsWith(other + '.')));
      return it`Il blocco è finito: ${list(names.slice(0, 5))} non ${names.length > 1 ? it`esistono` : it`esiste`} più.`;
    },
    alters(object, old, altered, _, state) {
      const name = called(state, object.id);
      const parts = altered.slice(0, 3).map(({ item, past }) => {
        const where =
          object.size === 1 && !item.label
            ? ''
            : object.form === 'campi'
              ? `${item.label}: `
              : object.form === 'chiavi'
                ? it`alla chiave ${item.label} `
                : it`in posizione ${item.label} `;
        return past && past.label === item.label
          ? it`${where}il valore ${cut(past.text, 16)} diventa ${cut(item.text, 24)}`
          : it`${where}entra ${cut(item.text, 24)}`;
      });
      const moved = /(?:posto per|room for) (\d+)/.exec(object.where)?.[1];
      const before = /(?:posto per|room for) (\d+)/.exec(old.where)?.[1] ?? String(old.size);
      const grown =
        object.size > old.size && moved && moved !== before
          ? it` Lo spazio era finito: gli elementi sono stati copiati in un blocco più grande, da ${moved}.`
          : '';
      return it`${name} cambia: ${object.size < old.size ? it`ora ha ${plural(object.size, it`elemento`, it`elementi`)}` : list(parts) || it`il suo contenuto è diverso`}.${grown}`;
    },
    frees(blocks, state) {
      const left = state.stack
        .flatMap(({ vars }) => vars)
        .filter(({ text, ref, to }) => /^0x/.test(text) && !ref && !to)
        .map(({ label }) => label);
      return `${blocks.length > 1 ? it`${blocks.length} blocchi dello heap vengono liberati` : it`Il blocco dello heap con ${blocks[0].size === 1 && blocks[0].form !== 'campi' ? it`il valore ` + cut(blocks[0].items[0]?.text ?? '?', 24) : both('un ' + blocks[0].title, an(blocks[0].title))} viene liberato`}.${left.length ? it` ${list(left.slice(0, 3))} ${left.length > 1 ? it`conservano` : it`conserva`} un indirizzo che non è più valido.` : ''}`;
    },
    builds: name => /^(?:.*::)?(\w+)::\1$/.test(name),
    opaque: ({ kind }) => kind === 'New',
    call: (name, frame) =>
      `${name}(${frame.vars
        .filter(({ label }) => label !== 'this' && !label.includes('.'))
        .map(({ text }) => cut(text, 16))
        .join(', ')})`,
    entra(name, frame, again) {
      const values = frame.vars
        .filter(({ label }) => label !== 'this' && !label.includes('.'))
        .slice(0, 4)
        .map(item =>
          item.alias && place(this.state, item)
            ? it`${item.label}, altro nome ${of(place(this.state, item))}`
            : `${item.label} = ${/^0x/.test(item.text) ? address(this.state, item) : cut(item.text, 24)}`,
        );
      const what = /::~/.test(name)
        ? it`Comincia il distruttore ${name.split('::').at(-1)}: l’oggetto sta per sparire`
        : this.builds(name)
          ? it`Comincia il costruttore di ${name.split('::').at(-1)}`
          : it`Comincia ${name}`;
      return it`${what}. Nello stack nasce il suo riquadro${values.length ? it`, con ` + list(values) : ''}.`;
    },
    torna(name, { result }) {
      return this.builds(name)
        ? it`Il costruttore termina: l’oggetto è pronto.`
        : /::~/.test(name)
          ? it`Il distruttore termina: l’oggetto non esiste più.`
          : name === 'main'
            ? it`main termina, e con lei il programma.`
            : result
              ? it`${name} restituisce ${/^0x/.test(result.text) ? it`un indirizzo` : cut(result.text, 40)}. Le sue variabili spariscono dallo stack.`
              : it`${name} termina. Le sue variabili spariscono dallo stack.`;
    },
    esce: name =>
      it`${name} non raccoglie l’eccezione: termina, le sue variabili vengono distrutte e l’eccezione passa a chi l’ha chiamata.`,
    error: text => it`Il programma si interrompe: ${text}.`,
    plain(kind, statement, step, broken) {
      return broken && !['Return', 'Raise'].includes(kind)
        ? it`La riga chiama una funzione: il programma passa al suo codice.`
        : ({
            Break: it`break interrompe il ciclo o lo switch.`,
            Continue: it`continue passa subito al giro seguente.`,
            Return: it`La funzione prepara il risultato e termina.`,
            Except: step.caught
              ? it`L’eccezione viene raccolta qui: ${step.caught}.`
              : it`L’eccezione viene raccolta qui e il programma prosegue da questo blocco.`,
            Raise: it`Il programma lancia un’eccezione: la funzione si interrompe e si cerca chi la raccoglie.`,
            Switch: it`Il valore decide da quale caso proseguire.`,
            Goto: it`Il programma salta all’etichetta indicata.`,
          }[kind] ??
            (step.event === 'riga' || step.event === 'giro'
              ? it`L’istruzione è stata eseguita. Variabili e oggetti restano come prima.`
              : it`Il programma riprende da qui.`));
    },
  };
}
// Java: the variables of the calls hold numbers or references, the objects live in the heap until nobody
// refers to them any more.
function java() {
  const START = /^(?:inizio di|start of) /;
  const thing = title =>
    /\[\]$/.test(title)
      ? both('array ' + title, title + ' array')
      : /(?:List|Map|Set|Deque|Queue|Vector|Stack|Builder|Exception|Error|Entry)$/.test(title)
        ? title
        : both('oggetto ' + title, title + ' object');
  const vowel = /^[aeiouAEIOU]/;
  const un = title => both('un ' + thing(title), an(thing(title)));
  const il = title =>
    EN ? 'the ' + thing(title) : vowel.test(thing(title)) ? 'l’' + thing(title) : 'il ' + thing(title);
  const del = title =>
    EN ? 'to the ' + thing(title) : vowel.test(thing(title)) ? 'all’' + thing(title) : 'al ' + thing(title);
  const size = ({ title, size: n, form }) =>
    form === 'campi'
      ? un(title)
      : `${un(title)} ${n ? it`con ${count(n, it`elemento`, it`elementi`)}` : it`senza elementi`}`;
  const shown = ({ text, ref }) => (ref ? it`un riferimento a ` : '') + cut(text, 24);
  const own = vars => vars.filter(({ label }) => label !== 'this');
  const plain = text => text.replace(/^(?:[\w$]+\.)+(?=\w)/, '');
  return {
    ...common,
    preface: it`Prima dell’esecuzione il compilatore legge tutto il testo, controlla nomi e tipi in ogni riga e scrive il bytecode. La macchina virtuale vedrà soltanto quello.`,
    start: it`Il compilatore ha tradotto tutto il programma in bytecode e non ha trovato errori. La macchina virtuale comincia da main, in qualunque punto del testo si trovi.`,
    nothing: ' ',
    tests: ['If', 'While', 'For'],
    defines: [],
    heap: '',
    heading: it`Oggetti nello heap`,
    empty: [
      it`Il disegno mostra la memoria del tuo programma: nello stack le variabili dei metodi in corso, nello heap gli oggetti e gli array, e i riferimenti che li uniscono.`,
    ],
    outline: it`A sinistra lo stack, con un riquadro per ogni metodo in corso; a destra lo heap con oggetti, array e raccolte. Una variabile di tipo semplice contiene il suo valore, le altre un riferimento, cioè una freccia verso l’oggetto. I testi sono scritti accanto al nome: anche loro, per Java, sono oggetti.`,
    read(items, rest) {
      const what = ({ text, object }) => (object ? it`un riferimento ${del(object.title)}` : cut(text, 40));
      const said = items.map(item =>
        items.length === 1 && rest <= 0
          ? it`${item.name}, che ${item.object ? it`contiene` : it`vale`} ${what(item)}`
          : `${item.name} (${item.object ? thing(item.object.title) : what(item)})`,
      );
      return it`Legge ${list(said)}${rest > 0 ? it`, e altri ${rest} valori` : ''}.`;
    },
    creates: objects =>
      it`Nello heap ${objects.length > 1 ? it`nascono` : it`nasce`} ${list(objects.slice(0, 3).map(size))}${objects.length > 3 ? it` e altri ${objects.length - 3} oggetti` : ''}.`,
    frees(objects) {
      return objects.length > 1
        ? it`Nessuna variabile porta più a ${objects.length} oggetti: il garbage collector può liberare la loro memoria.`
        : it`Nessuna variabile porta più ${del(objects[0].title)}: il garbage collector può liberare la sua memoria.`;
    },
    binds(item, past, target, others, made) {
      const { label, text } = item;
      if (target)
        return it`${label} riceve un riferimento ${made ? it`al nuovo ${thing(target.title)}` : del(target.title)}${!made && others.length ? it`, lo stesso di ${list(others.slice(0, 3))}: l’oggetto è uno solo` : ''}.`;
      if (text === 'null')
        return past?.ref
          ? it`${label} ora vale null: non porta più a nessun oggetto.`
          : past
            ? it`${label} vale null.`
            : it`Nasce ${label} con il valore null: non porta a nessun oggetto.`;
      return !past
        ? it`Nasce ${label} con il valore ${cut(text, 40)}.`
        : past.text === text
          ? it`${label} riceve di nuovo ${cut(text, 40)}.`
          : past.ref
            ? it`${label} ora vale ${cut(text, 40)}.`
            : it`${label} passa da ${cut(past.text, 30)} a ${cut(text, 30)}.`;
    },
    alters(object, old, altered, names) {
      const where = ({ item: { label } }) =>
        object.form === 'sequenza'
          ? it`in posizione ${label}`
          : object.form === 'chiavi'
            ? it`alla chiave ${label}`
            : object.form === 'campi'
              ? it`nel campo ${label}`
              : '';
      const parts =
        object.form === 'insieme'
          ? [it`ora ha ${count(object.size, it`elemento`, it`elementi`)}`]
          : altered
              .slice(0, 3)
              .map(part =>
                part.past && part.past.label === part.item.label
                  ? part.past.ref && part.item.ref
                    ? it`${where(part)} il riferimento porta ora a un altro oggetto, ${cut(part.item.text, 24)}`
                    : it`${where(part)} il valore ${cut(part.past.text, 16)} diventa ${shown(part.item)}`
                  : it`${where(part)} entra ${shown(part.item)}`,
              );
      return it`${cap(il(object.title))} cambia: ${object.size < old.size ? it`ora ha ${count(object.size, it`elemento`, it`elementi`)}` : list(parts) || it`ha un contenuto diverso`}.${names.length > 1 ? it` La modifica si vede da ${list(names.slice(0, 4))}.` : ''}`;
    },
    gone: labels =>
      it`${labels.length > 1 ? it`Le variabili` : it`La variabile`} ${list(labels.slice(0, 5))} non ${labels.length > 1 ? it`esistono` : it`esiste`} più: il suo blocco è finito.`,
    outcome(kind, text, name) {
      return /^(?:true|false)$/.test(text)
        ? common.outcome.call(this, kind, text, '')
        : it`La condizione decide quale strada prende il programma.`;
    },
    builds: name => /^new /.test(name),
    opaque: ({ kind }) => kind === 'New',
    call: (name, frame) =>
      `${name}(${own(frame.vars)
        .map(({ text }) => cut(text, 16))
        .join(', ')})`,
    entra(name, frame) {
      const values = own(frame.vars)
        .slice(0, 4)
        .map(({ label, text }) => `${label} = ${cut(text, 24)}`);
      const object = frame.vars.find(({ label }) => label === 'this')?.text;
      const what = this.builds(name)
        ? it`Comincia il costruttore di ${name.slice(4)}: l’oggetto esiste già, e this porta a lui`
        : START.test(name)
          ? it`Java prepara la classe ${name.replace(START, '')}`
          : object
            ? it`Comincia ${name}: this porta ${del(object)}`
            : it`Comincia ${name}`;
      return it`${what}. Nello stack nasce il suo riquadro${values.length ? it`, con ` + list(values) : ''}.`;
    },
    torna(name, { result }) {
      if (this.builds(name))
        return it`Il costruttore termina: l’oggetto è pronto e il suo riferimento torna a chi ha scritto new.`;
      return result
        ? it`${name} restituisce ${result.ref ? it`un riferimento a ${cut(result.text, 40)}` : cut(result.text, 40)}. Il suo riquadro sparisce dallo stack.`
        : it`${name} termina. Il suo riquadro sparisce dallo stack.`;
    },
    passes: name =>
      it`Ora lavora il thread ${name}. Il disegno passa al suo stack; lo heap è lo stesso per tutti i thread.`,
    esce: name =>
      it`${name.replace(/^new /, it`Il costruttore di `)} non raccoglie l’eccezione: termina, e l’eccezione passa a chi l’ha chiamato.`,
    error: text =>
      it`Viene lanciata ${cut(plain(text), 160).replace(/\.$/, '')}. L’istruzione si interrompe.`,
    plain(kind, statement, step, broken) {
      return broken && !['Return', 'Raise'].includes(kind)
        ? it`La riga chiama un metodo o un costruttore: il programma passa al suo codice.`
        : ({
            Break: it`break interrompe il ciclo o lo switch.`,
            Continue: it`continue passa subito al giro seguente.`,
            Return: it`Il metodo prepara il risultato e termina.`,
            Except: it`catch raccoglie ${plain(step.caught) || it`l’eccezione`}: il programma prosegue da questo blocco.`,
            Raise: it`throw lancia l’eccezione: il metodo si interrompe e Java cerca chi la raccoglie.`,
            Switch: it`Il valore decide da quale caso proseguire.`,
          }[kind] ??
            (step.event === 'riga' || step.event === 'giro'
              ? it`L’istruzione è stata eseguita. Variabili e oggetti restano come prima.`
              : it`Il programma riprende da qui.`));
    },
  };
}
