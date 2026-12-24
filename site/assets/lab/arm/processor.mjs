// What the laboratory says and shows of AArch64: the same parts as x86/processor.mjs.
import { both, it, word } from '../../i18n.mjs';
import { assemble } from './assembler.mjs';
import { Machine } from './machine.mjs';
import { story } from './story.mjs';
import { REGISTER_NAMES, SP, LR, FP } from './isa.mjs';
import { layout, meaning, TINT } from './layout.mjs';
import { FIRST } from './vector.mjs';
import { hex, chosen } from '../asm/values.mjs';

const CONDITIONAL = /^(?:b\.|[ct]bn?z$)/;
function reason(phase, { instruction: i, reads = [], writes = [], straight, outside }) {
  const { name } = i;
  const memory = reads.length || writes.length;
  switch (phase) {
    case 'Fetch':
      return {
        title: it`Prendere l’istruzione`,
        lesson: 'macchina',
        text: it`L’istruzione occupa 4 byte, dall’indirizzo ${hex(i.address)} al ${hex(i.next - 1n)}. In AArch64 tutte le istruzioni hanno questa lunghezza: la CPU sa dove comincia ciascuna senza averle lette e può prenderne quattro o più per volta.`,
      };
    case 'Decode':
      return {
        title: it`Riconoscere l’istruzione`,
        lesson: 'testo',
        text: it`I 32 bit si dividono in campi e i registri si trovano quasi sempre nello stesso posto: per questo i circuiti di decodifica sono semplici e possono lavorare su molte istruzioni insieme. L’unità di controllo prepara i segnali e i registri indicati consegnano il loro contenuto.`,
      };
    case 'Execute':
      return outside
        ? {
            title: it`Una funzione scritta da altri`,
            lesson: 'testo',
            text: it`Il collegatore ha unito al programma il nome di una funzione della libreria. Per la CPU è una chiamata come le altre: le istruzioni della funzione sono centinaia, e qui si vede soltanto l’effetto.`,
          }
        : i.family === 'b'
          ? {
              title: it`Leggere i flag`,
              lesson: 'macchina',
              text: it`Il confronto è stato fatto prima da un’altra istruzione, che ha lasciato l’esito nei flag. Un processore reale prova a indovinare la strada prima di conoscerla; se sbaglia butta il lavoro anticipato e perde una decina di cicli o più.`,
            }
          : CONDITIONAL.test(name)
            ? {
                title: it`Un salto senza flag`,
                lesson: 'macchina',
                text: it`Il confronto con zero e il salto stanno in una sola istruzione. I flag restano come sono e possono servire a un’altra decisione.`,
              }
            : /^c(?:sel|sinc|sinv|sneg|set|setm|inc|inv|neg|cmp|cmn)$/.test(name)
              ? {
                  title: it`Decidere senza saltare`,
                  lesson: 'costo',
                  text: it`L’istruzione sceglie fra due valori e l’esecuzione continua sulla stessa strada. Il processore non deve indovinare nulla, quindi non può sbagliare previsione.`,
                }
              : name === 'svc'
                ? {
                    title: it`Entrare nel sistema operativo`,
                    lesson: 'sistema',
                    text: it`Il processore passa dal livello EL0, quello dei programmi, al livello EL1, quello del kernel, e salta a un indirizzo stabilito dal sistema operativo. Il pc e i flag vengono conservati in due registri riservati al kernel, che li rimette a posto prima di tornare.`,
                  }
                : i.family === 'vector'
                  ? {
                      title: it`Calcolare con la virgola`,
                      lesson: 'bit',
                      text:
                        i.known.compares !== undefined || name === 'fmov'
                          ? it`I numeri con la virgola hanno registri propri, d e s, e circuiti propri: la ALU degli interi non saprebbe leggere segno, esponente e mantissa.`
                          : it`Un’unità apposita allinea gli esponenti, calcola con le mantisse e arrotonda il risultato a quello rappresentabile più vicino. Una somma o una moltiplicazione richiedono da due a quattro cicli, una divisione una decina.`,
                    }
                  : /div$/.test(name)
                    ? {
                        title: it`La divisione costa di più`,
                        lesson: 'costo',
                        text: it`La divisione si calcola per passi, un gruppo di bit alla volta: richiede da qualche ciclo a una ventina, contro uno di una somma e circa tre di una moltiplicazione.`,
                      }
                    : /mul|^m(?:add|sub|neg)/.test(name)
                      ? {
                          title: it`Moltiplicare`,
                          lesson: 'bit',
                          text: it`La ALU somma copie del primo numero spostate a sinistra, una per ogni bit a 1 del secondo. I circuiti lo fanno insieme, circa in tre cicli, e possono aggiungere nello stesso tempo un terzo numero.`,
                        }
                      : i.ops.some(({ kind }) => kind === 'mem') && memory
                        ? {
                            title: it`Calcolare un indirizzo`,
                            lesson: 'memoria',
                            text: it`Un indirizzo è un registro più una distanza, oppure più un indice moltiplicato per la dimensione del dato. Le forme sono poche e tutte veloci.`,
                          }
                        : {
                            title: it`Calcolare`,
                            lesson: 'bit',
                            text:
                              (/s$/.test(name) && name !== 'cls') || /^(?:cmp|cmn|tst)$/.test(name)
                                ? it`La ALU riceve gli operandi e ne combina i bit. Questa istruzione aggiorna anche i flag, che annotano se il risultato è zero, negativo o troppo grande.`
                                : it`La ALU riceve gli operandi e ne combina i bit; per una somma il riporto passa da una cifra alla seguente. I flag restano come sono: per aggiornarli si usa la forma con la s finale, come adds, oppure cmp.`,
                          };
    case 'Memory':
      return outside
        ? {
            title: it`L’effetto della funzione`,
            lesson: 'memoria',
            text: it`La funzione legge e scrive la memoria del programma con gli indirizzi che ha ricevuto. Per lo schermo e la tastiera chiede il servizio al sistema operativo, come farebbe il programma da sé.`,
          }
        : name === 'svc'
          ? {
              title: it`Il lavoro del sistema operativo`,
              lesson: 'sistema',
              text: it`Il sistema operativo controlla che gli indirizzi appartengano al programma, poi copia i byte. Il programma non tocca mai direttamente schermo, tastiera o disco.`,
            }
          : i.ops.some(({ kind }) => kind === 'literal')
            ? {
                title: it`Una costante accanto al codice`,
                lesson: 'testo',
                text: it`Un’istruzione ha soltanto 32 bit, e un indirizzo ne occupa 64. L’assemblatore lo mette dopo l’ultima istruzione e scrive nell’istruzione la distanza: la lettura parte dal pc.`,
              }
            : writes.length
              ? {
                  title: it`Scrivere nella RAM`,
                  lesson: 'livelli',
                  text: it`Su ARM soltanto le istruzioni che cominciano con st scrivono in memoria: tutti i calcoli avvengono fra registri. I byte vengono conservati a cominciare dal meno significativo, l’ordine detto little endian.`,
                }
              : {
                  title: it`Leggere dalla RAM`,
                  lesson: 'livelli',
                  text: it`Su ARM soltanto le istruzioni che cominciano con ld leggono la memoria. La RAM risponde dopo circa duecento cicli, la cache più vicina dopo quattro o cinque: per questo il processore copia nella cache 64 byte per volta, sperando che servano anche i vicini.`,
                };
    case 'Write back':
      return !outside && (name === 'bl' || name === 'blr')
        ? {
            title: it`Dove tornare`,
            lesson: 'memoria',
            text: it`L’indirizzo di ritorno va nel registro x30 e la memoria non viene toccata: una funzione che non ne chiama altre fa a meno dello stack. Chi ne chiama un’altra deve prima salvare x30, perché bl lo riscrive.`,
          }
        : {
            title: it`Conservare il risultato`,
            lesson: 'macchina',
            text: it`Il risultato entra nel registro alla fine del ciclo di clock. Scrivere un registro richiede una frazione di miliardesimo di secondo e nessun accesso alla RAM.${i.size === 4 && i.ops[0]?.kind === 'reg' ? it` Una scrittura in un registro w azzera la metà alta del registro x.` : ''}`,
          };
    case 'PC':
      return straight
        ? {
            title: it`La prossima istruzione`,
            lesson: 'macchina',
            text: it`Il pc aumenta di 4, la lunghezza di ogni istruzione. Un programma si esegue in ordine perché il pc avanza da solo.`,
          }
        : {
            title: it`Un salto è un nuovo valore del pc`,
            lesson: 'macchina',
            text: it`Saltare significa scrivere nel pc un altro indirizzo. Cicli, decisioni e chiamate di funzione si riducono tutti a questo.`,
          };
    case 'Errore':
      return {
        title: it`Un’eccezione del processore`,
        lesson: 'sistema',
        text: it`La CPU sospende il programma e chiama il sistema operativo, che di solito lo chiude con un messaggio: errore di segmentazione per un indirizzo vietato, errore di bus per uno stack non allineato. Dividere per zero, su ARM, non è un’eccezione.`,
      };
    default:
      return null;
  }
}

