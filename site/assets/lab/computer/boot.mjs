// From the button to the program, a leg at a time, over the same board as the steps of the program. A desktop
// computer and one with a single board do it in the same order, with different parts.
import { it } from '../../common/i18n.mjs';

const START = {
  python: [
    it`python3 programma.py`,
    it`Il file che si apre è l’interprete: sarà lui a leggere il tuo script, una riga alla volta.`,
  ],
  r: [
    'Rscript script.R',
    it`Il file che si apre è l’interprete: sarà lui a leggere il tuo script, una riga alla volta.`,
  ],
  java: [
    'java Main',
    it`Il file che si apre è la macchina virtuale: sarà lei a leggere il bytecode del tuo programma.`,
  ],
  cpp: [
    it`./programma`,
    it`Il file contiene già istruzioni del processore: il nucleo comincia a eseguire le tue.`,
  ],
  processore: [
    it`./programma`,
    it`Il file contiene già istruzioni del processore: il nucleo comincia a eseguire le tue.`,
  ],
};
const on = [
  [0, 'psu', 'Valuta'],
  [0, 'vrm', 'Valuta'],
];

export function boot(small, language) {
  const [command, why] = START[language] ?? START.processore;
  const shell = ['$ ' + command];
  const legs = [
    {
      title: it`Le tensioni`,
      time: it`meno di un secondo`,
      frame: 'corrente',
      opens: 'corrente',
      screen: [[0, []]],
      words: small
        ? it`L’alimentatore fornisce 5 volt. Sulla scheda un regolatore ne ricava altre tensioni, più basse, e le accende in un ordine preciso: prima i nuclei, poi la memoria, poi i connettori. Soltanto quando sono tutte stabili il processore viene liberato.`
        : it`Il pulsante chiede all’alimentatore di partire. I 12 volt arrivano ai regolatori, che li abbassano a poco più di uno per i nuclei. Quando le tensioni sono stabili un segnale libera il processore, che fino a quel momento era tenuto fermo.`,
      lights: [
        [0, 'psu', 'Valuta'],
        [0.45, 'c-power', 'Valuta'],
        [0.5, 'vrm', 'Valuta'],
        [0.72, 'c-vrm', 'Valuta'],
        [0.94, 'core', 'Valuta'],
      ],
      moves: [
        [0.05, 0.48, 'mains', 'Valuta', small ? '5 V' : '12 V'],
        [0.62, 0.92, 'vrmCpu', 'Valuta', small ? it`0,9 V` : it`1,1 V`],
      ],
    },
    {
      title: it`La prima istruzione`,
      time: it`millesimi di secondo`,
      frame: 'firmware',
      opens: 'nucleo',
      words: small
        ? it`La RAM è vuota. La prima istruzione viene da una memoria permanente dentro il processore, scritta in fabbrica: il suo compito è leggere il programma di avvio da un piccolo chip della scheda.`
        : it`La RAM è vuota e nemmeno utilizzabile. Il processore preleva la prima istruzione a un indirizzo stabilito da chi lo ha progettato: lì risponde il chip del firmware, un programma scritto da chi ha costruito la scheda.`,
      lights: [...on, [0, 'flash', 'Legge'], [0.12, 'c-spi', 'Legge'], [0.78, 'core', 'Chiama']],
      moves: [[0.1, 0.76, 'flashCpu', 'Legge', 'firmware']],
    },
    {
      title: it`La memoria`,
      time: it`da pochi decimi a qualche secondo`,
      frame: 'memoria',
      opens: 'ram',
      words: it`Il firmware interroga la RAM, misura i ritardi di ogni collegamento e regola il controllore di memoria finché le letture restituiscono ciò che è stato scritto. Da questo momento c’è una memoria di lavoro.`,
      lights: [
        ...on,
        [0, 'core', 'Chiama'],
        [0.1, 'mc', 'Chiama'],
        [0.2, 'c-ram', 'Crea'],
        [0.42, 'ram', 'Crea'],
      ],
      moves: [
        [0.08, 0.4, 'mcRam', 'Chiama', 'prova', 'address'],
        [0.55, 0.88, 'ramMc', 'Assegna', it`risposta`],
      ],
    },
    {
      title: it`I dispositivi`,
      time: it`qualche secondo`,
      frame: 'schermo',
      opens: 'schermo',
      screen: [[0.9, [it`avvio…`]]],
      words: small
        ? it`I componenti di questa scheda non si presentano da soli: un elenco, scritto da chi l’ha costruita, dice quali sono e a quale indirizzo rispondono. Il programma di avvio accende lo schermo e la scheda di memoria.`
        : it`Il firmware percorre i collegamenti PCI Express e USB e chiede a chi risponde che cosa sia: scheda grafica, disco, tastiera. Poi accende lo schermo e sceglie il disco da cui partire.`,
      lights: [
        ...on,
        [0, 'core', 'Chiama'],
        [0.2, small ? 'c-hdmi' : 'c-pcie', 'Chiama'],
        [0.4, 'gpu', 'Crea'],
        [0.5, 'chipset', 'Chiama'],
        [0.9, 'monitor', 'Stampa'],
      ],
      moves: [
        [0.05, 0.38, 'cpuGpu', 'Chiama', it`chi sei?`, 'address'],
        [0.55, 0.88, 'gpuMon', 'Stampa', it`immagine`],
      ],
    },
    {
      title: it`Il kernel entra in memoria`,
      time: it`un secondo circa`,
      frame: 'disco',
      opens: 'disco',
      words: small
        ? it`Il programma di avvio copia il kernel dalla scheda microSD alla RAM, insieme all’elenco dei componenti, e salta alla sua prima istruzione.`
        : it`Il firmware copia dal disco un piccolo programma di avvio, che a sua volta copia il kernel nella RAM e gli cede il controllo. Con l’avvio protetto ogni passaggio controlla prima la firma del successivo.`,
      lights: [
        ...on,
        [0, 'core', 'Chiama'],
        [0.1, 'c-ssd', 'Chiama'],
        [0.22, 'ssd', 'Legge'],
        [0.72, 'ram', 'Crea'],
      ],
      moves: [
        [0.04, 0.2, 'cpuDisk', 'Chiama', it`leggi`, 'address'],
        [0.32, 0.72, 'diskRam', 'Crea', 'kernel'],
        [0.78, 0.95, 'ramL3', 'Assegna', it`istruzioni`],
      ],
    },
    {
      title: it`Il kernel si prepara`,
      time: it`qualche secondo`,
      frame: 'tastiera',
      opens: 'sistema',
      screen: [[0.92, ['$']]],
      words: it`Il kernel compila le tabelle delle pagine e quella delle interruzioni, accende gli altri nuclei, carica i driver e avvia il primo processo, da cui discendono tutti gli altri. Alla fine compare qualcosa che aspetta i tuoi comandi.`,
      lights: [
        ...on,
        [0, 'core', 'Chiama'],
        [0.2, 'ram', 'Crea'],
        [0.45, 'chipset', 'Chiama'],
        [0.7, 'keyboard', 'Stampa'],
        [0.92, 'monitor', 'Stampa'],
      ],
      moves: [
        [0.05, 0.2, 'ioRam', 'Crea', it`tabelle`],
        [0.28, 0.45, 'cpuUsb', 'Chiama', 'driver', 'address'],
        [0.62, 0.9, 'usbCpu', 'Stampa', it`pronta`],
      ],
    },
    {
      title: it`Il tuo programma`,
      time: it`millesimi di secondo`,
      frame: 'disco',
      opens: 'disco',
      screen: [[0, shell]],
      words: it`Al comando ${command} il kernel crea un processo e porta nella RAM le pagine che servono. ${why}`,
      lights: [
        ...on,
        [0, 'core', 'Chiama'],
        [0.08, 'c-ssd', 'Chiama'],
        [0.2, 'ssd', 'Legge'],
        [0.6, 'ram', 'Crea'],
        [0.94, 'core', 'Assegna'],
      ],
      moves: [
        [0.03, 0.18, 'cpuDisk', 'Chiama', it`leggi`, 'address'],
        [0.28, 0.6, 'diskRam', 'Crea', it`istruzioni`],
        [0.7, 0.86, 'ramL3', 'Legge', it`istruzioni`],
        [0.88, 0.95, 'l3Core', 'Assegna'],
      ],
    },
  ];
  return legs;
}
