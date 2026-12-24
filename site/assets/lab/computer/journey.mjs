// What a step of any program does in the whole computer. It starts from what the other views already know, the
// accesses to the memory with the level where each has been found and the requests to the kernel, and makes of
// them a few legs over the board: which parts work, what goes along which wire, how long it takes.
import { LOCALE, both, it, quoted } from '../../common/i18n.mjs';
import { locate } from './dram.mjs';

const cut = (text, length) => (text.length > length ? text.slice(0, length - 1) + '…' : text);
const number = n => n.toLocaleString(LOCALE);
const MOST = 3;
// Nanoseconds of what does not depend on the clock of the processor. A small computer has a slower disk.
export const TIMES = {
  chiamata: 250,
  disco: 80000,
  scheda: 1000000,
  tasto: 8000000,
  schermo: 16700000,
  avvio: 20e9,
};
// What the step looks for, in words: «conto», il nome v, il dato a 0x7ffe…
export const called = what =>
  what === it`istruzione`
    ? it`l’istruzione`
    : /^stack\b/.test(what)
      ? both('lo ', 'the ') + cut(what, 26)
      : /^(?:il|lo|la|i|gli|le|un|una|the|all) |^l’|^un’/.test(what)
        ? cut(what, 30)
        : /^0x/.test(what)
          ? it`il dato a ` + what
          : quoted(cut(what, 26));
const listed = items => {
  const names = [...new Set(items.map(({ what }) => called(what)))];
  const shown = names.slice(0, 2);
  const more = names.length - shown.length;
  return {
    text:
      shown.join(more ? ', ' : both(' e ', ' and ')) +
      (more ? (more === 1 ? it` e un altro valore` : it` e altri ${more} valori`) : ''),
    one: names.length === 1,
  };
};
const blocksOf = items => items.flatMap(({ blocks }) => blocks);

