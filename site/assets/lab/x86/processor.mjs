// What the laboratory says and shows of x86-64: the simulator, the names, and the explanations of each view.
// arm/processor.mjs has the same parts. The views use them without knowing which processor they are about.
import { it } from '../../common/i18n.mjs';
import { bytesText, chosen, hex } from '../asm/values.mjs';
import { assemble } from './assembler.mjs';
import { REGISTERS, REGISTER_NAMES, RSP } from './isa.mjs';
import { Machine } from './machine.mjs';
import { story } from './story.mjs';
import { FIRST } from './vector.mjs';

const PARTS = REGISTER_NAMES.slice(0, FIRST).map((_, r) =>
  [4, 2, 1].map(
    size => [...REGISTERS.values()].find(item => item.reg === r && item.size === size && !item.high).name,
  ),
);
const two = byte => byte.toString(16).padStart(2, '0').toUpperCase();

// ---- The bytes of an instruction, divided in their fields
const FIELDS = {
  prefisso: [
    it`prefisso`,
    it`Cambia il modo di leggere i byte che seguono: per esempio operandi a 16 bit o ripetizione.`,
  ],
  rex: ['REX', it`REX: indica operandi a 64 bit e i registri da r8 a r15.`],
  opcode: [it`codice operativo`, it`Il codice dell’operazione.`],
  modrm: ['ModR/M', it`ModR/M: quali registri usare, o come formare l’indirizzo.`],
  sib: ['SIB', it`SIB: registro di base, indice e scala dell’indirizzo.`],
  spostamento: [
    it`spostamento`,
    it`La distanza da sommare all’indirizzo, a cominciare dal byte meno significativo.`,
  ],
  immediato: [
    it`immediato`,
    it`Il numero scritto nell’istruzione, a cominciare dal byte meno significativo.`,
  ],
};
// The number of a field is said when it is short enough to be read.
function fieldText(name, i, bytes) {
  const value = BigInt.asIntN(
    bytes.length * 8,
    bytes.reduceRight((sum, byte) => (sum << 8n) | BigInt(byte), 0n),
  );
  const said =
    ['spostamento', 'immediato'].includes(name) && bytes.length < 8
      ? it` Vale ${value.toString().replace('-', '−')}${value >= 4096n ? it`, cioè 0x${value.toString(16)}` : ''}.`
      : '';
  return (
    (name === 'spostamento' &&
    (i.family === 'j' || ['jmp', 'call', 'loop', 'jrcxz'].includes(i.name)) &&
    i.ops[0]?.kind === 'imm'
      ? it`Quanti byte aggiungere a rip per arrivare alla destinazione, contati dall’istruzione che segue.`
      : FIELDS[name][1]) + said
  );
}