// The registers of the drawing, sixteen as in x86-64: those that the program names, completed with the first
// ones. x30 and sp are always there; when the others are too many, the last place stands for all the rest.
function tiles(program) {
  if (program?.floating)
    return chosen(program, {
      names: REGISTER_NAMES,
      first: FIRST,
      always: [LR, SP],
      implied: { svc: [0, 1, 2, 8] },
    });
  const used = new Set();
  for (const { name, ops } of program?.instructions ?? []) {
    for (const o of ops)
      for (const item of o.kind === 'mem' ? [o.base, o.index] : [o])
        if (item?.kind === 'reg' && !item.zero) used.add(item.reg);
    if (name === 'svc') [0, 1, 2, 8].forEach(r => used.add(r));
  }
  used.delete(SP);
  used.delete(LR);
  const chosen = [...used].sort((a, b) => a - b);
  const places = 14;
  for (let r = 0; chosen.length < places; r++) if (!used.has(r)) chosen.push(r);
  chosen.sort((a, b) => a - b);
  const rest = chosen.splice(chosen.length > places ? places - 1 : places);
  const named = chosen.map(r => [REGISTER_NAMES[r], [r]]);
  return [...named, ...(rest.length ? [['…', rest]] : []), ['x30', [LR]], ['sp', [SP]]];
}

