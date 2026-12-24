// What a program asks of the operating system, step by step, and where an exception goes: the one of the
// processor through the kernel, the one of the language back along the calls. The requests are those that the
// same program makes under Linux on x86-64, written as strace lists them.
import { LOCALE, it } from '../../common/i18n.mjs';
import { REFUSED, SERVICES } from '../asm/system.mjs';
import { OpenFiles, opened } from './files.mjs';

const encoder = new TextEncoder();
const bytes = text => encoder.encode(text).length;
const cut = (text, length) => (text.length > length ? text.slice(0, length - 1) + '…' : text);
const quoted = text =>
  '"' +
  cut(text, 26).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\t/g, '\\t') +
  '"';
const many = n => (n === 1 ? it`un byte` : it`${n.toLocaleString(LOCALE)} byte`);
export const DEVICES = ['schermo', 'tastiera', 'file', 'memoria', 'processi'];

// between: who stands between the program and the kernel. start: what the kernel starts, and what that asks by
// itself. waits: the library keeps the text until the end of a line. says: what the text goes through.
export const HOSTS = {
  python: {
    between: it`Interprete e libreria`,
    start: [
      ['execve', 'python3', it`python3", "programma.py`],
      ['openat', it`programma.py`],
    ],
    waits: true,
    says: it`print consegna il testo alla libreria`,
  },
  r: {
    between: it`Interprete e libreria`,
    start: [
      ['execve', 'Rscript', 'Rscript", "script.R'],
      ['openat', 'script.R'],
    ],
    waits: false,
    says: it`R consegna il testo alla libreria`,
  },
  java: {
    between: it`Macchina virtuale`,
    start: [
      ['execve', 'java', 'java", "Main'],
      ['openat', 'Main.class'],
    ],
    waits: false,
    says: it`System.out consegna il testo alla macchina virtuale`,
  },
  cpp: {
    between: it`Libreria di C++`,
    start: [['execve', it`./programma`, it`./programma`]],
    waits: true,
    says: it`std::cout consegna il testo alla libreria`,
  },
  processore: { between: '', start: [['execve', it`./programma`, it`./programma`]], waits: false, says: '' },
};
const PROCESS = {
  python: it`Il processo che nasce è l’interprete, un programma già tradotto. Il tuo script è un file di testo: l’interprete lo apre e lo legge.`,
  r: it`Il processo che nasce è l’interprete, un programma già tradotto. Il tuo script è un file di testo: l’interprete lo apre e lo legge.`,
  java: it`Il processo che nasce è la macchina virtuale, un programma già tradotto. Il bytecode è un file che la macchina virtuale apre e legge.`,
  cpp: it`Il processo che nasce è il tuo programma: il file eseguibile contiene già le istruzioni del processore.`,
  processore: it`Il processo che nasce è il tuo programma: il file eseguibile contiene già le istruzioni del processore.`,
};
// The expressions that ask something of the operating system, besides those that write on the screen.
const INPUT = {
  python: /\binput\s*\(|\bstdin\b/,
  cpp: /\bcin\b|\bgetline\s*\(/,
  java: /\.(?:next(?:Int|Line|Double|Long|Boolean)|readLine)\s*\(/,
  r: /\breadline\s*\(|\bstdin\b/,
};
// The functions that open a file, use it and close it: those that write, then those that read. For the files
// that stay open see files.mjs.
const FILES = {
  python: [
    /\.(?:write_(?:text|bytes)|to_csv)\s*\(|\bsave(?:txt)?\s*\(\s*["']/,
    /\.read_(?:text|bytes)\s*\(|\bread_csv\s*\(|\b(?:loadtxt|genfromtxt|load)\s*\(\s*["']/,
  ],
  cpp: [],
  java: [/\bFiles\s*\.\s*write(?:String)?\s*\(/, /\bFiles\s*\.\s*(?:read\w*|lines)\s*\(/],
  r: [
    /\b(?:write\.csv2?|write\.table|saveRDS|writeLines)\s*\(/,
    /\b(?:read\.csv2?|read\.table|read\.delim|readLines|readRDS|scan)\s*\(/,
  ],
};
const SLEEP = /\b(?:time\.sleep|Thread\.sleep|Sys\.sleep|sleep_for)\s*\(/;
const NOT_A_FILE = /\btext\s*=|textConnection/;
const BLOCKS = ['For', 'ForRange', 'While', 'DoWhile', 'If', 'With', 'Try', 'TryStar', 'Match', 'Switch'];
const DEFINITIONS = ['FunctionDef', 'FunctionDecl', 'ClassDef', 'AsyncFunctionDef'];

const call = (name, device, line, said, more = {}) => ({
  type: 'chiamata',
  name,
  device,
  line: `${name}(${line}`,
  said,
  ...more,
});
const writes = (descriptor, text) =>
  call(
    'write',
    'schermo',
    `${descriptor}, ${quoted(text)}, ${bytes(text)}) = ${bytes(text)}`,
    it`Il kernel controlla che i byte appartengano al programma, li consegna allo schermo e risponde quanti ne ha scritti: ${bytes(text).toLocaleString(LOCALE)}.`,
    { asks: many(bytes(text)), answers: String(bytes(text)), text },
  );
const told = (text, { between }) => ({
  ...writes(2, text),
  report: true,
  said: it`Nessuno ha raccolto l’eccezione. ${{ 'Macchina virtuale': it`La macchina virtuale`, 'Libreria di C++': it`La libreria` }[between] ?? it`L’interprete`} scrive il messaggio sul descrittore 2, quello degli errori, poi termina il processo.`,
});
const ends = code =>
  call(
    'exit_group',
    'processi',
    `${code}) = ?`,
    it`Il kernel chiude il processo: riprende la memoria, chiude i file rimasti aperti e conserva il codice di uscita, ${code}, per chi ha avviato il programma. Da questa chiamata non si torna.`,
    { asks: it`codice ` + code, over: true },
  );
const aborts = (why, lost) =>
  call(
    'tgkill',
    'processi',
    'pid, tid, SIGABRT) = 0',
    it`${why} La libreria chiama abort, che chiede al kernel di inviare al processo il segnale SIGABRT: il kernel lo chiude.${lost ? it` Il testo rimasto nel buffer non raggiunge lo schermo; il laboratorio lo mostra ugualmente.` : ''}`,
    { asks: 'SIGABRT', over: true },
  );
const starts = ([name, file, rest], language, pc = 'rip') =>
  name === 'execve'
    ? call(
        name,
        'processi',
        `"${file}", ["${rest}"], …) = 0`,
        it`Il kernel prepara il processo: gli assegna una memoria tutta sua, vi copia le istruzioni dal disco, prepara lo stack e scrive in ` +
          pc +
          it` l’indirizzo da cui cominciare. ` +
          PROCESS[language],
        { asks: file, answers: it`processo pronto`, start: true, file },
      )
    : call(
        name,
        'file',
        `AT_FDCWD, "${file}", O_RDONLY) = 3`,
        it`Il kernel apre il file e risponde con un numero, il descrittore, che lo identificherà nelle richieste seguenti.`,
        { asks: file, answers: it`descrittore ` + 3, start: true, file },
      );
function onFile({ name, file = '', writing = false, number = 3, before = '', missing = false }) {
  if (missing)
    return refuses(
      file,
      it`La libreria lo annota nella variabile, che da questo momento vale falso in una condizione, e il programma prosegue.`,
    );
  return { ...fileCall(name, file, writing, number), ...(before ? { before } : {}) };
}
const refuses = (file, then) =>
  call(
    'openat',
    'file',
    `AT_FDCWD, ${file ? `"${cut(file, 24)}"` : '…'}, …) = -1 ENOENT`,
    it`Il kernel cerca il file nella cartella e non lo trova: risponde con un numero negativo, che indica il motivo. ${then}`,
    { asks: cut(file || it`nome del file`, 18), answers: '−1', refused: true, file },
  );
// The exceptions with which a library tells that the kernel has not found a file.
const NOT_FOUND =
  /FileNotFoundError|FileNotFoundException|NoSuchFileException|cannot open (?:the connection|file)/;
function fileCall(name, file, writing, number) {
  if (name === 'openat')
    return call(
      name,
      'file',
      `AT_FDCWD, ${file ? `"${cut(file, 24)}"` : '…'}, ${writing ? `O_WRONLY|O_CREAT|${writing === 'a' ? 'O_APPEND' : 'O_TRUNC'}, 0666` : 'O_RDONLY'}) = ${number}`,
      it`Il kernel cerca il file nella cartella${writing ? (writing === 'a' ? it`: se manca lo crea, se esiste ne conserva il contenuto e scriverà alla fine. Controlla` : it`: se manca lo crea, se esiste lo svuota. Controlla`) : it`, controlla`} che il programma abbia il permesso di ${writing ? it`scriverlo` : it`leggerlo`} e risponde con un numero, il descrittore, che lo identificherà nelle richieste seguenti.`,
      {
        asks: cut(file || it`nome del file`, 18),
        answers: it`descrittore ` + number,
        file,
        writing: Boolean(writing),
      },
    );
  if (name === 'close')
    return call(
      name,
      'file',
      number + ') = 0',
      it`Il file non serve più: il kernel libera il descrittore.` +
        (writing ? it` I dati scritti arrivano al disco poco dopo.` : ''),
      { asks: it`descrittore ` + number, answers: '0', file, writing: Boolean(writing) },
    );
  return call(
    name,
    'file',
    number + (name === 'read' ? it`, …, 4096) = numero di byte letti` : it`, …) = numero di byte scritti`),
    name === 'read'
      ? it`Il kernel copia i byte dal disco alla memoria del programma. Se il file è stato usato da poco ne ha già una copia nella RAM, e il disco non serve.`
      : it`Il kernel copia i byte dalla memoria del programma alla propria, e più tardi li scrive sul disco.`,
    { asks: it`descrittore ` + number, answers: 'byte', file },
  );
}
// The exceptions of an x86-64 processor: their name, their number in the table, and the signal of Linux.
const TRAPS = {
  divide: {
    vector: '#DE',
    number: 0,
    title: it`divisione impossibile`,
    signal: 'SIGFPE',
    shell: 'Floating point exception',
  },
  segfault: {
    vector: '#PF',
    number: 14,
    title: it`indirizzo non accessibile`,
    signal: 'SIGSEGV',
    shell: 'Segmentation fault',
  },
  illegal: {
    vector: '#UD',
    number: 6,
    title: it`istruzione sconosciuta`,
    signal: 'SIGILL',
    shell: 'Illegal instruction',
  },
};
const looksUp = item =>
  it`cerca, nella tabella che il kernel ha preparato all’avvio, la voce ${item.number}: ${item.title}`;
const trap = (kind, extra = '', traps = TRAPS, looks = looksUp) => {
  const item = traps[kind];
  return {
    type: 'eccezione',
    mark: it`${item.vector}, voce ${item.number}`,
    ...item,
    said: it`L’istruzione non può essere completata. La CPU passa in modalità kernel e ${looks(item)}. Il kernel invia al processo il segnale ${item.signal}; se il programma non ha una funzione che lo gestisce, il processo viene chiuso e la shell scrive «${item.shell}».${extra}`,
  };
};

const TICK = it`Un orologio, intanto, interrompe il processore da cento a mille volte al secondo: ogni volta il kernel può dare il turno a un altro programma.`;
const nothing = () => ({
  type: 'niente',
  said:
    it`Questo passaggio usa soltanto il processore e la memoria del programma: il kernel non interviene. ` +
    TICK,
});

// ---- A recorded program. It goes along the steps, because the text waits in the buffer of the library.
export class ProgramCalls {
  constructor(language) {
    this.language = language;
    this.host = HOSTS[language];
  }
  #reset(recording) {
    this.key = recording;
    this.n = recording.first;
    this.waiting = '';
    this.files = new OpenFiles(this.language, recording.sources.keys());
    this.flight = null;
    this.events = null;
    this.counts = new Map();
    if (!recording.first) for (const [name] of this.host.start) this.#count(this.counts, name);
  }
  #count(counts, name) {
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  // status and exit: how the program is after the step.
  at(recording, n, { status, exit = 0 }) {
    if (this.key !== recording || n < this.n) this.#reset(recording);
    while (this.n < n) {
      this.events = this.#step(recording, ++this.n);
      for (const { type, name } of this.events) if (type === 'chiamata') this.#count(this.counts, name);
    }
    const events =
      n === recording.first
        ? recording.first
          ? [nothing()]
          : this.host.start.map(item => starts(item, this.language))
        : [...this.events];
    const counts = new Map(this.counts);
    let { waiting } = this;
    if (n === recording.last && (status === 'finito' || status === 'errore')) {
      const left = this.files.end();
      const last = [];
      const killed = events.some(
        ({ type, name }) => type === 'eccezione' || type === 'controllo' || name === 'tgkill',
      );
      const fails = status === 'errore' && this.language === 'cpp' && !killed;
      if (waiting && !killed && !fails) {
        last.push(writes(1, waiting));
        waiting = '';
      }
      last.push(...left.map(onFile));
      if (left.lost)
        last.push({
          type: 'attesa',
          buffer: it`testo perduto`,
          said: it`Il programma finisce senza aver chiuso il file: il testo rimasto nel buffer della libreria va perduto e il file resta vuoto o incompleto.`,
        });
      const asked = /^SystemExit(?:: ([\s\S]*))?$/.exec(recording.step(n)?.error ?? '');
      const code = asked ? (/^\d+$/.test(asked[1]) ? Number(asked[1]) : asked[1] ? 1 : 0) : undefined;
      if (status === 'errore' && !killed && code === undefined) {
        if (fails) {
          last.push(aborts(it`Nessuna funzione ha raccolto l’eccezione.`, waiting));
        } else {
          const { name = 'Errore', message = '' } = this.flight ?? {};
          if (!events.some(({ report }) => report))
            last.push(
              told(
                (this.language === 'java'
                  ? `Exception in thread "main" ${this.flight?.type ?? name}${message && ': ' + message}`
                  : `Error: ${message || name}`) + '\n',
                this.host,
              ),
            );
          last.push(ends(1));
        }
      } else if (!killed) {
        last.push(ends(code ?? exit));
      }
      for (const { name } of last) this.#count(counts, name);
      events.splice(0, events.length, ...events.filter(({ type }) => type !== 'niente'), ...last);
    }
    return { events: events.length ? events : [nothing()], counts, waiting, host: this.host };
  }
  #step(recording, n) {
    const { language, host } = this;
    const step = recording.step(n);
    const before = recording.state(n - 1);
    const after = recording.state(n);
    const statement = recording.statement(step.at);
    const kind = statement?.kind ?? '';
    const out = [];
    const own = ['riga', 'giro'].includes(step.event) && statement && !DEFINITIONS.includes(kind);
    const source = !own
      ? ''
      : BLOCKS.includes(kind) || statement.endLine - statement.line > 6
        ? recording.source(statement)
        : recording.slice(
            statement.path,
            statement.line,
            statement.column,
            statement.endLine,
            statement.endColumn,
          );
    // The last words of a program that an error has stopped are the message of the error.
    const words = recording.printed(before.out, after.out);
    const report = n === recording.last && (step.error || step.event === 'esce') ? words : '';
    const printed = report ? '' : words;
    const runs = own && step.event === 'riga' && !step.error;
    const held = this.files.named(source).length > 0;
    const asks = INPUT[language].test(source) && runs && !held;
    const direct = !host.waits || /\bcerr\b|\bflush\b|\bendl\b|\bstderr\b/.test(source);
    // The files first: what a line prints may come from there. Those that close by themselves close at the end.
    const wanted = this.files.step({
      statement,
      source,
      text: (recording.sources.get(statement?.path) ?? '').split('\n').slice(0, statement?.line).join('\n'),
      after,
      next: recording.following(n),
      runs,
    });
    if (wanted.waits)
      out.push({
        type: 'attesa',
        buffer: it`per il file`,
        said: it`Il testo resta nel buffer della libreria, cioè nella memoria del programma: sul disco non è ancora cambiato nulla. Raggiunge il kernel quando il buffer è pieno o quando il file si chiude.`,
      });
    out.push(...wanted.filter(({ late }) => !late).map(onFile));
    if (runs && !held && !wanted.length) {
      const file = /["']([^"'\n]*\.\w{1,8})["']/.exec(source)?.[1] ?? '';
      const found = FILES[language].findIndex(pattern => pattern.test(source));
      if (found >= 0 && !NOT_A_FILE.test(source) && (language !== 'r' || file || !printed))
        out.push(
          ...['openat', found ? 'read' : 'write', 'close'].map(name =>
            onFile({ name, file, writing: !found }),
          ),
        );
    }
    // The text for the screen: with a library that waits, it leaves at the end of a line.
    if (printed || (asks && this.waiting)) {
      const all = this.waiting + printed;
      const to = direct || asks ? all.length : all.lastIndexOf('\n') + 1;
      const gone = all.slice(0, to);
      this.waiting = all.slice(to);
      if (gone)
        out.push({
          ...writes(/\bcerr\b|\bstderr\b/.test(source) ? 2 : 1, gone),
          before: this.waiting ? '' : it`${host.says}, che chiama write.`,
        });
      else
        out.push({
          type: 'attesa',
          said: it`Il testo resta nel buffer della libreria: verrà consegnato al kernel alla fine della riga, tutto insieme. Ogni chiamata di sistema costa centinaia di volte più di una somma, e così se ne fa una sola.`,
        });
    }
    if (asks) {
      const value = step.values.find(
        item =>
          item.kind === 'Call' &&
          /^input\s*\(/.test(
            recording.slice(statement.path, item.line, item.column, item.endLine, item.endColumn),
          ),
      );
      const text = /^(['"])(.*)\1$/.exec(value?.text ?? '')?.[2];
      out.push(
        call(
          'read',
          'tastiera',
          text === undefined
            ? it`0, …, 4096) = numero di byte letti`
            : `0, ${quoted(text + '\n')}, 4096) = ${bytes(text) + 1}`,
          it`Finché non si preme Invio il kernel tiene fermo il programma e dà il processore ad altri. Poi copia i caratteri nella memoria del programma e lo fa ripartire.`,
          {
            asks: it`una riga`,
            answers: text === undefined ? it`i caratteri` : many(bytes(text) + 1),
            typed: text ?? '',
          },
        ),
      );
    }
    if (runs && SLEEP.test(source))
      out.push(
        call(
          'clock_nanosleep',
          'processi',
          'CLOCK_REALTIME, 0, …) = 0',
          it`Il programma chiede di aspettare. Il kernel lo mette da parte e lo risveglia quando il tempo è passato: nel frattempo il processore lavora per altri.`,
          { asks: it`una pausa`, answers: '0' },
        ),
      );
    out.push(...wanted.filter(({ late }) => late).map(onFile));
    out.push(...this.#exception(recording, step, before, after, statement, kind));
    // The checks of C++ write their message before they stop the program.
    if (report && language === 'cpp') {
      if (!out.some(({ type }) => type === 'eccezione' || type === 'controllo'))
        out.splice(-1, 0, writes(2, report));
    } else if (report) {
      out.push(told(report, host));
    }
    if (
      !out.length &&
      [...after.heap].some(
        ([id, { where }]) => !before.heap.has(id) && (language !== 'cpp' || where === it`nello heap`),
      ) &&
      !DEFINITIONS.includes(kind)
    )
      out.push({
        type: 'memoria',
        said: it`Il gestore della memoria prende il posto da una zona che il kernel ha già assegnato al programma, quindi il kernel non interviene. Quando la zona finisce il gestore ne chiede un’altra, grande, con mmap o brk.`,
      });
    return out.length
      ? out
      : [
          wanted.known
            ? {
                type: 'niente',
                said: it`Il contenuto del file è già nel buffer della libreria, che la prima volta ne ha letto un blocco intero: il kernel non interviene.`,
              }
            : nothing(),
        ];
  }
  // ---- An exception of the language: where it is born, the calls that it goes through, who takes it.
  #exception(recording, step, before, after, statement, kind) {
    const { language } = this;
    const cpp = language === 'cpp';
    const { error } = step;
    if (cpp && error && step.event !== 'esce') {
      if (/division by zero/.test(error))
        return [trap('divide', it` Il laboratorio si ferma un attimo prima, per indicare la riga.`)];
      if (/null pointer|unaligned|invalid|out of (?:its )?bounds memory/.test(error))
        return [trap('segfault', it` Il laboratorio si ferma un attimo prima, per indicare la riga.`)];
      if (error === 'unreachable' && kind !== 'Raise' && !this.flight)
        return [aborts(it`Un controllo della libreria non è stato superato.`)];
      if (/runtime error/.test(error))
        return [
          {
            type: 'controllo',
            said: it`Il controllo è del laboratorio. In un programma ordinario il processore userebbe l’indirizzo sbagliato senza accorgersene: se appartiene al programma il kernel non interviene e l’errore resta nascosto.`,
          },
        ];
    }
    if (/^(?:SystemExit|GeneratorExit|StopIteration|StopAsyncIteration)\b/.test(error)) return [];
    const raised = cpp && kind === 'Raise' && step.event === 'riga';
    const names = state =>
      state.stack
        .map(({ name, kind: what }) =>
          what === 'file' ? { file: true, name: 'script' } : { name: name.replace(/\(.*$/s, '') + '()' },
        )
        .filter(({ file }) => !file || language === 'python' || language === 'r');
    if ((error && step.event !== 'esce') || raised) {
      const [, type, message] =
        /^([\w.$]*(?:Error|Exception|Interrupt|Exit|Warning)|[\w.$]+)(?:: ([\s\S]*))?$/.exec(error) ?? [
          null,
          '',
          error,
        ];
      const source = recording.source(statement);
      this.flight = {
        type,
        gone: [],
        name:
          language === 'r'
            ? it`errore`
            : raised
              ? (/throw\s+([\w:]+)/.exec(source)?.[1]?.replace(/^std::/, '') ?? it`eccezione`)
              : cpp
                ? it`eccezione`
                : (type || it`errore`).replace(/^.*[.$]/, ''),
        message: language === 'r' ? error : raised ? (/"([^"]*)"/.exec(source)?.[1] ?? '') : (message ?? ''),
      };
      const state = step.event === 'torna' ? after : before;
      const refused = !cpp && NOT_FOUND.test(error) && step.event === 'riga';
      this.flight.refused = refused;
      const file = refused
        ? opened(language, source, source)[0]?.file || (/["']([^"'\n]*\.\w{1,8})["']/.exec(source)?.[1] ?? '')
        : '';
      return [
        ...(refused
          ? [refuses(file, it`La libreria trasforma la risposta in un’eccezione del linguaggio.`)]
          : []),
        this.#flying('nasce', names(state), state.hidden),
      ];
    }
    if (step.event === 'esce') {
      this.flight ??= {
        gone: [],
        name: (error || it`eccezione`).split(':')[0].replace(/^.*[.$]/, ''),
        message: '',
      };
      const left = names(before).at(-1);
      if (left) this.flight.gone.unshift(left);
      return [this.#flying('risale', names(after), after.hidden)];
    }
    if (this.flight && kind === 'Except') {
      if (step.caught && !this.flight.message)
        this.flight.message = step.caught.split(': ').slice(1).join(': ') || (cpp ? step.caught : '');
      const done = this.#flying('raccolta', names(after), after.hidden);
      this.flight = null;
      return [done];
    }
    return [];
  }
  // frames: the calls still open, then those that the exception has closed. hidden: how many, after the first
  // one, the recording leaves out.
  #flying(phase, open, hidden) {
    const { name, message, gone } = this.flight;
    const here = open.at(-1);
    const from = gone[0]?.name ?? it`La funzione`;
    const subject = { eccezione: it`L’eccezione`, errore: it`L’errore` }[name] ?? name;
    const object = { eccezione: it`l’eccezione`, errore: it`l’errore` }[name] ?? name;
    const into = !here ? it`nel programma` : here.file ? it`nello script` : it`in ` + here.name;
    const taker = !here ? it`il programma` : here.file ? it`lo script` : here.name;
    return {
      type: 'errore',
      phase,
      name,
      message,
      frames: [...open, ...gone],
      at: open.length - 1,
      hidden,
      said: {
        nasce: it`${subject} nasce ${into}: è un oggetto del linguaggio, che descrive il problema. L’istruzione si interrompe e si cerca, nella funzione stessa e poi in quelle che l’hanno chiamata, chi sappia gestirlo. ${this.flight.refused ? it`Il kernel ha dato soltanto la risposta: del percorso dell’eccezione non sa nulla` : it`Il kernel non ne sa nulla`}.`,
        risale: it`${from} non gestisce ${object}: il suo riquadro viene tolto dallo stack e l’eccezione passa a chi aspettava il risultato, ${taker}.`,
        raccolta: it`${here && !here.file ? taker : taker[0].toUpperCase() + taker.slice(1)} raccoglie ${object}: il programma prosegue dal blocco che gestisce l’errore, come se la chiamata avesse avuto un altro esito.${this.flight.refused ? '' : it` In questo percorso il kernel non è intervenuto.`}`,
      }[phase],
    };
  }
}

// ---- The simulator of the processor.
export class MachineCalls {
  constructor(processor) {
    this.processor = processor;
  }
  at(machine) {
    const {
      pc,
      system: { entering: enters, looks },
    } = this.processor;
    const traps = this.processor.system.traps ?? TRAPS;
    const { status, last, fault, exitCode } = machine;
    const host = HOSTS.processore;
    const counts = new Map([['execve', 1]]);
    const count = name => counts.set(name, (counts.get(name) ?? 0) + 1);
    for (const { service, outside } of machine.history) {
      if (service) count(service.name ?? it`altro`);
      if (outside?.bytes) count('write');
      if (outside?.typed != null) count('read');
    }
    let events;
    if (status === 'errore')
      events =
        fault.kind === 'abort'
          ? [aborts(fault.message)]
          : traps[fault.kind]
            ? [trap(fault.kind, '', traps, looks)]
            : [nothing()];
    else if (!last) events = host.start.map(item => starts(item, 'processore', pc));
    else if (last.service) events = [this.#service(last.service, exitCode, enters)];
    else if (last.outside) events = this.#library(last.outside, status, exitCode);
    else events = [nothing()];
    return { events, counts, waiting: '', host };
  }
  #service(
    { number: asked, name, kind, device = 'processi', bytes: list, answer, arguments: given, path, way },
    exitCode,
    enters,
  ) {
    const text = list ? new TextDecoder().decode(list) : '';
    const size = list?.length ?? 0;
    const back = way.names[0];
    const before = it`In ${way.names[0]} c’è ${asked}, il numero di ${name ?? it`un servizio`}. ${way.width === 4 ? it`int salva rip e i flag sullo stack del kernel e salta alla voce 128 della tabella delle eccezioni.` : enters} `;
    const named = path
      ? `"${path}", …`
      : given
          .slice(0, 3)
          .map(value => (value < 4096n ? String(value) : '0x' + value.toString(16)))
          .join(', ');
    if (kind === 'exit') return { ...ends(exitCode), name, line: `${name}(${exitCode}) = ?`, before };
    if (answer < 0n)
      return call(
        name ?? way.said,
        device,
        `${name ? named : asked}) = ${answer}`,
        it`Il kernel rifiuta la richiesta e lascia in ${back} ${answer}: ${REFUSED[answer] ?? it`un errore`}. Il programma prosegue, e sta a lui controllare la risposta.`,
        { asks: it`servizio ` + asked, answers: String(answer), before, refused: true },
      );
    if (kind === 'write')
      return device === 'disco'
        ? call(
            name,
            'file',
            `${given[0]}, ${quoted(text)}, ${size}) = ${size}`,
            it`Il kernel copia i byte in una memoria propria e li porta sul disco più tardi, insieme ad altri. Risponde quanti ne ha accettati: ${size}.`,
            { asks: many(size), answers: String(size), before, file: path, size },
          )
        : { ...writes(Number(given[0]), text), before };
    if (kind === 'read') {
      return device === 'disco'
        ? call(
            name,
            'file',
            `${given[0]}, ${quoted(text)}, ${given[2]}) = ${size}`,
            size
              ? it`Il kernel copia nella memoria del programma ${many(size)} del file e ricorda fin dove è arrivato.`
              : it`Il file è finito: la risposta è 0.`,
            { asks: it`${given[2]} byte al massimo`, answers: String(size), before, file: path, size },
          )
        : call(
            'read',
            'tastiera',
            `0, ${quoted(text)}, ${given[2]}) = ${size}`,
            it`Il kernel copia i caratteri nella memoria del programma e lascia in ${back} il loro numero, ${size}. Finché non si preme Invio il programma resta fermo e il processore lavora per altri.`,
            {
              asks: it`${given[2]} byte al massimo`,
              answers: String(size),
              before,
              typed: text.replace(/\n$/, ''),
            },
          );
    }
    const shown = answer >= 4096n ? '0x' + answer.toString(16) : String(answer);
    const said =
      {
        open: it`Il kernel cerca il file, controlla i permessi e risponde con un descrittore, ${shown}: il programma lo userà per leggere e scrivere.`,
        close: it`Il kernel dimentica il descrittore: quel numero può servire per un altro file.`,
        brk: it`Il kernel sposta la fine dello heap: la risposta, ${shown}, è l’indirizzo in cui finisce ora.`,
        mmap: it`Il kernel aggiunge pagine alla tabella del processo e risponde con l’indirizzo della prima, ${shown}.`,
        getpid: it`Il kernel risponde con il numero che identifica il processo, ${shown}.`,
        getrandom: it`Il kernel copia nella memoria del programma byte che nessuno può prevedere.`,
        nanosleep: it`Il kernel toglie il processore al programma per il tempo richiesto. Il simulatore non aspetta.`,
      }[kind] ?? it`Il kernel risponde ${shown} e lo lascia in ${back}.`;
    return call(name, device === 'disco' ? 'file' : device, `${named}) = ${shown}`, said, {
      asks: SERVICES[name]?.[0] ?? it`servizio ` + asked,
      answers: shown,
      before,
      file: path,
    });
  }
  // What a function of the library asks for on behalf of the program.
  #library({ name, bytes, typed }, status, exitCode) {
    const before = it`${name} è una funzione della libreria: gira in modalità utente e chiede lei il servizio. `;
    const events = [];
    if (typed != null)
      events.push(
        call(
          'read',
          'tastiera',
          `0, ${quoted(typed)}, 1024) = ${new TextEncoder().encode(typed).length}`,
          it`Il kernel consegna la riga scritta sulla tastiera alla libreria, che ne prende ciò che serve e conserva il resto.`,
          {
            asks: it`una riga`,
            answers: many(new TextEncoder().encode(typed).length),
            before,
            typed: typed.replace(/\n$/, ''),
          },
        ),
      );
    if (bytes?.length) events.push({ ...writes(1, new TextDecoder().decode(bytes)), before });
    if (status === 'finito') events.push({ ...ends(exitCode), before });
    return events.length ? events : [nothing()];
  }
}