// ---- Why each phase happens. The second argument is what the simulator noted for the instruction.
function reason(phase, { instruction: i, reads = [], writes = [], straight, service, outside }) {
  const length = Number(i.next - i.address);
  const { name } = i;
  const memory = reads.length || writes.length;
  switch (phase) {
    case 'Fetch':
      return {
        title: it`Prendere l’istruzione`,
        lesson: 'macchina',
        text: it`L’istruzione occupa ${bytesText(length)}, dall’indirizzo ${hex(i.address)} al ${hex(i.next - 1n)}. In x86-64 la lunghezza varia da 1 a 15 byte. Un processore reale ne legge 16 o 32 per volta dalla cache, così le istruzioni seguenti sono già pronte.`,
      };
    case 'Decode':
      return {
        title: it`Riconoscere l’istruzione`,
        lesson: 'testo',
        text: it`${length === 1 ? it`Un solo byte basta a dire tutto: l’operazione e i registri che usa.` : it`I ${length} byte si dividono in campi: codice dell’operazione, registri, indirizzi, numeri.`} L’unità di controllo prepara i segnali per la ALU e per la memoria e i registri indicati consegnano il loro contenuto.`,
      };
    case 'Execute':
      return i.family === 'j'
        ? {
            title: it`Leggere i flag`,
            lesson: 'macchina',
            text: it`Il confronto è stato fatto prima da un’altra istruzione, che ha lasciato l’esito nei flag. Un processore reale prova a indovinare la strada prima di conoscerla; se sbaglia butta il lavoro anticipato e perde una quindicina di cicli.`,
          }
        : outside
          ? {
              title: it`Una funzione scritta da altri`,
              lesson: 'testo',
              text: it`Il collegatore ha unito al programma il nome di una funzione della libreria. Per la CPU è una chiamata come le altre: le istruzioni della funzione sono centinaia, e qui si vede soltanto l’effetto.`,
            }
          : name === 'int'
            ? {
                title: it`Entrare nel sistema operativo`,
                lesson: 'sistema',
                text: it`int provoca un’eccezione voluta: il processore cerca nella tabella delle eccezioni la voce 128 e passa in modalità kernel. È il modo dei programmi a 32 bit; Linux lo accetta ancora, con numeri e registri diversi da quelli di syscall.`,
              }
            : name === 'syscall'
              ? {
                  title: it`Entrare nel sistema operativo`,
                  lesson: 'sistema',
                  text: it`Il processore passa dalla modalità utente a quella privilegiata, detta kernel, e salta a un indirizzo stabilito dal sistema operativo. Al ritorno riprende la modalità utente. rcx e r11 servono a conservare rip e i flag.`,
                }
              : i.family === 'vector'
                ? {
                    title: it`Calcolare con la virgola`,
                    lesson: 'bit',
                    text:
                      i.known.compares || i.known.copies || i.known.bits
                        ? it`I numeri con la virgola hanno registri propri, gli xmm, e circuiti propri: la ALU degli interi non saprebbe leggere segno, esponente e mantissa.`
                        : it`Un’unità apposita allinea gli esponenti, calcola con le mantisse e arrotonda il risultato a quello rappresentabile più vicino. Una somma o una moltiplicazione richiedono circa quattro cicli, una divisione da dieci a venti.`,
                  }
                : name === 'div' || name === 'idiv'
                  ? {
                      title: it`La divisione costa di più`,
                      lesson: 'costo',
                      text: it`La divisione si calcola per passi, un gruppo di bit alla volta: richiede da dieci a qualche decina di cicli, contro uno di una somma e circa tre di una moltiplicazione.`,
                    }
                  : name === 'mul' || name === 'imul'
                    ? {
                        title: it`Moltiplicare`,
                        lesson: 'bit',
                        text: it`La ALU somma copie del primo numero spostate a sinistra, una per ogni bit a 1 del secondo. I circuiti lo fanno insieme: bastano circa tre cicli.`,
                      }
                    : i.ops.some(({ kind }) => kind === 'mem') && memory
                      ? {
                          title: it`Calcolare un indirizzo`,
                          lesson: 'memoria',
                          text: it`Un indirizzo ha la forma base + indice × scala + distanza. La scala, 1, 2, 4 o 8, è la dimensione di un elemento: per questo una sola istruzione può leggere un elemento di un array.`,
                        }
                      : {
                          title: it`Calcolare`,
                          lesson: 'bit',
                          text: it`La ALU riceve gli operandi e ne combina i bit; per una somma il riporto passa da una cifra alla seguente. I flag annotano se il risultato è zero, negativo o troppo grande.`,
                        };
    case 'Memory':
      return outside
        ? {
            title: it`L’effetto della funzione`,
            lesson: 'memoria',
            text: it`La funzione legge e scrive la memoria del programma con gli indirizzi che ha ricevuto. Per lo schermo e la tastiera chiede il servizio al sistema operativo, come farebbe il programma da sé.`,
          }
        : service
          ? {
              title: it`Il lavoro del sistema operativo`,
              lesson: 'sistema',
              text: it`Il sistema operativo controlla che gli indirizzi appartengano al programma, poi copia i byte. Il programma non tocca mai direttamente schermo, tastiera o disco.`,
            }
          : writes.length
            ? {
                title: it`Scrivere nella RAM`,
                lesson: 'livelli',
                text: it`I byte vengono conservati a cominciare dal meno significativo, l’ordine detto little endian. Un processore reale li scrive prima nella cache e aggiorna la RAM più tardi.`,
              }
            : {
                title: it`Leggere dalla RAM`,
                lesson: 'livelli',
                text: it`La RAM risponde dopo circa duecento cicli, la cache più vicina dopo quattro o cinque. Per questo un processore copia nella cache 64 byte per volta, sperando che servano anche i vicini.`,
              };
    case 'Write back':
      return {
        title: it`Conservare il risultato`,
        lesson: 'macchina',
        text: it`Il risultato entra nel registro alla fine del ciclo di clock. Scrivere un registro richiede una frazione di miliardesimo di secondo e nessun accesso alla RAM.${i.size === 4 && i.ops[0]?.kind === 'reg' ? it` Una scrittura a 32 bit azzera la metà alta del registro.` : ''}`,
      };
    case 'PC':
      return straight
        ? {
            title: it`La prossima istruzione`,
            lesson: 'macchina',
            text: it`rip aumenta di ${length}, la lunghezza dell’istruzione: indica così quella che segue nella RAM. Un programma si esegue in ordine perché rip avanza da solo.`,
          }
        : {
            title: it`Un salto è un nuovo valore di rip`,
            lesson: 'macchina',
            text: it`Saltare significa scrivere in rip un altro indirizzo. Cicli, decisioni e chiamate di funzione si riducono tutti a questo.`,
          };
    case 'Errore':
      return {
        title: it`Un’eccezione del processore`,
        lesson: 'sistema',
        text: it`La CPU sospende il programma e chiama il sistema operativo, che di solito lo chiude con un messaggio: errore di segmentazione per un indirizzo vietato, errore aritmetico per una divisione impossibile.`,
      };
    default:
      return null;
  }
}