const trap = (number, title, signal, shell) => ({
  mark: both('classe 0x', 'class 0x') + number.toString(16).padStart(2, '0'),
  vector: 'ESR',
  number,
  title,
  signal,
  shell,
});
export default {
  assemble,
  Machine,
  story,
  reason,
  tiles,
  title: it`AArch64, sintassi GNU`,
  architecture: it`ARM a 64 bit`,
  names: REGISTER_NAMES,
  sp: SP,
  fp: FP,
  pc: 'pc',
  flags: [
    ['n', 'N', it`negativo`],
    ['z', 'Z', it`zero`],
    ['c', 'C', it`riporto`],
    ['v', 'V', it`traboccamento`],
  ],
  // The instruction without its comment; two slashes between quotes are characters.
  bare: source => /^(?:(?!\/[/*])[^'"]|'[^']*'|"[^"]*")*/.exec(source)[0].trim() || source,
  parts: name =>
    name.startsWith('d')
      ? it`Lo stesso registro, visto come numero a 32 bit, si chiama ` +
        name.replace('d', 's') +
        it`; per intero, 128 bit, ` +
        name.replace('d', 'q') +
        '.'
      : it`Le ultime 32 cifre binarie si chiamano ${name === 'sp' ? 'wsp' : name.replace('x', 'w')}: è un nome per metà dello stesso registro.`,
  signs: it`b.lt oppure b.lo`,
  anatomy(i) {
    const code = Number(i.code);
    const digits = code.toString(2).padStart(32, '0');
    const fields = layout(code);
    const label = name => (name === 'op' ? it`operazione` : word(name));
    const part = ([, high, low]) => digits.slice(31 - high, 32 - low);
    return {
      cells: fields.map(field => [label(field[0]), part(field), TINT[field[0]] ?? 'immediato']),
      rows: fields
        .filter(([name], k) => name !== 'op' || k === fields.findIndex(([other]) => other === 'op'))
        .map(field => [
          label(field[0]),
          field[1] === field[2] ? `bit ${field[1]}` : it`bit ${field[1]}–${field[2]}`,
          TINT[field[0]] ?? 'immediato',
          meaning(field, i),
        ]),
      note: it`In memoria i quattro byte cominciano dal meno significativo: ${i.fields[0][1].map(byte => byte.toString(16).padStart(2, '0').toUpperCase()).join(' ')}. Qui i 32 bit sono in ordine di lettura. Sono quelli che produce l’assembler GNU.`,
    };
  },
  work: {
    calls: /^blr?$/,
    may: CONDITIONAL,
    families: [
      [/^(?:f[a-z]\w*|[su]cvtf)$/, it`numeri con la virgola`],
      [/^(?:ld|st)/, it`letture e scritture in memoria`],
      [/^(?:mov|mvn|adrp?$|c(?:sel|set|sinc|sinv|sneg|inc|inv|neg))/, it`copie fra registri`],
      [/^(?:b|br|b\..*|bl|blr|ret|[ct]bn?z|c?cm[pn]|tst)$/, it`confronti e salti`],
      [/^svc$/, it`chiamate al sistema`],
      [/^(?:nop|brk)$/, it`altro`],
      [/./, it`calcoli`],
    ],
  },
  system: {
    entering: it`svc conserva il pc e i flag, passa in modalità kernel e salta a un indirizzo che il kernel ha scelto all’avvio.`,
    traps: {
      segfault: trap(0x24, it`indirizzo non accessibile`, 'SIGSEGV', 'Segmentation fault'),
      align: trap(0x26, it`sp non allineato a 16 byte`, 'SIGBUS', 'Bus error'),
      trap: trap(0x3c, it`istruzione brk`, 'SIGTRAP', 'Trace/breakpoint trap'),
      illegal: trap(0, it`istruzione sconosciuta`, 'SIGILL', 'Illegal instruction'),
    },
    looks: item =>
      it`salta alla tabella che il kernel ha preparato all’avvio e annota il motivo nel registro ESR, ${item.mark}: ${item.title}`,
  },
};