// accesses: see MemoryWork. events: see ProgramCalls and MachineCalls. small: the computer has a single board.
// known: the addresses are those of the program. lines: the last ones on the screen, before and after the step.
export function journey({
  accesses = [],
  events = [],
  small = false,
  known = false,
  lines = { before: [], after: [] },
}) {
  // The instruction of a processor comes first, then its data.
  const legs = [
    ...memory(
      accesses.filter(({ code }) => code),
      known,
    ),
    ...memory(
      accesses.filter(({ code }) => !code),
      known,
    ),
  ];
  const ghz = small ? 2.4 : 4;
  const view = { small, lines };
  const done = events.map(event => ({ event, leg: device(event, view) })).filter(({ leg }) => leg);
  const shown = done.slice(-MOST);
  const outside = shown.map(({ leg }) => ({
    ...leg,
    when: 'Execute',
    cycles: Math.round((leg.ns ?? TIMES.chiamata) * ghz),
  }));
  const waits = events.filter(({ type }) => type === 'attesa');
  const said =
    waits.some(({ buffer }) => !buffer) && !events.some(({ text }) => text)
      ? it` Il testo da scrivere è ancora nella memoria del programma: lo schermo non cambia.`
      : waits.some(({ buffer }) => buffer === it`per il file`) &&
          !events.some(({ device, name }) => device === 'file' && name === 'write')
        ? it` Il testo per il file è ancora nella memoria del programma: sul disco non cambia nulla.`
        : '';
  // When the step does nothing but ask, what it reads on the way does not deserve a leg of its own.
  if (!legs.length && !outside.length) legs.push(inside(accesses));
  // An instruction that is already in the nearest cache is still fetched, before what it asks for.
  else if (accesses.some(({ code, level }) => code && level === 0)) legs.unshift(fetched());
  legs.push(...outside);
  if (said) legs.at(-1).words += said;
  return legs;
}
function fetched() {
  return {
    when: 'Fetch',
    title: it`L’istruzione dalla cache L1`,
    frame: 'nucleo',
    opens: 'nucleo',
    cycles: 4,
    words: it`L’istruzione è già nella cache più vicina: il nucleo la preleva in 4 cicli e la decodifica, senza uscire dal processore.`,
    lights: [
      [0, 'l1', 'Legge'],
      [0.3, 'core', 'Chiama'],
    ],
    moves: [
      [0.1, 0.45, 'l2Core', 'Legge', it`istruzione`],
      [0.55, 0.92, 'inside', 'Chiama'],
    ],
  };
}
function inside(accesses) {
  const data = accesses.filter(({ code }) => !code);
  const count = data.reduce((sum, { blocks, count: n }) => sum + Math.max(n || 0, blocks.length), 0);
  const code = accesses.length > data.length;
  return {
    title: it`Dentro il nucleo`,
    frame: 'nucleo',
    opens: 'nucleo',
    cycles: Math.max(
      1,
      accesses.reduce((sum, { cycles }) => sum + cycles, 0),
    ),
    words:
      (count
        ? it`${code ? it`L’istruzione e ` : ''}${count === 1 ? (code ? it`il valore richiesto sono` : it`Il valore richiesto è`) : it`${code ? it`i` : it`I`} ${number(count)} valori richiesti sono`} già nella cache L1, a 4 cicli di distanza.`
        : it`Il lavoro resta nei registri e nell’unità di calcolo${code ? it`; anche l’istruzione era già nella cache L1` : ''}.`) +
      it` Nessun segnale esce dal processore: il resto del calcolatore non se ne accorge.`,
    lights: [[0, 'core', 'Valuta'], ...(count || code ? [[0.25, 'l1', 'Legge']] : [])],
    moves: [
      [0.12, 0.5, 'inside', 'Valuta'],
      [0.55, 0.92, 'inside', 'Assegna'],
    ],
  };
}
// ---- The memory: what is found in the caches of the chip, then what comes from the RAM.
function memory(accesses, known) {
  const legs = [];
  const when = accesses[0]?.code ? 'Fetch' : 'Memory';
  const near = accesses.filter(({ level }) => level === 1 || level === 2);
  const far = accesses.filter(({ level }) => level === 3);
  if (near.length && far.length < 3) {
    const deep = Math.max(...near.map(({ level }) => level));
    const name = 'L' + (deep + 1);
    const { text, one } = listed(near);
    legs.push({
      when,
      title: when === 'Fetch' ? it`L’istruzione dalla cache ` + name : it`Dalla cache ` + name,
      frame: 'nucleo',
      opens: 'cache',
      cycles: near.reduce((sum, { cycles }) => sum + cycles, 0),
      words: it`Nella cache L1 ${one ? it`non c’è` : it`non ci sono`} più ${text}: ${one ? it`il blocco arriva` : it`i blocchi arrivano`} da ${name}, dentro lo stesso processore. La scheda madre resta ferma.`,
      lights: [
        [0, 'core', 'Legge'],
        [0.36, deep === 2 ? 'l3' : 'l2', 'Crea'],
        [0.9, 'l1', 'Assegna'],
      ],
      moves:
        deep === 2
          ? [
              [0.08, 0.36, 'coreL3', 'Legge', '', 'address'],
              [0.5, 0.88, 'l3Core', 'Assegna', it`64 byte`],
            ]
          : [
              [0.08, 0.36, 'coreL2', 'Legge', '', 'address'],
              [0.5, 0.88, 'l2Core', 'Assegna', it`64 byte`],
            ],
    });
  }
  if (far.length) {
    const blocks = blocksOf(far).filter(({ level }) => level === 3);
    const writes = far.every(({ write }) => write);
    const code = far.every(({ code }) => code);
    const many = blocks.length > 1;
    const at = blocks[0].block * 64n;
    const { text, one } = listed(far);
    const tag = known ? '0x' + at.toString(16) : it`indirizzo`;
    const amount = many ? it`${number(blocks.length)} blocchi` : it`64 byte`;
    legs.push({
      when,
      title: code ? it`L’istruzione dalla RAM` : it`Fino alla RAM`,
      frame: 'memoria',
      opens: 'ram',
      cycles: far.reduce((sum, { cycles }) => sum + cycles, 0),
      blocks,
      place: locate(at),
      words: it`${writes && !code ? it`${text[0].toUpperCase() + text.slice(1)} ${one ? it`va scritto` : it`vanno scritti`} in un punto della memoria che nessuna cache contiene` : it`In nessuna cache ${one ? it`c’è` : it`ci sono`} ${text}`}. Il controllore di memoria manda ${many ? it`gli indirizzi` : it`l’indirizzo`} alla RAM, che risponde con ${many ? it`${number(blocks.length)} blocchi di 64 byte` : it`un blocco intero, 64 byte`}. ${writes && !code ? it`La modifica resta nella cache e torna nella RAM più tardi.` : code ? it`Contiene anche le istruzioni seguenti, che costeranno 4 cicli.` : it`Contiene anche i dati vicini, che da ora costano 4 cicli.`}`,
      lights: [
        [0, 'core', 'Legge'],
        [0.12, 'l3', 'Legge'],
        [0.2, 'mc', 'Legge'],
        [0.24, 'c-ram', 'Crea'],
        [0.42, 'ram', 'Crea'],
        [0.94, 'l1', 'Assegna'],
      ],
      moves: [
        [0.03, 0.12, 'coreL3', 'Legge', '', 'address'],
        [0.14, 0.2, 'l3Mc', 'Legge', '', 'address'],
        [0.22, 0.42, 'mcRam', 'Legge', tag, 'address'],
        [0.54, 0.8, 'ramL3', 'Crea', amount],
        [
          0.83,
          0.95,
          'l3Core',
          'Assegna',
          cut(
            far[0].code
              ? it`istruzione`
              : far[0].what.replace(/^(?:il (?:valore di|nome)|the (?:value of|name)) /, ''),
            16,
          ),
        ],
      ],
    });
  }
  return legs;
}
// ---- The devices, from the requests to the kernel.
function device(event, { small, lines }) {
  const { type, name, device: who, file = '', writing, refused, start } = event;
  const named = file ? quoted(cut(file, 24)) : it`il file`;
  const disk = small ? it`la scheda microSD` : it`il disco`;
  const wait = small ? TIMES.scheda : TIMES.disco;
  const kernel = (title, words, more = {}) => ({
    title,
    words,
    frame: 'nucleo',
    opens: 'sistema',
    lights: [[0, 'core', 'Chiama']],
    moves: [
      [0.1, 0.45, 'inside', 'Chiama'],
      [0.55, 0.9, 'inside', 'Assegna'],
    ],
    ...more,
  });
  if (type === 'eccezione')
    return kernel(
      it`Il processore si interrompe`,
      it`L’istruzione non può essere completata. Il nucleo sospende il programma e passa da solo alla funzione del kernel che se ne occupa: ne trova l’indirizzo in una tabella preparata all’avvio.`,
      { lights: [[0, 'core', 'Errore']], moves: [[0.1, 0.6, 'inside', 'Errore', event.vector ?? '']] },
    );
  if (type !== 'chiamata') return null;
  if (who === 'schermo') {
    const text = (event.text ?? '').trim().split('\n').at(-1);
    return {
      title: it`Dal programma allo schermo`,
      frame: 'schermo',
      opens: 'schermo',
      ns: TIMES.schermo,
      cycles: 0,
      words: it`Il kernel copia i byte nella RAM, dove li legge la finestra del terminale. ${small ? it`La parte grafica dello stesso chip` : it`La scheda grafica, lungo le corsie PCI Express,`} trasforma le lettere in punti colorati. Lo schermo ridisegna l’immagine 60 volte al secondo: il testo compare al prossimo giro.`,
      lights: [
        [0, 'core', 'Chiama'],
        [0.3, 'ram', 'Assegna'],
        [0.46, small ? 'c-hdmi' : 'c-pcie', 'Crea'],
        [0.6, 'gpu', 'Crea'],
        [0.92, 'monitor', 'Stampa'],
      ],
      screen: [
        [0, lines.before],
        [0.92, lines.after],
      ],
      moves: [
        [0.03, 0.13, 'coreIo', 'Chiama', 'write', 'address'],
        [0.14, 0.3, 'ioRam', 'Assegna', cut(text, 12) || it`a capo`],
        [0.36, 0.46, 'ramMc', 'Crea'],
        [0.47, 0.6, 'cpuGpu', 'Crea', cut(text, 12) || it`a capo`],
        [0.68, 0.92, 'gpuMon', 'Stampa', it`punti`],
      ],
    };
  }
  if (who === 'tastiera') {
    return {
      title: it`Dalla tastiera al programma`,
      frame: 'tastiera',
      opens: 'tastiera',
      ns: TIMES.tasto,
      cycles: 0,
      words: it`Il programma aspetta e il nucleo lavora per altri. ${small ? it`Il controllore USB` : it`Il controllore USB, nel chipset,`} chiede alla tastiera centinaia di volte al secondo se ci sono novità. Quando arriva un tasto scrive il suo codice nella RAM e interrompe il processore: il kernel lo legge e lo consegna al programma.`,
      lights: [
        [0.02, 'key', 'Stampa'],
        [0.02, 'keyboard', 'Stampa'],
        [0.3, 'chipset', 'Stampa'],
        [0.62, 'core', 'Chiama'],
        [0.95, 'ram', 'Assegna'],
      ],
      moves: [
        [0.06, 0.28, 'keyUsb', 'Stampa', [...(event.typed ?? '')][0] ?? it`tasto`],
        [0.36, 0.6, 'usbCpu', 'Errore', it`interruzione`, 'address'],
        [0.66, 0.74, 'ioCore', 'Chiama'],
        [0.78, 0.95, 'ioRam', 'Assegna', cut(event.typed || it`caratteri`, 12)],
      ],
    };
  }
  if (who === 'file') {
    if (name === 'close')
      return kernel(
        it`Il file si chiude`,
        writing
          ? it`Il kernel libera il descrittore. Ciò che è stato scritto è ancora nella RAM: ${disk} lo riceve più tardi.`
          : it`Il kernel libera il descrittore: è una riga di una tabella che sta in memoria, nessun altro componente viene chiamato.`,
      );
    if (refused)
      return kernel(
        it`Un file che non c’è`,
        it`Il kernel cerca ${named} nell’elenco della cartella, che di solito è già nella RAM, e non lo trova: risponde con un errore senza chiedere dati al disco.`,
        { lights: [[0, 'core', 'Errore']], moves: [[0.1, 0.6, 'inside', 'Errore']] },
      );
    if (name === 'write' || name === 'pwrite64') {
      return {
        title: it`Verso il disco, più tardi`,
        frame: 'disco',
        opens: 'disco',
        ns: TIMES.chiamata,
        cycles: 0,
        words: it`Il kernel copia i byte in una zona propria della RAM e risponde subito. ${small ? it`La scheda microSD` : it`Il disco`} li riceve più tardi, anche dopo alcuni secondi, insieme ad altri: per questo un disco esterno si toglie solo dopo averlo espulso.`,
        lights: [
          [0, 'core', 'Chiama'],
          [0.36, 'ram', 'Assegna'],
          [0.6, 'c-ssd', 'Crea'],
          [0.94, 'ssd', 'Crea'],
        ],
        moves: [
          [0.03, 0.12, 'coreIo', 'Chiama', 'write', 'address'],
          [0.14, 0.36, 'ioRam', 'Assegna', both('byte', 'bytes')],
          [0.62, 0.94, 'ramDisk', 'Crea', it`più tardi`],
        ],
      };
    }
    const reading = name === 'read' || name === 'pread64';
    return {
      title: start
        ? it`Il programma viene letto`
        : reading
          ? it`Dal disco alla RAM`
          : it`Il kernel cerca il file`,
      frame: 'disco',
      opens: 'disco',
      ns: wait,
      cycles: 0,
      words: reading
        ? it`${small ? it`La scheda` : it`Il disco`} deposita i dati nella RAM senza farli passare dai nuclei: è l’accesso diretto alla memoria, DMA. Intanto il processore lavora per altri; un’interruzione avvisa alla fine. Se il file è stato usato da poco il kernel ne ha già una copia nella RAM, e il disco resta fermo.`
        : it`Il kernel segue le cartelle fino a ${named}. Quelle usate da poco sono già nella RAM; le altre arrivano dal disco, a blocchi, senza passare dai nuclei.`,
      lights: [
        [0, 'core', 'Chiama'],
        [0.1, 'c-ssd', 'Chiama'],
        [0.26, 'ssd', 'Legge'],
        [0.72, 'ram', 'Crea'],
        [0.94, 'core', 'Errore'],
      ],
      moves: [
        [0.03, 0.24, 'cpuDisk', 'Chiama', reading ? it`leggi` : cut(file || it`cartella`, 14), 'address'],
        [0.42, 0.72, 'diskRam', 'Crea', event.size ? number(event.size) + it` byte` : it`4096 byte`],
        [0.78, 0.94, 'diskCpu', 'Errore', it`fatto`, 'address'],
      ],
    };
  }
  if (who === 'memoria') {
    return {
      title: it`Nuove pagine di memoria`,
      frame: 'memoria',
      opens: 'ram',
      ns: TIMES.chiamata,
      cycles: 0,
      words: it`Il kernel annota le nuove pagine in una tabella, che sta anch’essa nella RAM. La memoria vera viene assegnata soltanto quando il programma la usa per la prima volta.`,
      lights: [
        [0, 'core', 'Chiama'],
        [0.5, 'ram', 'Crea'],
      ],
      moves: [
        [0.04, 0.16, 'coreL3', 'Chiama', '', 'address'],
        [0.18, 0.26, 'l3Mc', 'Chiama', '', 'address'],
        [0.28, 0.5, 'mcRam', 'Crea', it`tabella`],
      ],
    };
  }
  if (name === 'execve') {
    return {
      title: it`Il programma arriva dal disco`,
      frame: 'disco',
      opens: 'disco',
      ns: wait,
      cycles: 0,
      words: it`Il kernel prepara il processo e fa portare nella RAM le pagine di ${named} che servono per cominciare. Poi il nucleo preleva la prima istruzione.`,
      lights: [
        [0, 'core', 'Chiama'],
        [0.08, 'c-ssd', 'Chiama'],
        [0.22, 'ssd', 'Legge'],
        [0.6, 'ram', 'Crea'],
        [0.94, 'core', 'Assegna'],
      ],
      moves: [
        [0.03, 0.2, 'cpuDisk', 'Chiama', cut(file, 14), 'address'],
        [0.3, 0.6, 'diskRam', 'Crea', it`istruzioni`],
        [0.7, 0.86, 'ramL3', 'Legge', it`istruzioni`],
        [0.88, 0.95, 'l3Core', 'Assegna'],
      ],
    };
  }
  if (/^(?:exit|exit_group)$/.test(name))
    return kernel(
      it`Il processo finisce`,
      it`Il nucleo passa a un altro lavoro. Le pagine del programma tornano libere, ma nella RAM i loro bit restano finché qualcuno non li riscrive: il kernel azzera una pagina prima di darla a un altro programma.`,
    );
  if (name === 'tgkill')
    return kernel(
      it`Il processo viene chiuso`,
      it`Il kernel chiude il processo e il nucleo passa a un altro lavoro. Le pagine del programma tornano libere.`,
      { lights: [[0, 'core', 'Errore']], moves: [[0.1, 0.6, 'inside', 'Errore', 'SIGABRT']] },
    );
  if (/nanosleep/.test(name))
    return kernel(
      it`Una pausa`,
      it`Il kernel prepara un contatore, mosso dal quarzo della scheda, e dà il nucleo ad altri. Se nessuno ha lavoro il nucleo si ferma e consuma molto meno. Alla fine del conto un’interruzione fa ripartire il programma.`,
      {
        lights: [
          [0, 'clock', 'Legge'],
          [0.7, 'core', 'Assegna'],
        ],
        moves: [[0.72, 0.95, 'inside', 'Assegna']],
        opens: 'corrente',
      },
    );
  return kernel(
    it`Una risposta del kernel`,
    it`Ciò che serve è già nella memoria del kernel: risponde il nucleo stesso, senza chiamare altri componenti.`,
  );
}