export default {
  assemble,
  Machine,
  story,
  reason,
  title: it`x86-64, sintassi Intel`,
  architecture: 'x86-64',
  names: REGISTER_NAMES,
  sp: RSP,
  fp: 5,
  pc: 'rip',
  flags: [
    ['zf', 'ZF', it`zero`],
    ['sf', 'SF', it`segno`],
    ['cf', 'CF', it`riporto`],
    ['of', 'OF', it`traboccamento`],
    ['pf', 'PF', it`parità`],
  ],
  // The sixteen registers of the drawing, whatever the program is.
  // All the ordinary registers, or those that the program uses when there are numbers with the point too.
  tiles: program =>
    program?.floating
      ? chosen(program, {
          names: REGISTER_NAMES,
          first: FIRST,
          always: [RSP],
          implied: {
            call: [0, 7, 6],
            syscall: [0, 7, 6, 2],
            ret: [0],
            cqo: [2, 0],
            cdq: [2, 0],
            div: [2, 0],
            idiv: [2, 0],
            mul: [2, 0],
            loop: [1],
            leave: [5],
          },
        })
      : REGISTER_NAMES.slice(0, FIRST).map((name, r) => [name, [r]]),
  // The instruction without its comment; a semicolon between quotes is a character.
  bare: source => /^(?:[^;#'"]|'[^']*'|"[^"]*")*/.exec(source)[0].trim() || source,
  parts(name) {
    if (name.startsWith('xmm'))
      return it`Un registro xmm ha 128 bit: qui si vede la metà che contiene il numero, cioè la più bassa.`;
    const [low32, low16, low8] = PARTS[REGISTER_NAMES.indexOf(name)];
    return it`Le ultime 32 cifre binarie si chiamano ${low32}, le ultime 16 ${low16}, le ultime 8 ${low8}: sono nomi per una parte dello stesso registro.`;
  },
  signs: it`jl oppure jb`,
  // cells: the pieces to draw, [text above, text below, colour]; rows: [name, value, colour, explanation].
  anatomy(i) {
    return {
      cells: i.fields.flatMap(([name, bytes]) =>
        bytes.map(byte => [two(byte), byte.toString(2).padStart(8, '0'), name]),
      ),
      rows: i.fields.map(([name, bytes]) => [
        FIELDS[name][0],
        bytes.map(two).join(' '),
        name,
        fieldText(name, i, bytes),
      ]),
      note: it`I byte sono quelli che produce NASM.`,
    };
  },
  work: {
    calls: /^call$/,
    may: /^j(?!mp$|rcxz$)/,
    families: [
      [/(?:ss|sd|ps|pd)$|^(?:cvt|p(?:add|sub|mul|cmp|and|or|xor)|mov[dq]$|movdq)/, it`numeri con la virgola`],
      [/^(?:mov(?!s[bwdq]$)|lea|xchg|cmov|set)/, it`copie fra registri e memoria`],
      [/^(?:push|pop|call|ret|leave)$/, it`operazioni sullo stack`],
      [/^(?:j|loop|cmp|test)/, it`confronti e salti`],
      [/^syscall$/, it`chiamate al sistema`],
      [/^(?:movs|stos|lods|scas|cmps)/, it`operazioni su sequenze`],
      [/^(?:nop|hlt|cl[cd]|st[cd]|cmc)$/, it`altro`],
      [/./, it`calcoli`],
    ],
  },
  system: {
    entering: it`syscall conserva rip e i flag, passa in modalità kernel e salta a un indirizzo che il kernel ha scelto all’avvio.`,
    traps: null,
  },
};
